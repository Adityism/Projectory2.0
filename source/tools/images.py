"""Cut lightweight display copies from the full screenshots and photographs.

Run from source after changing an original: python tools/images.py
"""
from pathlib import Path
from PIL import Image

ASSETS = Path(__file__).resolve().parent.parent / "assets"
WORK = ASSETS / "work"
RATIO = 1.46  # shape of the preview window on project cards

# slug: (screenshot, left, top, width), as shares of the screenshot
cards = {
    "tallyo": ("tallyo", .505, .41, .42),
    "pocketwatch": ("pocketwatch", .13, .2, .5),
    "chronex": ("chronex", .06, .1, .46),
    "freeframe": ("freeframe", .1, .22, .5),
    "forward": ("forward", .05, .35, .52),
    "instaauto": ("instaauto", .52, .32, .42),
    "recall": ("comparison", .205, .4, .42),
    "agra-diesel": ("agra", .03, .12, .82),
    "finlin": ("finlin", .19, .08, .62),
    "bluarmor": ("blu", .27, .02, .62),
}

for slug, (name, x, y, w) in cards.items():
    with Image.open(WORK / f"{name}.webp") as shot:
        width = shot.width * w
        box = (shot.width * x, shot.height * y, shot.width * x + width, shot.height * y + width / RATIO)
        card = shot.convert("RGB").crop(tuple(map(round, box)))
        card.thumbnail((1000, 1000), Image.LANCZOS)
        card.save(WORK / f"card-{slug}.webp", quality=66 if name in ("forward", "freeframe") else 82, method=6)

# Photographs shown on the home page. Originals stay for the project pages.
for source, name, width in (
    (ASSETS / "studies/forward/photo.webp", "trail-800", 800),
    (ASSETS / "studies/forward/photo.webp", "trail-1500", 1500),
    (WORK / "camera.webp", "camera-small", 800),
    (WORK / "watch.webp", "watch-small", 800),
):
    with Image.open(source) as photo:
        photo.thumbnail((width, 4000), Image.LANCZOS)
        photo.save(WORK / f"{name}.webp", quality=62, method=6)
