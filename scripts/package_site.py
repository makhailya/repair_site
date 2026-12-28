"""Build a static publication artifact from an explicit path list."""
import argparse
import html
import json
from pathlib import Path
import shutil
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = "https://makhailya.github.io/"
COMMON = (
    "index.html", "404.html", "sitemap.xml", "google77f3108c0e058c36.html",
    "assets/fonts/OFL-Onest.txt", "assets/fonts/OFL-Unbounded.txt",
    "assets/fonts/onest-latin-cyrillic.woff2", "assets/fonts/unbounded-latin-cyrillic.woff2",
    "assets/images/favicon.svg",
)
MASSAGE = (
    "massage/index.html", "js/legacy-massage.js", "css/style.css",
    "assets/images/hero.jpg", "assets/images/hero-360.webp",
    "assets/images/hero-576.webp", "assets/images/hero-675.webp",
    "assets/images/gift-certificate.jpg", "assets/images/gift-certificate.webp",
    "assets/images/social.jpg", "assets/images/social-selector.jpg",
    "assets/images/social-selector.svg", "assets/images/repair-devices.svg",
)
REPAIR = ("css/repair.css", "js/repair.js", "js/site-cinematic.js", "assets/images/social-repair.jpg")
# Explicit runtime-only allowlist; never ship development laboratories or controls.
SCENE_CORE = ("host.js", "loop.js", "quality.js", "lifecycle.js", "gpu-timer.js")
SCENE_WORLD = ("laptop.js", "laptop-keys.js", "laptop-ports.js", "laptop-shapes.js", "studio.js",
               "mechanical-spec.js", "inspection.js", "effects.js", "internals.js", "internals-shapes.js",
               "internals-pcb.js", "internals-cooling.js", "site-ambient.js", "diagnostics-world.js",
               "router-world.js", "router-model.js", "network-field.js", "workbench-world.js", "finale-screen.js", "coverage-world.js")
SCENE_MECHANICS = ("assembly-timeline.js", "attachment-graph.js", "screw-motion.js",
                   "assembly-controller.js", "assembly-presets.js", "director.js", "explorer.js", "cover-shadow.js")
REPAIR_3D = (
    "js/scene/app.js", "js/scene/config.js", "js/scene/camera.js",
    "js/vendor/three/LICENSE", "js/vendor/three/three.module.js", "js/vendor/three/three.core.js",
    *tuple(f"js/scene/core/{name}" for name in SCENE_CORE),
    *tuple(f"js/scene/world/{name}" for name in SCENE_WORLD),
    *tuple(f"js/scene/mechanics/{name}" for name in SCENE_MECHANICS),
    *tuple(f"assets/images/cinematic/{name}.webp" for name in
           ("hero-desktop", "hero-mobile", "computers", "phones", "software", "network", "diagnostics", "router", "workbench", "finale", "coverage")),
)


def https_base(value):
    parts = urlsplit(value)
    if (parts.scheme != "https" or not parts.hostname or parts.username is not None
            or parts.query or parts.fragment or not value.endswith("/")
            or any(not (char.isascii() and (char.isalnum() or char in ":/.-_")) for char in value)):
        raise argparse.ArgumentTypeError("Use an HTTPS site URL with a trailing slash")
    return value


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="new directory outside the source tree")
    parser.add_argument("--public-url", type=https_base)
    parser.add_argument("--repair-url", type=https_base, help="verified destination for the legacy repair page")
    args = parser.parse_args()
    massage = (ROOT / "massage").is_dir()
    original = PAGES + ("massage_site/" if massage else "repair_site/")
    public_url = args.public_url or original
    output = args.output.resolve()
    if output.is_relative_to(ROOT) or output.exists():
        parser.error("Output must be a new directory outside the source tree")
    if args.repair_url and (not massage or any(
            args.repair_url.startswith(url) for url in (original, public_url))):
        parser.error("Repair destination must be on a separate site")

    files = COMMON + (MASSAGE + ("assets/images/social-repair.jpg",) if massage
                      else REPAIR + REPAIR_3D + ("assets/images/repair-devices.svg",))
    if massage and not args.repair_url:
        files += ("repair/index.html", "css/repair.css")
    for name in files:
        source = ROOT / name
        if source.resolve() != source or not source.is_file():
            parser.error(f"Expected a regular source file: {name}")
        destination = output / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source, destination)

    if args.repair_url:
        target = html.escape(args.repair_url, quote=True)
        (output / "repair").mkdir()
        (output / "repair/index.html").write_text(f"""<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Сайт ремонта техники переехал</title>
  <link rel="canonical" href="{target}">
  <script defer src="../js/legacy-repair.js"></script>
</head>
<body>
  <main>
    <h1>Сайт ремонта техники переехал</h1>
    <p><a href="{target}">Перейти на сайт ремонта техники</a></p>
  </main>
</body>
</html>
""", encoding="utf-8")
        (output / "js/legacy-repair.js").write_text(
            f"const destination = new URL({json.dumps(args.repair_url)});\n"
            "destination.hash = window.location.hash;\n"
            "window.location.replace(destination.href);\n", encoding="utf-8",
        )
        sitemap = output / "sitemap.xml"
        sitemap.write_text(sitemap.read_text(encoding="utf-8").replace(
            f"  <url><loc>{original}repair/</loc></url>\n", ""
        ), encoding="utf-8")

    for path in [*output.rglob("*.html"), output / "sitemap.xml"]:
        if args.repair_url and path == output / "repair/index.html":
            continue
        content = path.read_text(encoding="utf-8")
        path.write_text(content.replace(original, public_url), encoding="utf-8")

    if urlsplit(public_url).path == "/":
        (output / "robots.txt").write_text(
            f"User-agent: *\nAllow: /\nSitemap: {public_url}sitemap.xml\n", encoding="utf-8"
        )


if __name__ == "__main__":
    main()
