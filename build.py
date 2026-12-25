# ИИ: Codex помог подготовить скрипт сборки. Запись №1 в README.
"""Build the landing page from the site template and assets."""

from argparse import ArgumentParser
from base64 import b64encode
from mimetypes import guess_type
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src"
ASSETS = SOURCE / "assets"


def asset_url(name, embed):
    if not embed:
        return f"src/assets/{name}"
    path = ASSETS / name
    content_type = guess_type(path.name)[0]
    if not content_type:
        raise ValueError(f"Unknown asset format: {name}")
    encoded = b64encode(path.read_bytes()).decode("ascii")
    return f"data:{content_type};base64,{encoded}"


def build(destination, *, embed_assets=False, source=SOURCE):
    html = (source / "imenno-hero.template.html").read_text(encoding="utf-8")
    replacements = {
        "__PRATA__": asset_url("Prata-Regular.ttf", embed_assets),
        "__GOLOS__": asset_url("GolosText.ttf", embed_assets),
        "__CAVEAT_CYRILLIC__": asset_url("Caveat-Cyrillic.woff2", embed_assets),
        "__CAVEAT_LATIN__": asset_url("Caveat-Latin.woff2", embed_assets),
        "__LOGO__": asset_url("imenno-full-reverse-ivory.svg", embed_assets),
        "__GIFTED_IMAGE__": asset_url("imenno-situation-gifted-editorial.jpg", embed_assets),
        "__UNKNOWN_IMAGE__": asset_url("imenno-situation-colleague-editorial.jpg", embed_assets),
        "__TAGS_PDF__": asset_url("imenno-gift-tags.pdf", embed_assets),
        "__TAGS_PREVIEW__": asset_url("imenno-tags-preview.jpg", embed_assets),
        "__MODELS__": (source / "imenno-gifts.js").read_text(encoding="utf-8"),
        "__SCENE__": (source / "imenno-scene.js").read_text(encoding="utf-8"),
        "__QUIZ_DATA__": (source / "imenno-quiz-data.js").read_text(encoding="utf-8"),
        "__QUIZ_CONTROLLER__": (source / "imenno-quiz.js").read_text(encoding="utf-8"),
        "__TYPOGRAPHY__": (source / "imenno-typography.js").read_text(encoding="utf-8"),
    }
    for product in ("sleeve", "light", "stand", "drip", "voucher", "chocolate"):
        replacements[f"__DEMO_{product.upper()}__"] = asset_url(f"imenno-demo-{product}.jpg", embed_assets)
    for placeholder, value in replacements.items():
        html = html.replace(placeholder, value)
    destination.write_bytes(html.encode("utf-8"))


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--standalone", type=Path, metavar="FILE", help="embed all assets in a portable HTML file")
    options = parser.parse_args()
    build(options.standalone or ROOT / "index.html", embed_assets=options.standalone is not None)
