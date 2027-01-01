"""Contact sheet of the v2 store assets: AI-made art, captioned screenshots and trailer frames.
Also validates the captioned shots against Play's format rules.

python store/tools/contact_sheet_v2.py <ffmpeg.exe>
"""
import io
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from contact_sheet import FONT, GRAPHICS, STORE, check  # noqa: E402

TRAILER = os.path.join(STORE, "video", "metro-drive-3d-trailer.mp4")
FRAMES = [(0.9, "0:00 AI key art (intro)"), (3.2, "hook"), (5.5, "Lotus Temple"), (8.6, "driver's cab"), (13.0, "window seat"),
          (15.0, "ISKCON"), (17.0, "monsoon"), (21.0, "night"), (25.0, "underground"), (31.4, "doors + score"),
          (33.2, "city montage"), (40.5, "end card (AI art)")]
SECTIONS = [("Phone, captioned (1920×1080)", "phone", 4), ("7-inch tablet, captioned (1920×1080)", "tablet-7in", 5),
            ("10-inch tablet, captioned (2560×1440)", "tablet-10in", 5)]
WIDTH, PAD, BG = 2000, 20, "#15181e"


def grid(heading, items, columns, note=""):
    title, label = ImageFont.truetype(FONT, 32), ImageFont.truetype(FONT, 18)
    cell = (WIDTH - PAD * (columns + 1)) // columns
    height = cell * 9 // 16
    rows = (len(items) + columns - 1) // columns
    block = Image.new("RGB", (WIDTH, 60 + rows * (height + 32)), BG)
    draw = ImageDraw.Draw(block)
    draw.text((PAD, 10), heading, font=title, fill="#ffd23f")
    if note:
        draw.text((WIDTH - PAD - draw.textlength(note, font=label), 22), note, font=label, fill="#94a3b8")
    for k, (image, name) in enumerate(items):
        x, y = PAD + (k % columns) * (cell + PAD), 60 + (k // columns) * (height + 32)
        block.paste(image.resize((cell, height), Image.LANCZOS), (x, y))
        draw.text((x, y + height + 3), name, font=label, fill="#cbd5e1")
    return block


def trailer_frames(ffmpeg):
    for t, name in FRAMES:
        data = subprocess.run([ffmpeg, "-loglevel", "error", "-ss", str(t), "-i", TRAILER, "-frames:v", "1",
                               "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True, check=True).stdout
        yield Image.open(io.BytesIO(data)).convert("RGB"), f"{t:.1f}s  {name}"


def main():
    ffmpeg = sys.argv[1]
    label = ImageFont.truetype(FONT, 20)
    top = Image.new("RGB", (WIDTH, 620), BG)
    draw = ImageDraw.Draw(top)
    draw.text((PAD, 12), "Metro Drive 3D: store assets v2", font=ImageFont.truetype(FONT, 36), fill="white")
    icon = Image.open(os.path.join(GRAPHICS, "ai", "icon-512.png")).convert("RGB").resize((460, 460), Image.LANCZOS)
    mask = Image.new("L", (460, 460), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 459, 459), radius=100, fill=255)
    top.paste(icon, (PAD, 74), mask)
    feature = Image.open(os.path.join(GRAPHICS, "ai", "feature-graphic-1024x500.png")).convert("RGB")
    top.paste(feature, (PAD + 500, 74))
    draw.text((PAD, 545), "Icon 512×512: AI-generated (label in Play)", font=label, fill="#cbd5e1")
    draw.text((PAD + 500, 585), "Feature graphic 1024×500: AI-generated (label in Play)", font=label, fill="#cbd5e1")

    failures = []
    blocks = [top]
    for heading, folder, columns in SECTIONS:
        directory = os.path.join(GRAPHICS, "captioned", folder)
        names = sorted(n for n in os.listdir(directory) if n.endswith(".png"))
        items = []
        for n in names:
            path = os.path.join(directory, n)
            failures += [f"{folder}/{n}: {p}" for p in check(path)]
            items.append((Image.open(path).convert("RGB"), n[:-4]))
        blocks.append(grid(heading, items, columns, "Real gameplay, scaled uniformly and uncropped"))
    blocks.append(grid("Trailer v2 key frames (42 s, 1080p60)", list(trailer_frames(ffmpeg)), 4,
                       "Everything except the intro and end cards is real gameplay"))

    sheet = Image.new("RGB", (WIDTH, sum(b.height for b in blocks) + PAD), BG)
    y = 0
    for block in blocks:
        sheet.paste(block, (0, y))
        y += block.height
    out = os.path.join(STORE, "contact-sheet-v2.png")
    sheet.save(out, optimize=True)
    print(out, sheet.size)
    print("\n".join(failures) if failures else "All captioned shots pass the Play format checks.")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
