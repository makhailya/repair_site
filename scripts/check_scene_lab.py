"""Verify lab is exactly the allowlisted package and no repository internals leak."""
import argparse
import re
from pathlib import Path
from urllib.parse import urlsplit
import subprocess
import sys
import tempfile
import hashlib

from package_scene_lab import BASE, CORE, WORLD, MECHANICS, ROOT


def manifest(root):
    return {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in root.rglob('*') if p.is_file()}


def check(root):
    with tempfile.TemporaryDirectory() as temp:
        public = Path(temp) / 'public'
        subprocess.run([sys.executable, str(ROOT / 'scripts/package_site.py'), str(public)], check=True)
        subprocess.run([sys.executable, str(ROOT / 'scripts/check_site.py'), str(public)], check=True)
        baseline = manifest(public)
    expected = set(baseline) | set(BASE) | {f'js/scene/core/{p}' for p in CORE} | {f'js/scene/world/{p}' for p in WORLD} | {f'js/scene/mechanics/{p}' for p in MECHANICS}
    actual = manifest(root)
    assert set(actual) == expected, (sorted(expected - set(actual)), sorted(set(actual) - expected))
    assert all(actual[k] == v for k, v in baseline.items()), 'Production files differ'
    for key in expected - set(baseline):
        assert not (root / key).is_symlink()
        if key.endswith('.js') and not key.startswith('js/vendor/'):
            text = (root / key).read_text()
            for imp in re.findall(r'(?:\bfrom\s*|\bimport\s*\()\s*[\'\"]([^\'\"]+)[\'\"]', text):
                assert imp == 'three' or not urlsplit(imp).scheme, (key, imp)
                if imp.startswith('.'):
                    assert (root / key).parent.joinpath(imp).resolve().is_file(), (key, imp)
    print(f'OK: {len(actual)} isolated files, {len(baseline)} unchanged production files')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('package', type=Path)
    check(parser.parse_args().package.resolve())
