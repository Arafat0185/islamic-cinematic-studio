"""Sound for video 012 "Leave It To Time".
  0 .. 40.80 s  the Arabic voice is a TikTok sound the channel owner adds in TikTok: NOT in our file (the guide gives the
                timing and the ducking envelope only)
  41.30 s ..    Sheikh Yasser Al-Dossari, Surat Ash-Sharh 94:5-8, IN our file: everyayah.com Yasser_Ad-Dussary_128kbps
                094005..094008 (downloaded to out/peace/dl/, never committed), placed at timing.json "rec", joined with
                natural gaps (a soft room tail on each verse), -14 LUFS, the tail fading gently under the end card
  sound design (no music, nothing melodic), about -26 LUFS on its own, ducked under the voice and the recitation:
    the car's engine humming, tyres on the wet motorway, rain on the windscreen, the wipers, the indicator clicking,
    a distant train (the lay-by), wind; at the recitation the rain easing off and dawn birds
Writes public/audio/peace_mix.wav (upload: recitation + sound design) and public/audio/peace_preview_mix.wav (+ the
guide voice to clipEnd: checking only, never upload).   Run from engine/:  .venv-tts/Scripts/python tools/mix_peace.py
"""
import json, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from mix_d3 import SR, db, lp, hp, bp, noise, stereo, verb, ROOM, HALL  # noqa: E402
from mix_lastrequest import load, smooth_avg, tick  # noqa: E402
from mix_rest import birds, whoosh  # noqa: E402
from mix_hold import wind  # noqa: E402

ENG = HERE.parent
VDIR = ENG.parent / "videos" / "012-leave-it-to-time"
AUD = ENG / "public" / "audio"
GUIDE = AUD / "guide" / "peace_guide.mp4"
DL = ENG / "out" / "peace" / "dl"
OUT, OUT_PREVIEW = AUD / "peace_mix.wav", AUD / "peace_preview_mix.wav"
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8"))
story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
TOTAL = timing["length"]; N = int(round(TOTAL * SR)); E = story["events"]
SHOTS = [{**s, "to": story["shots"][i + 1]["at"] if i + 1 < len(story["shots"]) else TOTAL} for i, s in enumerate(story["shots"])]
S = {s["kind"]: s for s in SHOTS}
r = np.random.default_rng(12)
TARGET_SFX, TARGET_REC = -26.0, -14.0


def put(dst, x, at, g=0.0):
    i = int(at * SR)
    if i >= dst.shape[1] or at < 0: return
    m = min(x.shape[1], dst.shape[1] - i); dst[:, i:i + m] += x[:, :m] * db(g)

def mask(spans, xf=0.5):
    m = np.zeros(N)
    for a, b in spans: m[int(a * SR):int(b * SR)] = 1
    return smooth_avg(m, int(xf * SR))

def world(*ws, xf=0.4): return mask([(s["at"], s["to"]) for s in SHOTS if s["world"] in ws], xf)
def kinds(*ks, xf=0.4): return mask([(s["at"], s["to"]) for s in SHOTS if s["kind"] in ks], xf)
def curve(pts):
    t = np.arange(N) / SR; xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; return np.interp(t, xs, ys)
def tt(d): return np.arange(int(d * SR)) / SR

INSIDE = ("backSeat", "hands1", "hands2", "hands3", "handsGrip", "wipers", "mirror", "goldGlass", "breathe")

def engine_hum(n, speed):
    """the car's engine at a steady cruise: a low hum whose pitch follows the speed, a little road rumble"""
    t = np.arange(n) / SR; f = 38 + 1.3 * speed; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * 0.5 + np.sin(2 * ph) * 0.25 + np.sin(3 * ph + 0.5) * 0.1
    return stereo(lp(x * (0.8 + 0.2 * lp(noise(n), 3) / 3) + lp(noise(n), 160) * 0.6, 400) * 0.6)

def tyres(n, speed):
    """tyres on a wet road: a broad hiss that rises with the speed"""
    k = np.clip(speed / 25, 0, 1.2)
    return np.stack([bp(noise(n), 300, 5000) * k * 0.5 + hp(noise(n), 3000) * k * 0.25, bp(noise(n), 300, 5000) * k * 0.5 + hp(noise(n), 3000) * k * 0.25])

def windscreen_rain(n):
    """rain on the glass and the roof: dense soft taps"""
    d0 = np.zeros(n); idx = r.integers(0, n, int(n / SR * 1800)); d0[idx] = r.uniform(0.2, 1, idx.size)
    d1 = np.roll(d0, 913)
    return np.stack([bp(d0, 800, 6000) * 1.1 + bp(noise(n), 2000, 8000) * 0.12, bp(d1, 800, 6000) * 1.1 + bp(noise(n), 2000, 8000) * 0.12])

def wiper(d=1.3):
    """one wiper sweep (up and back): a rubbery swish with a soft thump at each end"""
    t = tt(d); u = t / d; sw = np.sin(np.pi * u * 2) ** 2
    x = bp(noise(t.size), 600, 3000) * sw * 0.35 + bp(noise(t.size), 2500, 6000) * sw * 0.08
    for t0 in (0.0, d / 2):
        i = int(t0 * SR); m = int(0.08 * SR); x[i:i + m] += lp(noise(m), 200)[:x.size - i] * np.exp(-np.arange(m) / SR / 0.02)[:x.size - i] * 0.8
    return stereo(x, -0.1)

def indicator_click(k=1.0):
    t = tt(0.05); return stereo((bp(noise(t.size), 1500, 5000) * np.exp(-t / 0.004) + lp(noise(t.size), 600) * np.exp(-t / 0.01) * 0.6) * k * 0.6, 0.25)

def train(d):
    """a train far off across the city: a long low rolling rumble and faint clacks, no horn"""
    t = tt(d); env = np.minimum(1, t / 2.0) * np.minimum(1, (d - t) / 2.0)
    roll = lp(noise(t.size), 110) * 1.2 + bp(noise(t.size), 200, 700) * 0.3
    cl = np.zeros(t.size)
    for k in np.arange(0.2, d - 0.2, 0.9):
        for dt in (0, 0.12):
            i = int((k + dt) * SR); m = int(0.04 * SR)
            if i + m < t.size: cl[i:i + m] += bp(noise(m), 300, 1800) * np.exp(-np.arange(m) / SR / 0.012)
    return verb(np.stack([(roll + cl * 0.3) * env, (roll * 0.9 + cl * 0.28) * env]), HALL)

def door_open():
    t = tt(0.5); return verb(stereo(bp(noise(t.size), 300, 2500) * np.exp(-t / 0.06) * 0.6 + lp(noise(t.size), 200) * np.exp(-t / 0.03) * 0.7, 0.3))

def step_wet(k=1.0):
    t = tt(0.22); return stereo((lp(noise(t.size), 300) * np.exp(-t / 0.03) * 0.8 + bp(noise(t.size), 1500, 6000) * np.exp(-t / 0.05) * 0.35) * k, r.uniform(-0.2, 0.2))

def recitation():
    """the four verses at their places, a soft room tail each, -14 LUFS, the last tail fading under the end card"""
    meter = pyln.Meter(SR); out = np.zeros((2, N))
    for seg in timing["rec"]:
        x = load(DL / f"{seg['file']}.mp3")
        fade = int(0.01 * SR); x[:, :fade] *= np.linspace(0, 1, fade); x[:, -fade:] *= np.linspace(1, 0, fade)
        tail = np.concatenate([x, np.zeros((2, int(1.6 * SR)))], axis=1)
        y = verb(tail, ROOM)
        put(out, y, seg["at"])
    end = timing["recEnd"]; t = np.arange(N) / SR
    out *= np.clip(1 - (t - (end + 0.2)) / 2.4, 0, 1) ** 1.5                     # the tail fades gently under the card
    seg = out[:, int(timing["rec"][0]["at"] * SR):int((end + 0.3) * SR)]
    return out * db(TARGET_REC - meter.integrated_loudness(seg.T))


def main():
    t = np.arange(N) / SR; meter = pyln.Meter(SR)
    road, layby, cafe, desk, tree, masjid = (world(w) for w in ("road", "layby", "cafe", "desk", "tree", "masjid"))
    inside = kinds(*INSIDE, xf=0.3)
    speed = np.interp(t, [0, E["slow"][0], E["slow"][1], E["slow"][1] + 3, TOTAL], [25, 25, 9, 16, 16])
    rainK = curve(E["rain"])
    # ---------------- beds ----------------
    bed = engine_hum(N, speed) * road * (0.5 + 0.5 * inside)
    bed += tyres(N, speed) * road * (0.55 - 0.25 * inside) * (0.4 + 0.6 * rainK)
    bed += windscreen_rain(N) * road * rainK * (0.35 + 0.65 * inside)
    bed += windscreen_rain(N) * (layby * 0.8 + cafe * 0.25 + desk * 0.35)
    bed += wind(N, 0.9, 600) * (layby * 0.8 + tree * 0.9 + road * 0.25 * (1 - inside) + masjid * 0.45)
    bed += stereo(lp(noise(N), 160) * 0.2 + bp(noise(N), 300, 1200) * 0.02) * (cafe + desk) * 0.8   # room tone indoors
    # ---------------- the story ----------------
    fx = np.zeros((2, N))
    w0, w1 = E["wipe"]; x = w0
    while x < w1: put(fx, wiper(1.3), x, -6); x += 1.3
    a, b = E["indicator"]; x = a
    while x < b: put(fx, indicator_click(), x, -8); put(fx, indicator_click(0.6), x + 0.35, -10); x += 0.7
    put(fx, train(6.5), S["bonnet"]["at"] - 1.0, -12)
    for k in range(6): put(fx, whoosh(1.2, 0.5, 200, 2500), 1.0 + 6.5 * k + r.uniform(0, 1.5), -26)   # cars passing, far
    put(fx, birds(TOTAL - S["dawnDrone"]["at"] - 0.5), S["dawnDrone"]["at"] + 0.5, -8)
    put(fx, door_open(), E["doorOpen"][0], -10)
    x = S["feetWalk"]["at"] - 0.6
    while x < S["doorway"]["at"]: put(fx, step_wet(), x, -12); x += 0.5
    # the café and the desk: a soft cup on a saucer, a watch ticking when it is mended
    m0 = S["watchTick"]; x = m0["at"]
    while x < m0["to"]: put(fx, tick(0.8), x, -12); x += 1.0
    for at, kind in E["transitions"]:
        if kind == "streak": put(fx, whoosh(0.9, 0.6, 300, 4000), at - 0.45, -18)
        if kind == "match": put(fx, whoosh(0.35, 0.4, 400, 3000), at - 0.18, -28)
    sfx = bed + fx
    # ---------------- levels ----------------
    # ducked ~4 dB under the voice (the guide's envelope, timing only) and ~5 dB under the recitation
    g = load(GUIDE); g = g[:, :min(g.shape[1], int(timing["clipEnd"] * SR))]
    ge = np.zeros(N); e = smooth_avg(np.abs(g.mean(axis=0)), int(0.12 * SR)); ge[:e.size] = e
    voice = smooth_avg(np.clip(ge / (np.percentile(e, 90) + 1e-9), 0, 1), int(0.25 * SR))
    rec = recitation()
    re = smooth_avg(np.abs(rec.mean(axis=0)), int(0.3 * SR)); recm = smooth_avg(np.clip(re / (np.percentile(re[re > 0], 90) + 1e-9), 0, 1), int(0.3 * SR))
    sfx *= (1 - (1 - db(-4.0)) * voice) * (1 - (1 - db(-5.0)) * recm)
    sfx *= np.clip(t / 0.4, 0, 1) * np.clip((TOTAL - 0.02 - t) / 2.0, 0, 1) ** 0.7
    gain = 0.0
    for _ in range(10):
        y = sfx * db(gain); L = meter.integrated_loudness(y.T)
        if abs(L - TARGET_SFX) < 0.05: break
        gain += TARGET_SFX - L
    sfx = sfx * db(gain)
    print(f"sound design alone: {meter.integrated_loudness(sfx.T):.1f} LUFS")
    y = sfx + rec; pk = np.abs(y).max()
    if pk > db(-1.5): y *= db(-1.5) / pk          # (no limiter: the JUCE limiter adds make-up gain)
    i0, i1 = int(timing["rec"][0]["at"] * SR), int(timing["recEnd"] * SR)
    sf.write(OUT, y.T, SR, subtype="PCM_24")
    print(f"{OUT.name}: {N / SR:.2f} s; {meter.integrated_loudness(y.T):.1f} LUFS overall; recitation part {meter.integrated_loudness(y[:, i0:i1].T):.1f} LUFS; peak {20 * np.log10(np.abs(y).max()):.1f} dBFS")
    g2 = np.zeros((2, N)); m = g.shape[1]; g2[:, :m] = g; g2 *= np.clip((timing["clipEnd"] - t) / 0.08, 0, 1)
    pv = y + g2 * db(-14.0 - meter.integrated_loudness(g2[:, :m].T)); pv *= min(1.0, db(-1.0) / np.abs(pv).max())
    sf.write(OUT_PREVIEW, pv.T, SR, subtype="PCM_24")
    print(f"{OUT_PREVIEW.name}: + the guide voice to {timing['clipEnd']} s (NOT for upload)")


if __name__ == "__main__":
    main()
