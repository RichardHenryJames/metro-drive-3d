"""Checks the store graphics against Play's rules and writes a contact sheet.

python store/tools/contact_sheet.py
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

STORE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
GRAPHICS = os.path.join(STORE, "graphics")
FONT = r"C:\Windows\Fonts\segoeuib.ttf"
SECTIONS = [("Phone screenshots (1920×1080)", "phone", 4), ("7-inch tablet (1920×1080)", "tablet-7in", 5),
            ("10-inch tablet (2560×1440)", "tablet-10in", 5)]


def check(path, size=None, alpha=False, max_bytes=8 * 1024 * 1024):
    image = Image.open(path)
    problems = []
    if size and image.size != size:
        problems.append(f"size {image.size}, expected {size}")
    if not alpha and image.mode != "RGB":
        problems.append(f"mode {image.mode}, must be 24-bit RGB")
    w, h = image.size
    # Screenshot limits; the icon and feature graphic have fixed sizes instead.
    if not size and (min(w, h) < 320 or max(w, h) > 3840 or max(w, h) > 2 * min(w, h)):
        problems.append(f"dimensions {w}x{h} outside Play limits")
    if os.path.getsize(path) > max_bytes:
        problems.append("file too large")
    return problems


def main():
    failures = []
    icon = os.path.join(GRAPHICS, "icon-512.png")
    feature = os.path.join(GRAPHICS, "feature-graphic-1024x500.png")
    failures += [f"icon: {p}" for p in check(icon, (512, 512), alpha=True, max_bytes=1024 * 1024)]
    failures += [f"feature: {p}" for p in check(feature, (1024, 500))]
    shots = {}
    for _, folder, _ in SECTIONS:
        names = sorted(n for n in os.listdir(os.path.join(GRAPHICS, folder)) if n.endswith(".png"))
        shots[folder] = [os.path.join(GRAPHICS, folder, n) for n in names]
        for path in shots[folder]:
            failures += [f"{folder}/{os.path.basename(path)}: {p}" for p in check(path)]
        print(folder, len(names))

    width, pad = 2000, 24
    title = ImageFont.truetype(FONT, 34)
    label = ImageFont.truetype(FONT, 18)
    blocks = []

    top = Image.new("RGB", (width, 600), "#15181e")
    d = ImageDraw.Draw(top)
    d.text((pad, 12), "Metro Drive 3D: Google Play graphics for approval", font=title, fill="white")
    mask = Image.new("L", (360, 360), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 359, 359), radius=80, fill=255)
    top.paste(Image.open(icon).convert("RGB").resize((360, 360), Image.LANCZOS), (pad, 80), mask)
    d.text((pad, 450), "App icon 512×512 (Play applies the rounded mask)", font=label, fill="#cbd5e1")
    top.paste(Image.open(feature).convert("RGB"), (width - 1024 - pad, 72))
    d.text((width - 1024 - pad, 576), "Feature graphic 1024×500", font=label, fill="#cbd5e1")
    alt = os.path.join(GRAPHICS, "icon-512-blue.png")
    if os.path.exists(alt):
        small = Image.open(alt).convert("RGB").resize((240, 240), Image.LANCZOS)
        top.paste(small, (pad + 400, 140), mask.resize((240, 240)))
        d.text((pad + 400, 390), "Alternative (blue)", font=label, fill="#cbd5e1")
    blocks.append(top)

    for heading, folder, columns in SECTIONS:
        cell = (width - pad * (columns + 1)) // columns
        height = cell * 9 // 16
        rows = (len(shots[folder]) + columns - 1) // columns
        block = Image.new("RGB", (width, 60 + rows * (height + 34)), "#15181e")
        d = ImageDraw.Draw(block)
        d.text((pad, 10), heading, font=title, fill="#ffd23f")
        for k, path in enumerate(shots[folder]):
            x = pad + (k % columns) * (cell + pad)
            y = 60 + (k // columns) * (height + 34)
            block.paste(Image.open(path).convert("RGB").resize((cell, height), Image.LANCZOS), (x, y))
            d.text((x, y + height + 4), os.path.splitext(os.path.basename(path))[0], font=label, fill="#cbd5e1")
        blocks.append(block)

    sheet = Image.new("RGB", (width, sum(b.height for b in blocks) + pad), "#15181e")
    y = 0
    for block in blocks:
        sheet.paste(block, (0, y))
        y += block.height
    out = os.path.join(STORE, "contact-sheet.png")
    sheet.save(out, optimize=True)
    print(out, sheet.size)
    print("\n".join(failures) if failures else "All graphics pass the Play format checks.")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
