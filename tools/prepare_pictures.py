"""Turns the photos and screenshots into what the brushes paint from.

    uv run --with pillow --with numpy --with opencv-python-headless tools/prepare_pictures.py

For each picture it makes a painted version (an edge-keeping oil filter) and a pencil
version (thresholded difference of gaussians), then packs them all into js/pictures.js
as data URLs. They have to be inlined: browsers refuse to hand local image files to
WebGL when the page is opened by double-click.
"""
import base64, io, json, pathlib
import cv2, numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, MEDIA = ROOT / "tools/source", ROOT / "media"


def oil(rgb, r):
    """Kuwahara filter with eight soft sectors: flat dabs of colour, crisp edges."""
    img = rgb.astype(np.float32) / 255
    k = 2 * r + 1
    y, x = np.mgrid[-r:r + 1, -r:r + 1].astype(np.float32)
    ang, rad = np.arctan2(y, x), np.hypot(x, y)
    g = np.exp(-(rad / (r * .55)) ** 2 / 2) * (rad <= r)
    num, den = 0, 0
    for i in range(8):
        d = np.angle(np.exp(1j * (ang - i * np.pi / 4)))
        w = g * np.exp(-(d / .42) ** 2 / 2)
        w[r, r] = g[r, r] * .5
        w /= w.sum()
        m = cv2.filter2D(img, -1, w)
        v = (cv2.filter2D(img * img, -1, w) - m * m).clip(0).sum(2, keepdims=True)
        a = 1 / (1 + (v * 900) ** 4)
        a = np.maximum(a, 1e-6)
        num, den = num + m * a, den + a
    return ((num / den).clip(0, 1) * 255).astype(np.uint8)


def pencil(rgb, alpha=None, sigma=1.3, tone=.30):
    """Graphite: 0 = bare paper, 255 = full dark. Lines plus a light hatch in the shadows."""
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    if alpha is not None:
        g = g * alpha + (1 - alpha)
    g = cv2.createCLAHE(2.2, (6, 6)).apply((g * 255).astype(np.uint8)).astype(np.float32) / 255
    g = cv2.bilateralFilter(g, 9, .12, 7)
    a, b = cv2.GaussianBlur(g, (0, 0), sigma), cv2.GaussianBlur(g, (0, 0), sigma * 1.7)
    line = np.clip((b - a) * 17 - .10, 0, 1) ** .8
    h, w = g.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    rng = np.random.default_rng(4)
    wob = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 14) * 60
    hatch = (.5 + .5 * np.sin((x * .8 + y + wob) * .95)) ** 1.5
    shade = np.clip((.40 - cv2.GaussianBlur(g, (0, 0), 3)) * 2.2, 0, 1) * hatch * tone * 1.8
    grain = .72 + .5 * cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), .8)
    dark = np.clip((.17 - a) * 7, 0, 1) * .75 if alpha is not None else 0
    out = np.clip(np.maximum(np.maximum(line, shade), dark) * grain, 0, 1)
    if alpha is not None:
        out *= cv2.GaussianBlur(alpha, (0, 0), 1.5)
        edge = cv2.morphologyEx((alpha > .5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)).astype(np.float32)
        out = np.maximum(out, cv2.GaussianBlur(edge, (0, 0), .9) * .8 * grain)
    return (out * 255).astype(np.uint8)


def url(im, q=86):
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=q, method=6, exact=True)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode(), len(buf.getvalue())


def portrait(name, crop, width, radius):
    im = Image.open(SRC / name).convert("RGBA").crop(crop)
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3] / 255
    # bleed the colour outwards so the oil filter never pulls black in from the cut-out edge
    rgb, m = a[..., :3] * al[..., None], al.copy()
    fill, mm = cv2.GaussianBlur(rgb, (0, 0), 12), cv2.GaussianBlur(m, (0, 0), 12)
    full = rgb + (1 - al[..., None]) * fill / np.maximum(mm, 1e-3)[..., None]
    full = full.clip(0, 255).astype(np.uint8)
    paint = oil(full, radius)
    hsv = cv2.cvtColor(paint, cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[..., 1] = (hsv[..., 1] * 1.22).clip(0, 255)
    paint = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    hard = np.clip((al - .35) / .4, 0, 1)
    return np.dstack([paint, (hard * 255).astype(np.uint8)]), pencil(oil(full, radius + 1), hard)


out, total = {}, 0


def add(key, paint, line, qp=68, ql=50):
    global total
    e = {"w": line.shape[1], "h": line.shape[0]}
    if paint is not None:
        e["paint"], n = url(Image.fromarray(paint), qp); total += n
    e["pencil"], n = url(Image.fromarray(line), ql); total += n
    out[key] = e


p, l = portrait("portrait-hero.webp", (0, 0, 1200, 1102), 1000, 4)
add("portrait", p, l, qp=76, ql=52)
_, l = portrait("portrait-front.webp", (0, 0, 1200, 1260), 900, 4)
add("front", None, l, ql=52)
for n in ["audify", "sky-roms", "pk-road", "termux-ultimate", "zns-nexus", "3d-portfolio"]:
    im = np.asarray(Image.open(MEDIA / f"{n}.jpg").convert("RGB").resize((896, 560), Image.LANCZOS))
    clean = cv2.bilateralFilter(im, 7, 28, 7)
    add(n, oil(clean, 2), pencil(clean, sigma=1.0, tone=.10), qp=66, ql=46)

(ROOT / "js/pictures.js").write_text("/* Made by tools/prepare_pictures.py. Don't edit by hand. */\nwindow.PICTURES = " + json.dumps(out) + ";\n")
print(f"{len(out)} pictures, {total / 1024:.0f} KB before base64")
