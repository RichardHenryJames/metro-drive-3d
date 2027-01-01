"""Original trailer soundtrack, synthesised from scratch (no samples or recordings).

120 BPM in D: santoor-like plucks, tabla, pads, bass and a four-on-the-floor kit, arranged
to the cut points in trailer.json (1 bar = 2 s).
python store/tools/music.py <out.wav> [seconds]
"""
import sys
import wave

import numpy as np
from scipy import signal

SR = 48000
BEAT = 0.5
BAR = 4 * BEAT
rng = np.random.default_rng(7)

NOTES = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def hz(name):
    return 440 * 2 ** ((NOTES[name[:-1]] + 12 * (int(name[-1]) + 1) - 69) / 12)


def t_axis(seconds):
    return np.arange(int(seconds * SR)) / SR


def noise(seconds):
    return rng.standard_normal(int(seconds * SR))


def sos(kind, freq, q=0.707):
    nyq = SR / 2
    if kind == "bp":
        lo, hi = freq
        return signal.butter(2, [lo / nyq, hi / nyq], "bandpass", output="sos")
    return signal.butter(2, freq / nyq, "lowpass" if kind == "lp" else "highpass", output="sos")


def filt(x, kind, freq):
    return signal.sosfilt(sos(kind, freq), x)


def kick(level=1.0):
    t = t_axis(0.42)
    f = 46 + 120 * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5)
    click = filt(noise(0.42), "hp", 2000) * np.exp(-t * 350) * 0.25
    return np.tanh((body + click) * 1.6) * 0.72 * level


def clap():
    t = t_axis(0.35)
    env = sum(np.where(t >= d, np.exp(-(t - d) * 120), 0) for d in (0, 0.011, 0.023))
    env = env + np.where(t >= 0.03, np.exp(-(t - 0.03) * 18), 0)
    return filt(noise(0.35), "bp", (900, 5200)) * env * 0.28


def snare():
    t = t_axis(0.22)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (filt(noise(0.22), "hp", 1500) * np.exp(-t * 22) * 0.35 + tone * 0.4) * 0.8


def hat(open_=False):
    length = 0.25 if open_ else 0.07
    t = t_axis(length)
    return filt(noise(length), "hp", 7500) * np.exp(-t * (14 if open_ else 70)) * 0.22


def tabla(stroke):
    if stroke == "ge":  # bass stroke with the pitch sliding up
        t = t_axis(0.45)
        f = 82 + 55 * (1 - np.exp(-t * 9))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.55
    t = t_axis(0.25)
    base = hz("D5") if stroke == "na" else hz("A4")
    ring = sum(a * np.sin(2 * np.pi * base * m * t) for m, a in ((1, 1.0), (2.01, 0.5), (3.03, 0.25)))
    return (ring * np.exp(-t * (26 if stroke == "na" else 16)) + filt(noise(0.25), "bp", (2000, 6000)) * np.exp(-t * 90) * 0.5) * 0.22


def pluck(name, seconds=1.4, bright=0.9):
    """Karplus-Strong string with a little sitar-like buzz."""
    f = hz(name)
    n = int(round(SR / f))
    excitation = np.zeros(int(seconds * SR))
    burst = rng.uniform(-1, 1, n)
    excitation[:n] = filt(np.tile(burst, 4), "lp", 2500 + 9000 * bright)[-n:]
    a = np.zeros(n + 2)
    a[0], a[n], a[n + 1] = 1, -0.497, -0.497
    y = signal.lfilter([1], a, excitation)
    y = np.tanh(y * 2.2) * 0.5 + y * 0.5
    t = t_axis(seconds)
    return y * np.exp(-t * 1.6) * 0.5


def saw(f, t):
    return 2 * ((f * t) % 1) - 1


def pad(chord, seconds, cutoff=2200):
    t = t_axis(seconds)
    left = sum(saw(hz(n) * d, t) for n in chord for d in (0.995, 1.0))
    right = sum(saw(hz(n) * d, t) for n in chord for d in (1.005, 1.0015))
    env = np.minimum(1, t / 0.25) * np.minimum(1, np.maximum(0, (seconds - t) / 0.2))
    out = np.stack([filt(left, "lp", cutoff), filt(right, "lp", cutoff)], axis=1)
    return out * env[:, None] / (len(chord) * 2) * 0.55


def bass(name, seconds):
    t = t_axis(seconds)
    f = hz(name)
    x = saw(f, t) * 0.6 + np.sin(2 * np.pi * f * t)
    env = np.minimum(1, t / 0.008) * np.minimum(1, np.maximum(0, (seconds - t) / 0.04))
    return np.tanh(filt(x, "lp", 520) * env * 1.4) * 0.34


def boom():
    t = t_axis(2.2)
    f = 38 + 60 * np.exp(-t * 6)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    return np.tanh(low * 1.8 + filt(noise(2.2), "lp", 900) * np.exp(-t * 6) * 0.6) * 0.75


def crash():
    t = t_axis(2.4)
    metal = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (3100, 4270, 5390, 6800, 8120))
    return (filt(noise(2.4), "hp", 4500) + metal * 0.25) * np.exp(-t * 1.9) * 0.2


def riser(seconds):
    t = t_axis(seconds)
    k = t / seconds
    x = noise(seconds)
    out = np.zeros_like(x)
    step = int(0.02 * SR)
    zi = None
    for i in range(0, len(x), step):
        centre = 400 * (20 ** (i / len(x)))
        section = sos("bp", (centre * 0.7, min(centre * 1.5, 20000)))
        zi = signal.sosfilt_zi(section) * 0 if zi is None else zi
        out[i:i + step], zi = signal.sosfilt(section, x[i:i + step], zi=zi)
    sweep = np.sin(2 * np.pi * np.cumsum(220 * 4 ** k) / SR) * 0.08
    return (out * 0.55 + sweep) * k ** 2


def chime():
    out = np.zeros(int(2.0 * SR))
    for i, name in enumerate(("F#5", "A5", "D6")):
        t = t_axis(2.0 - i * 0.22)
        tone = (np.sin(2 * np.pi * hz(name) * t) + 0.35 * np.sin(2 * np.pi * hz(name) * 2.76 * t)) * np.exp(-t * 2.4)
        start = int(i * 0.22 * SR)
        out[start:start + len(tone)] += tone * 0.22
    return out


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.bus = {name: np.zeros((self.n + 4 * SR, 2)) for name in ("drums", "bass", "pad", "lead", "fx")}
        self.kicks = []

    def add(self, bus, at, sound, gain=1.0, pan=0.0):
        start = int(at * SR)
        if sound.ndim == 1:
            sound = np.stack([sound * np.sqrt(0.5 - pan / 2), sound * np.sqrt(0.5 + pan / 2)], axis=1) * 1.41
        end = min(start + len(sound), len(self.bus[bus]))
        self.bus[bus][start:end] += sound[: end - start] * gain

    def kick(self, at, level=1.0):
        self.kicks.append(at)
        self.add("drums", at, kick(level))

    def duck(self):
        env = np.ones(self.n + 4 * SR)
        shape = 1 - 0.62 * np.exp(-t_axis(0.35) * 11)
        for at in self.kicks:
            i = int(at * SR)
            env[i:i + len(shape)] = np.minimum(env[i:i + len(shape)], shape)
        return env[:, None]


CHORDS = [("D4", "F#4", "A4", "E5"), ("B3", "D4", "F#4", "A4"), ("G3", "B3", "D4", "F#4"), ("A3", "C#4", "E4", "B4")]
ROOTS = ["D2", "B1", "G1", "A1"]
# Two-bar hooks: (beat, note) in eighths, D major pentatonic.
HOOK_A = [(0, "A5"), (1, "F#5"), (1.5, "A5"), (2, "B5"), (3, "A5"), (3.5, "F#5"), (4, "E5"), (5, "D5"), (5.5, "E5"), (6, "F#5"), (7, "A5")]
HOOK_B = [(0, "B5"), (1, "A5"), (1.5, "B5"), (2, "D6"), (3, "B5"), (3.5, "A5"), (4, "F#5"), (5, "E5"), (5.5, "F#5"), (6, "D5")]


def compose(seconds=42.0):
    mix = Mix(seconds)

    # Bar 0, over the key art: pad swell, santoor run up and a riser into the drop.
    mix.add("pad", 0, pad(("D3", "A3", "D4", "F#4"), 2.1, 1400), 1.1)
    for i, name in enumerate(("D5", "E5", "F#5", "A5", "B5", "D6", "E6", "F#6")):
        mix.add("lead", 0.25 + i * 0.125, pluck(name, 1.2), 0.5 + i * 0.05, pan=-0.4 + i * 0.11)
    mix.add("fx", 0.9, riser(1.1), 0.9)
    mix.add("lead", 0.0, chime(), 0.7)

    for bar in range(1, 19):
        start = bar * BAR
        chord, root = CHORDS[(bar - 1) % 4], ROOTS[(bar - 1) % 4]
        if bar == 14:  # "stop on the mark": hold back and tick down to the doors.
            mix.add("pad", start, pad(chord, BAR, 900), 1.2)
            for beat in (0, 2):
                mix.kick(start + beat * BEAT, 0.7)
            for i in range(16):
                mix.add("drums", start + i * BEAT / 4, hat(), 0.5 + i / 24, pan=0.3)
            for i, name in enumerate(("D5", "F#5", "A5", "D6")):
                mix.add("lead", start + i * BEAT, pluck(name), 0.7)
            mix.add("fx", start + 0.6, riser(1.4), 1.0)
            continue

        montage = bar in (16, 17)
        for beat in range(4):
            at = start + beat * BEAT
            mix.kick(at)
            mix.add("drums", at + BEAT / 2, hat(open_=True), 0.7, pan=0.25)
            mix.add("drums", at + BEAT / 4, hat(), 0.5, pan=-0.3)
            mix.add("drums", at + 3 * BEAT / 4, hat(), 0.6, pan=-0.3)
            if beat in (1, 3):
                mix.add("drums", at, clap(), 1.0)
            mix.add("bass", at + BEAT / 2, bass(root, BEAT / 2 - 0.02))
            if montage:
                stab = CHORDS[beat]
                mix.add("pad", at, pad(stab, 0.3, 4200), 1.5)
                mix.add("lead", at, pluck(stab[2].replace("4", "5"), 0.6), 0.8)
        for i, stroke in ((0, "ge"), (3, "na"), (6, "tin"), (10, "na"), (11, "tin"), (14, "ge")):
            mix.add("drums", start + i * BEAT / 4, tabla(stroke), 0.8, pan=0.15)
        if not montage:
            mix.add("pad", start, pad(chord, BAR, 2600), 0.85)
            # Each two-bar hook is split over two bars, alternating the A and B phrases.
            offset = 0 if (bar - 1) % 2 == 0 else 4
            for beat, name in HOOK_A if ((bar - 1) // 2) % 2 == 0 else HOOK_B:
                if offset <= beat < offset + 4:
                    mix.add("lead", start + (beat - offset) * BEAT, pluck(name), 0.8, pan=-0.12)
        if bar == 17:  # snare roll into the hero shot
            for i in range(16):
                mix.add("drums", start + i * BEAT / 4, snare(), 0.25 + 0.75 * i / 15)
            mix.add("fx", start, riser(2.0), 0.9)
        if bar in (7, 13):
            for i in range(4):
                mix.add("drums", start + 3 * BEAT + i * BEAT / 4, snare(), 0.5 + i * 0.12)

    for at in (2.0, 30.0, 36.0):
        mix.add("fx", at, crash(), 1.0)
        mix.add("fx", at, boom(), 0.55)
    for at in (16.0, 20.0, 24.0):
        mix.add("fx", at, crash(), 0.6)

    # End card: final chord, santoor ripple and the metro chime.
    mix.kick(38.0, 1.1)
    mix.add("fx", 38.0, boom(), 0.8)
    mix.add("fx", 38.0, crash(), 0.9)
    mix.add("pad", 38.0, pad(("D3", "A3", "D4", "F#4", "E5"), seconds - 38.0, 2000), 1.2)
    mix.add("bass", 38.0, bass("D2", 2.5), 1.0)
    for i, name in enumerate(("D5", "F#5", "A5", "D6", "F#6", "A6")):
        mix.add("lead", 38.25 + i * 0.09, pluck(name, 2.4), 0.6, pan=-0.35 + i * 0.14)
    mix.add("lead", 39.0, chime(), 1.0)
    return mix


def reverb(x, seconds=1.8, wet=0.22):
    t = t_axis(seconds)
    ir = np.stack([filt(noise(seconds), "lp", 6000), filt(noise(seconds), "lp", 6000)], axis=1) * np.exp(-t * 3.2)[:, None]
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    tail = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1)
    return x + tail * wet


def underground(x, start, end):
    """Muffles the music while the train is in the tunnel, opening up again before the stop."""
    a, b = int(start * SR), int(end * SR)
    muffled = np.stack([filt(x[a:b, c], "lp", 900) for c in range(2)], axis=1)
    k = np.clip(np.minimum((np.arange(b - a) / SR) / 0.15, (end - start - np.arange(b - a) / SR) / 1.2), 0, 1)[:, None]
    x[a:b] = x[a:b] * (1 - k * 0.85) + muffled * k * 0.85
    return x


def render(seconds=42.0):
    mix = compose(seconds)
    duck = mix.duck()
    music = (mix.bus["drums"] * 0.9 + mix.bus["bass"] * duck * 0.9 + reverb(mix.bus["pad"] * duck, wet=0.3) * 0.8
             + reverb(mix.bus["lead"], wet=0.35) * 0.72)
    music = underground(music, 24.0, 28.0)
    out = (music + reverb(mix.bus["fx"], wet=0.15) * 0.75)[: mix.n]
    fade = np.clip((seconds - t_axis(seconds)[: len(out)]) / 1.6, 0, 1)[:, None]
    out = np.tanh(out * 0.9) * fade
    return out / np.max(np.abs(out)) * 0.89


def write_wav(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    seconds = float(sys.argv[2]) if len(sys.argv) > 2 else 42.0
    music = render(seconds)
    write_wav(sys.argv[1], music)
    print(sys.argv[1], f"{len(music) / SR:.1f} s, peak {np.abs(music).max():.2f}")
