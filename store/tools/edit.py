"""Edits the trailer: graded gameplay clips, motion titles, key-art intro/end cards and audio.

python store/tools/edit.py <ffmpeg.exe> <workdir> <out.mp4> [--preview]
The clips in <workdir>/clips come from store/tools/trailer.mjs. The key art is AI-generated and
only used on the intro and end cards; every other picture is real gameplay.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

TOOLS = os.path.dirname(os.path.abspath(__file__))
STORE = os.path.dirname(TOOLS)
KEY_ART = os.path.join(STORE, "graphics", "ai", "key-art.png")
W, H = 1920, 1080
YELLOW = (255, 210, 63, 255)
SR = 48000


def font(kind, size):
    if kind == "head":
        f = ImageFont.truetype(r"C:\Windows\Fonts\bahnschrift.ttf", size)
        f.set_variation_by_name("Bold Condensed")
        return f
    if kind == "black":
        return ImageFont.truetype(r"C:\Windows\Fonts\seguibl.ttf", size)
    return ImageFont.truetype(r"C:\Windows\Fonts\seguisb.ttf", size)


def ease(x):
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3


def text_layer(text, f, fill, tracking=0, glow=10):
    """A line of text with a soft drop shadow, cropped to its bounds."""
    widths = [f.getlength(c) for c in text]
    width = int(sum(widths) + tracking * (len(text) - 1)) if tracking else int(f.getlength(text))
    box = f.getbbox("Hgऊ")
    pad = glow * 3 + 4
    layer = Image.new("RGBA", (width + pad * 2, box[3] + pad * 2), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    if tracking:
        x = pad
        for c, cw in zip(text, widths):
            draw.text((x, pad), c, font=f, fill=fill)
            x += cw + tracking
    else:
        draw.text((pad, pad), text, font=f, fill=fill)
    shadow = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    shadow.paste((4, 10, 28, 230), (0, 5), layer.getchannel("A"))
    shadow = shadow.filter(ImageFilter.GaussianBlur(glow))
    shadow.alpha_composite(layer)
    return shadow, pad


class Title:
    """Animated headline + subline. Styles: lower (cinematic), corner (over the HUD), hook (centred)."""

    def __init__(self, head, sub, style):
        self.style = style
        size = {"lower": (112, 44), "corner": (62, 30), "hook": (122, 46)}[style]
        self.head, self.hp = text_layer(head, font("head", size[0]), "white", glow=14 if style != "corner" else 8)
        self.sub, self.sp = text_layer(sub, font("semi", size[1]), (255, 224, 122, 255), glow=8)
        self.bar = {"lower": (10, 150), "corner": (7, 86), "hook": (220, 9)}[style]

    def paint(self, frame, t, length):
        appear, gone = ease(t / 0.35), ease((length - t) / 0.18)
        sub_in = ease((t - 0.12) / 0.35)
        shift = int((1 - appear) * 60)
        if self.style == "hook":
            cx, y = W // 2, 96
            paste(frame, self.head, cx - self.head.width // 2, y + shift - self.hp, appear * gone)
            bar = Image.new("RGBA", (max(1, int(self.bar[0] * ease((t - 0.08) / 0.4))), self.bar[1]), YELLOW)
            paste(frame, bar, cx - bar.width // 2, y + 150, gone)
            paste(frame, self.sub, cx - self.sub.width // 2, y + 178 - self.sp + shift // 2, sub_in * gone)
            return
        if self.style == "corner":
            x, y = 44, 36
            plate = Image.new("RGBA", (max(self.head.width - self.hp, self.sub.width - self.sp) + 40, 132), (0, 0, 0, 0))
            ImageDraw.Draw(plate).rounded_rectangle((0, 0, plate.width - 1, plate.height - 1), 18, fill=(6, 12, 30, 170))
            paste(frame, plate, x - 18 - int((1 - appear) * 40), y - 8, appear * gone)
        else:
            x, y = 104, H - 300
        bar = Image.new("RGBA", (self.bar[0], max(1, int(self.bar[1] * ease(t / 0.3)))), YELLOW)
        paste(frame, bar, x - (30 if self.style == "lower" else 2), y + (10 if self.style == "lower" else 16), gone)
        head_x = x if self.style == "lower" else x + 18
        head_y = y if self.style == "lower" else y
        paste(frame, self.head, head_x - self.hp - int((1 - appear) * 70), head_y - self.hp, appear * gone)
        sub_y = y + (132 if self.style == "lower" else 76)
        paste(frame, self.sub, head_x - self.sp - int((1 - sub_in) * 40), sub_y - self.sp, sub_in * gone)


def paste(frame, layer, x, y, alpha=1.0):
    """Alpha-blends an RGBA layer onto an RGB uint8 frame in place, clipping at the edges."""
    if alpha <= 0.003:
        return
    x, y = int(x), int(y)
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(frame.shape[1], x + layer.width), min(frame.shape[0], y + layer.height)
    if x1 <= x0 or y1 <= y0:
        return
    src = np.asarray(layer)[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    a = src[..., 3:] / 255 * alpha
    region = frame[y0:y1, x0:x1].astype(np.float32)
    frame[y0:y1, x0:x1] = (region + (src[..., :3] - region) * a + 0.5).astype(np.uint8)


def zoom(frame, scale, centre=(0.5, 0.5)):
    if abs(scale - 1) < 1e-4:
        return frame
    w, h = W / scale, H / scale
    left = min(max(0, centre[0] * W - w / 2), W - w)
    top = min(max(0, centre[1] * H - h / 2), H - h)
    return np.array(Image.fromarray(frame).resize((W, H), Image.BICUBIC, box=(left, top, left + w, top + h)))


def vignette_map(strength=0.24):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
    return (1 - strength * np.clip((d - 0.45) / 0.55, 0, 1) ** 1.6)[..., None]


def grade_filter(night):
    bloom, opacity = (205, 0.22) if night else (188, 0.30)
    lut = f"'clip((val-{bloom})*255/(255-{bloom}),0,255)'"
    return (
        "scale=in_color_matrix=bt709:in_range=tv,format=gbrp,split[base][glow];"
        f"[glow]lutrgb=r={lut}:g={lut}:b={lut},gblur=sigma=18[soft];"
        f"[base][soft]blend=all_mode=screen:all_opacity={opacity},"
        "eq=contrast=1.06:saturation=1.14:gamma=0.98,"
        "colorbalance=rs=0.015:bs=-0.02:rm=0.012:bm=-0.012:rh=0.01:bh=-0.01,"
        "unsharp=5:5:0.35:5:5:0,format=rgb24"
    )


def clip_frames(ffmpeg, path, night):
    proc = subprocess.Popen([ffmpeg, "-loglevel", "error", "-i", path, "-vf", grade_filter(night), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                            stdout=subprocess.PIPE)
    size = W * H * 3
    while True:
        data = proc.stdout.read(size)
        if len(data) < size:
            break
        yield np.frombuffer(data, dtype=np.uint8).reshape(H, W, 3).copy()
    proc.stdout.close()
    if proc.wait():
        raise RuntimeError(f"ffmpeg failed on {path}")


class KeyArt:
    def __init__(self):
        art = Image.open(KEY_ART).convert("RGB")
        scale = max(W / art.width, H / art.height)
        self.art = art.resize((round(art.width * scale), round(art.height * scale)), Image.LANCZOS)

    def view(self, scale, cx, cy):
        """A WxH window of the key art, zoomed by `scale` around (cx, cy) in art pixels."""
        w, h = W / scale, H / scale
        left = min(max(0, cx - w / 2), self.art.width - w)
        top = min(max(0, cy - h / 2), self.art.height - h)
        return np.array(self.art.resize((W, H), Image.BICUBIC, box=(left, top, left + w, top + h)))


def intro_frames(art, count, fps):
    sweep = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sweep).polygon([(0, H), (160, H), (560, 0), (400, 0)], fill=255)
    sweep = np.asarray(sweep.filter(ImageFilter.GaussianBlur(40)), dtype=np.float32)[..., None] / 255
    for k in range(count):
        t = k / fps
        frame = art.view(1.0 + 0.07 * (t / (count / fps)) ** 1.1, 960, 600).astype(np.float32)
        # A quick glint across the card, then a flash into the gameplay.
        shift = int((t - 0.55) / 0.7 * (W + 600)) - 600
        if -600 < shift < W:
            moved = np.roll(sweep, shift, axis=1)
            if shift < 0:
                moved[:, W + shift:] = 0
            frame += moved * 60
        fade_in = ease(t / 0.18)
        frame *= 0.25 + 0.75 * fade_in
        yield np.clip(frame, 0, 255).astype(np.uint8)


def end_frames(art, count, fps):
    lines = [
        (text_layer("Drive real Indian metro lines in 3D", font("head", 70), "white", glow=12), 0.25, H - 250),
        (text_layer("19 CITIES  ·  57 LINES  ·  FAN-MADE SIMULATOR", font("semi", 34), (255, 224, 122, 255), tracking=2), 0.45, H - 152),
        (text_layer("Not affiliated with any metro operator. Map data © OpenStreetMap contributors.", font("semi", 24), (226, 232, 240, 255)), 0.65, H - 88),
    ]
    shade = np.clip((np.arange(H) / H - 0.55) / 0.4, 0, 1)[:, None, None] * 0.82
    for k in range(count):
        t = k / fps
        frame = art.view(1.08 - 0.08 * ease(t / 2.5), 980, 600).astype(np.float32)
        frame = (frame * (1 - shade) + np.array((6, 10, 24), np.float32) * shade).astype(np.uint8)
        for (layer, pad), delay, y in lines:
            a = ease((t - delay) / 0.4)
            paste(frame, layer, W // 2 - layer.width // 2, y - pad + int((1 - a) * 40), a)
        if k > count - fps * 0.5:
            frame = (frame * max(0, (count - k) / (fps * 0.5))).astype(np.uint8)
        yield frame


def city_label(name):
    return text_layer(name, font("head", 150), "white", tracking=10, glow=16)


def timeline(spec):
    start = 0.0
    for segment in spec["segments"]:
        yield segment, start
        start += segment["seconds"]


def video(ffmpeg, work, spec, out, audio, preview):
    fps = spec["fps"]
    vignette = vignette_map()
    art = KeyArt()
    command = [ffmpeg, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
               "-i", audio,
               "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
               "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
               "-c:v", "libx264", "-preset", "veryfast" if preview else "slow", "-crf", "26" if preview else "18",
               "-profile:v", "high", "-g", str(fps), "-bf", "2",
               "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "320k", "-ar", str(SR),
               "-movflags", "+faststart", "-shortest", out]
    encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
    written = 0
    for segment, start in timeline(spec):
        count = round(segment["seconds"] * fps)
        if segment["type"] == "keyart":
            frames = intro_frames(art, count, fps)
        elif segment["type"] == "endcard":
            frames = end_frames(art, count, fps)
        else:
            frames = clip_frames(ffmpeg, os.path.join(work, "clips", segment["id"] + ".mp4"), segment.get("time") == "night")
        style = segment.get("style", "corner" if segment.get("hud") else "lower")
        titles = segment.get("titles") or ([{"from": 0, "to": segment["seconds"], "title": segment["title"]}] if "title" in segment else [])
        titles = [(x["from"], x["to"], Title(*x["title"], style)) for x in titles]
        label = city_label(segment["city_name"]) if "city_name" in segment else None
        for k, frame in enumerate(frames):
            if k >= count:
                break
            t = k / fps
            if segment["type"] == "game":
                # Punch in on every cut, settling over a few frames.
                punch = 0.055 if label else 0.035
                frame = zoom(frame, 1 + punch * (1 - ease(t / (0.18 if label else 0.25))))
                frame = (frame * vignette + 0.5).astype(np.uint8)
                for begin, end, title in titles:
                    if begin <= t < end:
                        title.paint(frame, t - begin, end - begin)
                if label:
                    layer, pad = label
                    size = 1 + 0.18 * (1 - ease(t / 0.14))
                    scaled = layer.resize((int(layer.width * size), int(layer.height * size)), Image.BICUBIC)
                    paste(frame, scaled, W // 2 - scaled.width // 2, H - 250 - int(pad * size) - (scaled.height - layer.height) // 2)
                    bar = Image.new("RGBA", (int(260 * ease(t / 0.2)) + 1, 10), YELLOW)
                    paste(frame, bar, W // 2 - bar.width // 2, H - 72)
            if segment.get("flash") and k < 9:
                a = 0.85 * (1 - k / 9) ** 1.5
                frame = (frame + (255 - frame.astype(np.float32)) * a).astype(np.uint8)
            encoder.stdin.write(frame.tobytes())
            written += 1
        print(f"{start:5.1f}s {segment['id']}", flush=True)
    encoder.stdin.close()
    if encoder.wait():
        raise RuntimeError("encoding failed")
    print(f"{out}: {written} frames ({written / fps:.2f} s)")


def sfx_track(work, spec, seconds):
    track = np.zeros((int(seconds * SR), 2), np.float32)
    duck = np.ones(len(track), np.float32)
    for segment, start in timeline(spec):
        path = os.path.join(work, "clips", segment.get("id", "") + ".pcm")
        if segment["type"] != "game" or not os.path.exists(path):
            continue
        pcm = np.fromfile(path, dtype="<i2").reshape(-1, 2).astype(np.float32) / 32768
        pcm = pcm[: int(segment["seconds"] * SR)]
        fade = min(len(pcm) // 2, int(0.03 * SR))
        ramp = np.linspace(0, 1, fade, dtype=np.float32)[:, None]
        pcm[:fade] *= ramp
        pcm[-fade:] *= ramp[::-1]
        level = 0.5 if "city_name" in segment else 1.0
        i = int(start * SR)
        track[i:i + len(pcm)] += pcm[: len(track) - i] * level
        for action in segment.get("actions", []):
            moment = start + action["at"] + (0.6 if action["do"] == "lightning" else 0)
            if action["do"] in ("horn-on", "lightning"):
                duck[int(moment * SR):int((moment + 0.9) * SR)] = 0.65
        if segment["id"] == "stop":
            duck[int((start + 2) * SR):int((start + 3.6) * SR)] = 0.7
    kernel = np.ones(int(0.08 * SR), np.float32) / int(0.08 * SR)
    return track, np.convolve(duck, kernel, mode="same")[:, None]


def audio(work, spec, path):
    import music

    seconds = sum(s["seconds"] for s in spec["segments"])
    score = music.render(seconds).astype(np.float32)
    sfx, duck = sfx_track(work, spec, seconds)
    peak = np.percentile(np.abs(sfx), 99.9) or 1
    sfx *= min(3.5, 0.5 / peak)
    mix = score * duck * 0.82 + sfx
    mix = np.tanh(mix * 0.95)
    mix /= max(1.0, np.abs(mix).max() / 0.95)
    music.write_wav(path, mix)
    print(f"audio {seconds:.1f} s, sfx peak {peak:.3f}")


def thumbnail(path):
    """16:9 crop of the key art (keeping the title) for the YouTube thumbnail."""
    art = Image.open(KEY_ART).convert("RGB")
    height = round(art.width * 9 / 16)
    top = min(16, art.height - height)
    art.crop((0, top, art.width, top + height)).resize((1280, 720), Image.LANCZOS).save(path, quality=92)


def main():
    sys.path.insert(0, TOOLS)
    ffmpeg, work, out = sys.argv[1:4]
    preview = "--preview" in sys.argv
    with open(os.environ.get("TRAILER_SPEC", os.path.join(TOOLS, "trailer.json")), encoding="utf-8") as f:
        spec = json.load(f)
    wav = os.path.join(work, "mix.wav")
    audio(work, spec, wav)
    video(ffmpeg, work, spec, out, wav, preview)
    thumbnail(os.path.join(os.path.dirname(os.path.abspath(out)), "youtube-thumbnail.jpg"))


if __name__ == "__main__":
    main()
