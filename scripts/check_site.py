"""Validate the static artifact's local links, anchors, sitemap and metadata."""
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(sys.argv[1]).resolve()
GOOGLE_VERIFICATION_FILE = "google77f3108c0e058c36.html"
GOOGLE_VERIFICATION_CONTENT = "google-site-verification: google77f3108c0e058c36.html"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.jsonld = []
        self.in_jsonld = False
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attributes):
        self.tags.append((tag, dict(attributes)))
        if tag == "script" and dict(attributes).get("type") == "application/ld+json":
            self.in_jsonld = True

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_jsonld = False

    def handle_data(self, data):
        if self.in_jsonld:
            self.jsonld.append(json.loads(data))

    def attr(self, tag, key, **match):
        return [attrs[key] for name, attrs in self.tags
                if name == tag and key in attrs and all(attrs.get(k) == v for k, v in match.items())]


def require(condition, reason):
    if not condition:
        raise SystemExit(reason)


def local_path(url, base):
    relative = unquote(urlsplit(url).path.removeprefix(urlsplit(base).path))
    target = ROOT / relative
    return target / "index.html" if target.is_dir() else target


def check():
    verification_file = ROOT / GOOGLE_VERIFICATION_FILE
    require(verification_file.is_file(), "Missing Google Search Console verification file")
    require(verification_file.read_text(encoding="utf-8") == GOOGLE_VERIFICATION_CONTENT,
            "Invalid Google Search Console verification file")
    pages = {file: Page(file) for file in ROOT.rglob("*.html") if file != verification_file}
    index = ROOT / "index.html"
    base, = pages[index].attr("link", "href", rel="canonical")
    sitemap = ElementTree.parse(ROOT / "sitemap.xml")
    namespace = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [entry.text for entry in sitemap.findall("s:url/s:loc", namespace)]
    require(base in locs and len(locs) == len(set(locs)), "Missing root or duplicate sitemap URL")
    require(urlsplit(base).scheme == "https" and base.endswith("/"), f"Invalid canonical: {base}")
    for url in locs:
        require(url.startswith(base) and url.endswith("/"), f"Invalid sitemap URL: {url}")
        page = pages[local_path(url, base)]
        require(page.attr("link", "href", rel="canonical") == [url], f"Canonical mismatch: {url}")
        for key, value in [("name", "description"), ("property", "og:title"),
                           ("property", "og:description"), ("property", "og:image")]:
            entries = page.attr("meta", "content", **{key: value})
            require(len(entries) == 1 and entries[0].strip(), f"Missing or duplicate {value}: {url}")
        require(page.attr("meta", "content", property="og:url") == [url], f"Open Graph URL mismatch: {url}")
        require(all("noindex" not in item.lower() for item in page.attr("meta", "content", name="robots")),
                f"Indexing blocked: {url}")

    require(bool(pages[index].jsonld), "Missing root JSON-LD")
    graph = pages[index].jsonld[0]["@graph"]
    require({item["@type"] for item in graph} == {"WebSite", "Service"}, "Unexpected JSON-LD types")
    require(all(item["url"] == base for item in graph), "JSON-LD URL mismatch")
    service = next(item for item in graph if item["@type"] == "Service")
    require({item["name"] for item in service["areaServed"]} == {"село Балтым", "Верхняя Пышма"},
            "Incorrect JSON-LD service area")
    require("noindex" in pages[ROOT / "404.html"].attr("meta", "content", name="robots"), "404 robots")

    for path, page in pages.items():
        relative = path.relative_to(ROOT).as_posix()
        url = urljoin(base, relative.removesuffix("index.html"))
        require(page.attr("html", "lang") == ["ru"], f"Missing lang: {relative}")
        tags = Counter(tag for tag, _ in page.tags)
        require(tags["h1"] == 1 and tags["title"] == 1, f"Missing or duplicate h1/title: {relative}")
        ids = [attrs["id"] for _, attrs in page.tags if "id" in attrs]
        require(len(ids) == len(set(ids)), f"Duplicate IDs: {relative}")
        references = []
        for tag, attrs in page.tags:
            if tag == "img":
                require(all(key in attrs for key in ("alt", "width", "height")), f"Image attributes: {relative}")
            references += [attrs[key] for key in ("href", "src") if key in attrs]
            if attrs.get("property") == "og:image":
                references.append(attrs["content"])
            for key in ("srcset", "imagesrcset"):
                references += [item.split()[0] for item in attrs.get(key, "").split(",") if item.strip()]
        for reference in references:
            if reference.startswith("tel:"):
                require(re.fullmatch(r"tel:\+[1-9]\d{6,14}", reference), f"Invalid telephone URL: {relative}")
            resolved = urljoin(url, reference)
            if not resolved.startswith(base):
                require(bool(urlsplit(reference).scheme), f"Link escapes base: {relative}: {reference}")
                continue
            target = local_path(resolved, base)
            require(target.is_relative_to(ROOT) and target.is_file(), f"Broken link: {relative}: {reference}")
            fragment = unquote(urlsplit(resolved).fragment)
            if fragment and target in pages:
                require(any(attrs.get("id") == fragment for _, attrs in pages[target].tags),
                        f"Broken anchor: {relative}: {reference}")
    if (ROOT / "js/site-cinematic.js").is_file():
        from package_site import COMMON, REPAIR, REPAIR_3D
        allowed = set(COMMON + REPAIR + REPAIR_3D + ("assets/images/repair-devices.svg",))
        if (ROOT / "robots.txt").is_file():
            allowed.add("robots.txt")
        actual = {p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*") if p.is_file()}
        require(actual == allowed, f"Production allowlist mismatch: missing {allowed - actual}; extra {actual - allowed}")
        for key in actual:
            target = ROOT / key
            require(not target.is_symlink(), f"Symlink in production: {key}")
            if key.endswith((".js", ".html", ".css")):
                require(b"__repairCinematic" not in target.read_bytes(), f"QA interface in production: {key}")
            if key.endswith(".js") and not key.startswith("js/vendor/"):
                for imp in re.findall(r"(?:\bfrom\s*|\bimport\s*\()\s*['\"]([^'\"]+)['\"]", target.read_text()):
                    require(imp.startswith("."), f"Nonlocal runtime import {key}: {imp}")
                    local = (target.parent / imp).resolve()
                    require(local.is_relative_to(ROOT) and local.is_file(), f"Missing runtime import {key}: {imp}")
    print(f"OK: {len(pages)} HTML pages, {len(locs)} sitemap URLs, local links and JSON-LD")


if __name__ == "__main__":
    check()
