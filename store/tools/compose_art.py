"""Composes the store icon and feature graphic from renders (no AI-generated imagery).

python store/tools/compose_art.py icon <train_render.png> <out.png> [sky|sunset]
python store/tools/compose_art.py feature <background.png> <out.png>
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

FONT_BLACK = r"C:\Windows\Fonts\seguibl.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=float)


def gradient(size, stops):
    w, h = size
    y = np.linspace(0, 1, h)
    positions = [p for p, _ in stops]
    channels = [np.interp(y, positions, [hexrgb(c)[k] for _, c in stops]) for k in range(3)]
    column = np.stack(channels, axis=1)
    return Image.fromarray(np.repeat(column[:, None, :], w, axis=1).astype(np.uint8), "RGB").convert("RGBA")


def glow(size, centre, radius, colour, strength):
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot(xx - centre[0], yy - centre[1]) / radius
    alpha = np.clip(1 - d, 0, 1) ** 1.6 * strength * 255
    layer = np.zeros((h, w, 4), dtype=np.uint8)
    layer[..., :3] = hexrgb(colour).astype(np.uint8)
    layer[..., 3] = alpha.astype(np.uint8)
    return Image.fromarray(layer, "RGBA")


def icon(train_path, out, style="sky"):
    size = (1024, 1024)
    if style == "sunset":
        canvas = gradient(size, [(0, "ffd23f"), (0.65, "ff8f1f"), (1, "e8590c")])
        canvas.alpha_composite(glow(size, (620, 430), 620, "fff4c2", 0.7))
    else:
        canvas = gradient(size, [(0, "0a4fc4"), (0.45, "1e88f0"), (0.72, "7fd0ff"), (1, "fff0c9")])
        canvas.alpha_composite(glow(size, (700, 380), 560, "ffffff", 0.55))
    train = Image.open(train_path).convert("RGBA")
    shadow = Image.new("RGBA", size, (0, 0, 0, 0))
    shadow.paste((0, 20, 60, 110), (0, 18), train.getchannel("A"))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18)))
    canvas.alpha_composite(train)
    canvas.alpha_composite(bloom(train))
    canvas.resize((512, 512), Image.LANCZOS).save(out, optimize=True)


def bloom(layer, threshold=247):
    """Soft glow around the lamps, the only near-white parts of the train."""
    rgba = np.asarray(layer).astype(float)
    lit = (rgba[..., :3].min(axis=2) >= threshold) & (rgba[..., 3] > 200)
    mask = Image.fromarray((lit * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(14))
    glowing = Image.new("RGBA", layer.size, (255, 244, 214, 0))
    glowing.putalpha(mask.point(lambda v: min(255, v * 2)))
    return glowing


def feature(background_path, out):
    w, h = 1024, 500
    bg = Image.open(background_path).convert("RGB")
    scale = max(w / bg.width, h / bg.height)
    bg = bg.resize((round(bg.width * scale), round(bg.height * scale)), Image.LANCZOS)
    left, top = (bg.width - w) // 2, (bg.height - h) // 2
    canvas = bg.crop((left, top, left + w, top + h))
    # A gentle grade so the scene reads bright at thumbnail size.
    canvas = ImageEnhance.Color(canvas).enhance(1.18)
    canvas = ImageEnhance.Brightness(canvas).enhance(1.05)
    canvas = ImageEnhance.Contrast(canvas).enhance(1.05).convert("RGBA")

    # Soft darkening behind the title only, so the scene stays bright.
    shade = np.zeros((h, w, 4), dtype=np.uint8)
    shade[..., :3] = (6, 24, 58)
    y = np.linspace(0, 1, h)
    shade[..., 3] = (np.clip((0.36 - y) / 0.36, 0, 1) ** 1.2 * 170).astype(np.uint8)[:, None]
    canvas.alpha_composite(Image.fromarray(shade, "RGBA"))

    text = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(text)
    title = ImageFont.truetype(FONT_BLACK, 72)
    sub = ImageFont.truetype(FONT_BOLD, 27)
    main_width = draw.textlength("METRO DRIVE ", font=title) + draw.textlength("3D", font=title)
    x = (w - main_width) / 2
    draw.text((x, 16), "METRO DRIVE ", font=title, fill="white")
    draw.text((x + draw.textlength("METRO DRIVE ", font=title), 16), "3D", font=title, fill="#ffd23f")
    label = "INDIAN METRO TRAIN SIMULATOR"
    spaced = " ".join(label)
    draw.text(((w - draw.textlength(spaced, font=sub)) / 2, 104), spaced, font=sub, fill="#ffe07a")
    shadow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    shadow.paste((0, 10, 35, 200), (0, 3), text.getchannel("A"))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(5)))
    canvas.alpha_composite(text)
    canvas.convert("RGB").save(out, optimize=True)


if __name__ == "__main__":
    kind, source, out, *rest = sys.argv[1:]
    {"icon": icon, "feature": feature}[kind](source, out, *rest)
    image = Image.open(out)
    print(out, image.size, image.mode)
