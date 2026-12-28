"""Create a dev-only static package; no source tree, no .git, no arbitrary files."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
# Dev package extends the exact production allowlist; labs and OrbitControls are dev-only.
BASE = ('dev/router-lab/index.html', 'dev/router-lab/lab.js', 'dev/router-lab/lab.css', 'dev/router-lab/coverage.js', 'dev/scene-lab/index.html', 'dev/scene-lab/lab.css', 'dev/scene-lab/lab.js',
        'dev/scene-lab/poster.webp', 'dev/scene-lab/poster-mobile.webp',
        'dev/scroll-lab/index.html', 'dev/scroll-lab/scroll.css', 'dev/scroll-lab/scroll.js',
        'js/scene/config.js', 'js/scene/camera.js', 'js/scene/app.js',
        'js/vendor/three/LICENSE', 'js/vendor/three/README.md',
        'js/vendor/three/three.core.js', 'js/vendor/three/three.module.js',
        'js/vendor/three/addons/controls/OrbitControls.js')
CORE = ('host.js', 'loop.js', 'quality.js', 'lifecycle.js', 'scroll.js', 'gpu-timer.js')
WORLD = ('laptop.js', 'laptop-keys.js', 'laptop-ports.js', 'laptop-shapes.js', 'studio.js', 'mechanical-spec.js', 'inspection.js', 'effects.js',
         'internals.js', 'internals-shapes.js', 'internals-pcb.js', 'internals-cooling.js', 'site-ambient.js')


MECHANICS = ('assembly-timeline.js', 'attachment-graph.js', 'screw-motion.js', 'assembly-controller.js', 'assembly-presets.js', 'director.js', 'explorer.js', 'guides.js', 'cover-shadow.js')

def package(output: Path, *, partial=False):
    files = BASE + tuple(f'js/scene/core/{name}' for name in CORE) + tuple(f'js/scene/world/{name}' for name in WORLD) + tuple(f'js/scene/mechanics/{name}' for name in MECHANICS)
    if partial:
        files = tuple(f for f in files if f not in ('dev/scene-lab/poster.webp', 'dev/scene-lab/poster-mobile.webp'))
    if any((ROOT / f).resolve() != ROOT / f or not (ROOT / f).is_file() for f in files):
        raise ValueError('Missing or unsafe Scene Lab source')
    subprocess.run([sys.executable, str(ROOT / 'scripts/package_site.py'), str(output)], check=True)
    for name in files:
        dest = output / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / name, dest)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('--partial', action='store_true', help='Local intermediate capture only, no final poster')
    args = parser.parse_args()
    try:
        package(args.output.resolve(), partial=args.partial)
    except (ValueError, subprocess.CalledProcessError) as exc:
        parser.error(str(exc))
