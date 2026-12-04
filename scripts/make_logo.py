"""Turn a Nano Banana logo image into the site logo: removes the flat background, trims, makes it square, saves a transparent PNG.

Usage (from the museum folder):
    python scripts/make_logo.py "C:/Users/you/Downloads/Gemini_Generated_Image_xxx.png"
    python scripts/make_logo.py logo.png --mode key --key 00ff00     (green-screen style: removes that colour everywhere)
    python scripts/make_logo.py logo.png --out media/brand/_test.png

Default mode "flood" removes only the background that touches the image edge, so white or green parts INSIDE the logo are kept.
Writes media/brand/logo.png (512 px) and media/brand/favicon.png (64 px) by default.
"""
import argparse, os, sys
from PIL import Image, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument("image")
ap.add_argument("--out", default="media/brand/logo.png")
ap.add_argument("--mode", choices=["flood", "key"], default="flood")
ap.add_argument("--key", default=None, help="background colour as hex, e.g. ffffff. Default: average of the four corners")
ap.add_argument("--tolerance", type=float, default=60, help="how close to the background colour counts as background (default 60)")
ap.add_argument("--size", type=int, default=512)
ap.add_argument("--edge", type=int, default=1, help="shrink the logo edge by this many pixels to drop a light halo (default 1)")
a = ap.parse_args()

src = Image.open(a.image).convert("RGB")
w, h = src.size
px = src.load()
if a.key:
    k = tuple(int(a.key[i:i + 2], 16) for i in (0, 2, 4))
else:
    pts = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    k = tuple(sum(p[i] for p in pts) // 4 for i in range(3))
print("background colour removed: #%02x%02x%02x (%s mode)" % (k + (a.mode,)))

if a.mode == "flood":
    marker = (1, 2, 3)
    work = src.copy()
    for seed in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1), (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2)]:
        if sum(abs(work.getpixel(seed)[i] - k[i]) for i in range(3)) <= a.tolerance * 3:
            ImageDraw.floodfill(work, seed, marker, thresh=a.tolerance * 3)
    mask = Image.new("L", (w, h), 255)
    mp = mask.load(); wp = work.load()
    for y in range(h):
        for x in range(w):
            if wp[x, y] == marker:
                mp[x, y] = 0
else:
    mask = Image.new("L", (w, h), 255)
    mp = mask.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d = ((r - k[0]) ** 2 + (g - k[1]) ** 2 + (b - k[2]) ** 2) ** .5
            mp[x, y] = 0 if d <= a.tolerance else 255 if d >= a.tolerance * 2 else int(255 * (d - a.tolerance) / a.tolerance)

for _ in range(max(0, a.edge)):
    mask = mask.filter(ImageFilter.MinFilter(3))
mask = mask.filter(ImageFilter.GaussianBlur(.8))
im = src.convert("RGBA")
im.putalpha(mask)
box = mask.point(lambda v: 255 if v > 12 else 0).getbbox()
if not box:
    sys.exit("Nothing left after removing the background. Try --tolerance 30 or --mode key with the exact --key colour.")
im = im.crop(box)
side = max(im.size)
pad = int(side * .04)
sq = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
sq.paste(im, ((sq.width - im.width) // 2, (sq.height - im.height) // 2), im)
big = sq.resize((a.size, a.size), Image.LANCZOS)
os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
big.save(a.out, optimize=True)
print("wrote %s (%dx%d, %.0f KB)" % (a.out, big.width, big.height, os.path.getsize(a.out) / 1024))
if os.path.basename(a.out) == "logo.png":
    fav = os.path.join(os.path.dirname(a.out), "favicon.png")
    sq.resize((64, 64), Image.LANCZOS).save(fav, optimize=True)
    print("wrote", fav)
