"""Build a local review preview from a separate, owner-supplied materials directory."""

import argparse
from html import escape
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
PREVIEW = ROOT / "scripts" / "preview"


def load_materials(directory):
    manifest = json.loads((directory / "reviews.json").read_text(encoding="utf-8"))
    listing = manifest.get("listing")
    if listing:
        url = urlsplit(listing)
        if (url.scheme != "https" or url.netloc not in {"avito.ru", "www.avito.ru"}
                or not url.path.startswith("/") or url.path.startswith("//")
                or any(char.isspace() for char in listing)):
            raise ValueError("Expected an HTTPS Avito listing URL")

    items = manifest["items"]
    if not isinstance(items, list) or not items:
        raise ValueError("Expected at least one review")
    for index, item in enumerate(items, 1):
        image = directory / f"review-{index:02}.webp"
        if item["image"] != image.name or image.is_symlink() or not image.is_file():
            raise ValueError(f"Expected a redacted local image named {image.name}")
        if image.read_bytes()[8:12] != b"WEBP":
            raise ValueError(f"Expected WebP data in {image.name}")
        if item["category"] not in {"repair", "network"} or item["rating"] not in range(1, 6):
            raise ValueError(f"Invalid category or rating in item {index}")
    return items, listing


def render_card(item):
    name = escape(item["name"])
    subject = escape(item["subject"])
    date = escape(item["date"])
    if item.get("iso"):
        date = f'<time datetime="{escape(item["iso"])}">{date}</time>'
    quote = escape(item["quote"])
    rating = item["rating"]
    deal = '<span class="review-card__deal">Сделка состоялась</span>' if item.get("deal") else ""
    return f"""          <li class="review-card" data-category="{item["category"]}">
            <p class="review-card__subject">{subject}</p>
            <p class="review-stars"><span role="img" aria-label="{rating} из 5">{"★" * rating}{"☆" * (5 - rating)}</span></p>
            <blockquote><p>{quote}</p></blockquote>
            <div class="review-card__footer">
              <p><strong>{name}</strong><span class="review-date">{date}</span></p>
              {deal}
            </div>
            <a class="text-link review-source" href="assets/review-preview/{item["image"]}">Открыть скриншот<span class="review-sr"> — {name}</span></a>
          </li>"""


def build_preview(directory, output):
    items, listing = load_materials(directory)
    if not output.parent.is_dir():
        raise ValueError("Create the destination parent directory first")
    with TemporaryDirectory(prefix=".review-preview-", dir=output.parent) as temp:
        staged = Path(temp) / "site"
        subprocess.run([sys.executable, str(ROOT / "scripts" / "package_site.py"), str(staged)], check=True)
        media = staged / "assets" / "review-preview"
        media.mkdir()
        for item in items:
            shutil.copyfile(directory / item["image"], media / item["image"])
        for asset in ("reviews.css", "reviews.js"):
            shutil.copyfile(PREVIEW / asset, media / asset)

        listing_link = ""
        if listing:
            listing_link = (f'<a class="text-link" href="{escape(listing)}" target="_blank" '
                            'rel="noopener noreferrer">Объявление на Авито ↗</a>')
        section = (PREVIEW / "reviews.html").read_text(encoding="utf-8")
        # Replace listing first so a placeholder in user-provided text stays literal.
        section = section.replace("<!-- listing -->", listing_link)
        section = section.replace("<!-- review cards -->", "\n".join(map(render_card, items)))
        page = staged / "index.html"
        html = page.read_text(encoding="utf-8")
        faq_marker = '    <section class="section shell faq"'
        about_link = '        <a href="#area">О мастере</a>'
        if html.count(faq_marker) != 1 or html.count(about_link) != 1:
            raise ValueError("Review preview insertion points have changed")
        html = html.replace(about_link, about_link + '\n        <a href="#reviews">Отзывы</a>')
        html = html.replace(faq_marker, section + "\n" + faq_marker)
        html = html.replace("</head>", """  <meta name="robots" content="noindex, nofollow">
  <link rel="stylesheet" href="assets/review-preview/reviews.css">
  <script defer src="assets/review-preview/reviews.js"></script>
</head>""", 1)
        page.write_text(html, encoding="utf-8")
        staged.rename(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("materials", type=Path, help="external directory with reviews.json and redacted WebP files")
    parser.add_argument("output", type=Path, help="new directory outside the repository")
    args = parser.parse_args()
    directory, output = args.materials.resolve(), args.output.resolve()
    if output.exists() or any(path.is_relative_to(ROOT) for path in (directory, output)):
        parser.error("Use an external materials directory and a new external output path")
    try:
        build_preview(directory, output)
    except (ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
