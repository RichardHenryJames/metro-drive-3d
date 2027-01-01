"""Framed Play screenshots with a headline: the real screenshot, uniformly scaled and uncropped,
on the orange brand background. The headline band stays under 20% of the height.

python store/tools/caption_shots.py
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

STORE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
GRAPHICS = os.path.join(STORE, "graphics")
OUT = os.path.join(GRAPHICS, "captioned")

CAPTIONS = {
    "phone": {
        "01-cab-arriving-bengaluru": ("DRIVE 57 METRO LINES", "19 CITIES · REAL ROUTES"),
        "02-window-iskcon-temple": ("LANDMARKS AT YOUR WINDOW", "ISKCON TEMPLE · BENGALURU"),
        "03-night-hitec-city-hyderabad": ("NIGHT RUNS, CITY LIGHTS", "HITEC CITY · HYDERABAD"),
        "04-monsoon-cab-mumbai": ("MONSOON RUNS", "MUMBAI · LINE 1"),
        "05-underground-kolkata": ("GO UNDERGROUND", "KOLKATA · GREEN LINE"),
        "06-route-map-delhi": ("ROUTE MAPS FOR 19 CITIES", "DELHI NCR"),
        "07-lotus-temple-delhi": ("SEE THE LOTUS TEMPLE", "DELHI · VIOLET LINE"),
        "08-platform-boarding-chennai": ("OPEN THE RIGHT DOORS", "CHENNAI · BLUE LINE"),
    },
    "tablet-7in": {
        "01-cab-delhi": ("REAL STATION NAMES", "DELHI · YELLOW LINE"),
        "02-trackside-jaipur": ("SIX CAMERA VIEWS", "JAIPUR · PINK LINE"),
        "03-night-chase-mumbai": ("DRIVE AFTER DARK", "MUMBAI · LINE 1"),
        "04-stop-marker-pune": ("STOP RIGHT ON THE MARK", "PUNE · PURPLE LINE"),
        "05-route-map-mumbai": ("EXPLORE EVERY CITY'S MAP", "MUMBAI"),
    },
    "tablet-10in": {
        "01-aerial-iskcon-bengaluru": ("SEE THE CITY FROM ABOVE", "BENGALURU · GREEN LINE"),
        "02-monsoon-chase-chennai": ("MONSOON STORMS", "CHENNAI · BLUE LINE"),
        "03-window-evening-pune": ("ANNOUNCEMENTS IN LOCAL LANGUAGES", "PUNE · AQUA LINE"),
        "04-cab-kochi": ("FROM THE DRIVER'S CAB", "KOCHI · BLUE LINE"),
        "05-setup-cities": ("PICK A CITY, LINE AND WEATHER", "19 CITIES"),
    },
}


def head_font(size):
    f = ImageFont.truetype(r"C:\Windows\Fonts\bahnschrift.ttf", size)
    f.set_variation_by_name("Bold Condensed")
    return f


def background(w, h, seed):
    rng = np.random.default_rng(seed)
    x = np.linspace(0, 1, w)[None, :]
    y = np.linspace(0, 1, h)[:, None]
    k = np.clip((x * 0.35 + y * 0.65), 0, 1)
    stops = [(0.0, (255, 158, 28)), (0.5, (236, 92, 14)), (1.0, (122, 30, 30))]
    rgb = np.stack([np.interp(k, [p for p, _ in stops], [c[i] for _, c in stops]) for i in range(3)], axis=2)
    # Warm glow behind the headline.
    d = np.hypot((x - 0.5) * w / h, y - 0.02)
    rgb += np.clip(1 - d / 0.75, 0, 1)[..., None] ** 2 * np.array((60, 70, 20))
    image = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert("RGBA")

    streaks = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(streaks)
    s = h / 1080
    for _ in range(90):
        sx, sy = rng.uniform(-0.2, 1.0) * w, rng.uniform(0, 1) * h
        length = rng.uniform(120, 460) * s
        draw.line((sx, sy, sx + length, sy), fill=(255, 226, 150, int(rng.uniform(18, 60))), width=max(1, int(rng.uniform(2, 6) * s)))
    image.alpha_composite(streaks.filter(ImageFilter.GaussianBlur(1.5 * s)))
    return image


def rounded(size, radius):
    mask = Image.new("L", (size[0] * 2, size[1] * 2), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] * 2 - 1, size[1] * 2 - 1), radius * 2, fill=255)
    return mask.resize(size, Image.LANCZOS)


def text_with_shadow(canvas, xy, text, font, fill, blur, offset):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).text(xy, text, font=font, fill=fill)
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    shadow.paste((70, 16, 0, 190), (0, offset), layer.getchannel("A"))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(blur)))
    canvas.alpha_composite(layer)


def compose(source, headline, kicker, seed):
    shot = Image.open(source).convert("RGB")
    w, h = shot.size
    s = h / 1080
    canvas = background(w, h, seed)

    inner = (round(1536 * s), round(864 * s))
    left, top = (w - inner[0]) // 2, h - inner[1] - round(28 * s)
    border = round(8 * s)
    frame = (inner[0] + border * 2, inner[1] + border * 2)
    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    shadow.paste((45, 8, 0, 170), (left - border, top - border + round(16 * s)), rounded(frame, round(28 * s)))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(22 * s)))
    canvas.paste((255, 244, 230), (left - border, top - border), rounded(frame, round(24 * s)))
    canvas.paste(shot.resize(inner, Image.LANCZOS), (left, top), rounded(inner, round(16 * s)))

    kf, hf = head_font(round(34 * s)), head_font(round(96 * s))
    draw = ImageDraw.Draw(canvas)
    kw = draw.textlength(kicker, font=kf) + round(44 * s)
    pill = (round((w - kw) / 2), round(16 * s), round((w + kw) / 2), round(60 * s))
    draw.rounded_rectangle(pill, round(22 * s), fill=(20, 18, 40, 235))
    draw.text((w / 2, (pill[1] + pill[3]) / 2), kicker, font=kf, fill=(255, 210, 63), anchor="mm")
    text_with_shadow(canvas, (round((w - draw.textlength(headline, font=hf)) / 2), round(66 * s)), headline, hf, "white", 7 * s, round(6 * s))
    band = top - border
    assert band <= 0.2 * h, f"headline band {band}px exceeds 20% of {h}px"
    return canvas.convert("RGB")


def main():
    seed = 1
    for folder, captions in CAPTIONS.items():
        os.makedirs(os.path.join(OUT, folder), exist_ok=True)
        for name, (headline, kicker) in captions.items():
            image = compose(os.path.join(GRAPHICS, folder, name + ".png"), headline, kicker, seed)
            path = os.path.join(OUT, folder, name + ".png")
            image.save(path, optimize=True)
            print(f"{folder}/{name}: {image.size[0]}x{image.size[1]}, {os.path.getsize(path) / 1e6:.1f} MB")
            seed += 1
    missing = [f"{f}/{n}" for f in CAPTIONS for n in (x[:-4] for x in os.listdir(os.path.join(GRAPHICS, f)) if x.endswith(".png"))
               if n not in CAPTIONS[f]]
    if missing:
        sys.exit(f"no caption for {missing}")


if __name__ == "__main__":
    main()
