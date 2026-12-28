"""Production runtime is allowlisted separately from dev-only Tech Precision Labs."""
from pathlib import Path
import hashlib
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


def files(root):
    return {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in root.rglob('*') if p.is_file()}


def run(script, *args):
    subprocess.run([sys.executable, str(ROOT / 'scripts' / script), *map(str, args)], check=True)


def test_isolated_lab_package_preserves_all_production_bytes(tmp_path):
    public = tmp_path / 'public'
    lab = tmp_path / 'lab'
    run('package_site.py', public)
    run('package_scene_lab.py', lab)
    run('check_scene_lab.py', lab)
    baseline, combined = files(public), files(lab)
    assert "js/site-cinematic.js" in baseline
    assert "js/vendor/three/three.module.js" in baseline
    assert "js/vendor/three/addons/controls/OrbitControls.js" not in baseline
    assert "js/scene/mechanics/guides.js" not in baseline
    assert "js/scene/core/scroll.js" not in baseline
    assert not any(k.startswith("dev/") for k in baseline)
    assert all(combined[k] == v for k, v in baseline.items())
    assert 'dev/scene-lab/index.html' in combined
    assert 'dev/router-lab/index.html' in combined
    assert 'dev/router-lab/coverage.js' not in baseline
    assert 'js/scene/world/diagnostics-world.js' in baseline
    assert 'js/scene/world/router-world.js' in baseline
    for module in ('workbench-world.js', 'coverage-world.js', 'finale-screen.js'):
        assert 'js/scene/world/' + module in baseline
    for image in ('workbench.webp', 'coverage.webp', 'finale.webp'):
        assert 'assets/images/cinematic/' + image in baseline
    assert 'dev/scene-lab/index.html' not in baseline
    assert all(not p.startswith(('.git', 'docs/', 'tests/', 'scripts/')) for p in combined)


def test_packager_refuses_existing_destination(tmp_path):
    target = tmp_path / 'existing'
    target.mkdir()
    marker = target / 'keep.txt'
    marker.write_text('do not overwrite')
    result = subprocess.run([sys.executable, str(ROOT / 'scripts/package_scene_lab.py'), str(target)], capture_output=True)
    assert result.returncode != 0
    assert marker.read_text() == 'do not overwrite'


def test_production_validation_rejects_leaked_cinematic_qa_interface(tmp_path):
    public = tmp_path / "public"
    run("package_site.py", public)
    run("check_site.py", public)
    assert all(b"__repairCinematic" not in p.read_bytes()
               for p in public.rglob("*") if p.suffix in (".js", ".html", ".css"))
    target = public / "js/site-cinematic.js"
    with target.open("ab") as stream:
        stream.write(b"\nwindow.__repairCinematic = {};\n")
    result = subprocess.run([sys.executable, str(ROOT / "scripts/check_site.py"), str(public)],
                            capture_output=True, text=True)
    assert result.returncode != 0
    assert "QA interface in production: js/site-cinematic.js" in result.stderr
