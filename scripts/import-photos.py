"""Extract original JPEG streams and make separate web derivatives."""
import argparse
import hashlib
import io
import json
from pathlib import Path

from PIL import Image, ImageCms, ImageOps
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]


def extract_images(pdf, originals):
    reader = PdfReader(pdf)
    originals.mkdir(parents=True, exist_ok=True)
    inventory = []
    for page_number, page in enumerate(reader.pages, 1):
        objects = page["/Resources"]["/XObject"].values()
        images = [obj.get_object() for obj in objects if obj.get_object().get("/Subtype") == "/Image"]
        if len(images) != 1 or images[0].get("/Filter") != "/DCTDecode":
            raise ValueError(f"Page {page_number} must have one JPEG image stream.")
        if page.rotation:
            raise ValueError(f"Page {page_number} has rotation. Review derivative orientation.")
        image = images[0]
        raw = image.get_data()
        with Image.open(io.BytesIO(raw)) as source:
            width, height = source.size
            source.verify()
        if (width, height) != (image["/Width"], image["/Height"]):
            raise ValueError(f"JPEG dimensions differ from PDF metadata on page {page_number}.")
        name = f"page-{page_number:02}.jpg"
        destination = originals / name
        destination.write_bytes(raw)
        checksum = hashlib.sha256(raw).hexdigest()
        if hashlib.sha256(destination.read_bytes()).hexdigest() != checksum:
            raise OSError(f"Image stream was not copied exactly for page {page_number}.")
        inventory.append(dict(page=page_number, file=name, width=width, height=height, sha256=checksum))
    (originals / "manifest.json").write_text(json.dumps(inventory, indent=2) + "\n", encoding="utf-8")
    return inventory


def make_web_copies(originals, inventory):
    pages = json.loads((ROOT / "content" / "photo-pages.json").read_text(encoding="utf-8"))
    destination = ROOT / "public" / "photos"
    destination.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for name, page_number in pages.items():
        original = inventory[page_number - 1]
        variants = {}
        with Image.open(originals / original["file"]) as source:
            image = ImageOps.exif_transpose(source).convert("RGB")
            profile = source.info.get("icc_profile")
            if profile:
                try:
                    image = ImageCms.profileToProfile(image, io.BytesIO(profile), ImageCms.createProfile("sRGB"), outputMode="RGB")
                except ImageCms.PyCMSError:
                    pass
            sizes = (640, 1200, 2000) if name == "hero" else (480, 900, 1440)
            for width in sizes:
                copy = image.copy()
                copy.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
                filename = f"{name}-{width}.webp"
                quality = 79 if width == max(sizes) else 74
                copy.save(destination / filename, "WEBP", quality=quality, method=6)
                variants[str(width)] = dict(file=f"photos/{filename}", width=copy.width, height=copy.height)
            if name == "hero":
                share = ImageOps.fit(image, (1200, 630), Image.Resampling.LANCZOS, centering=(.5, .44))
                share.save(destination / "social-card.jpg", "JPEG", quality=88, optimize=True)
        manifest[name] = dict(page=page_number, variants=variants)
    (ROOT / "content" / "photo-assets.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--originals", type=Path, default=ROOT / "originals")
    args = parser.parse_args()
    inventory = extract_images(args.pdf, args.originals)
    make_web_copies(args.originals, inventory)
    print(f"Extracted and verified {len(inventory)} JPEG streams.")


if __name__ == "__main__":
    main()

