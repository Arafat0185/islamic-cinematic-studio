"""Sound for video 009 "The Poor One": cinematic sound design ONLY (no music, nothing melodic; the sung poem is a TikTok
sound the channel owner adds in TikTok and is NEVER in our file).
  beds        night wind everywhere; desert wind and blowing sand on the dunes; rain on stone (the rainy street, the
              alley) and on cracked earth; the hospital's quiet room tone with the monitor; the crowd's murmur (no words);
              his room at 3 am (a low hum)
  story       distant thunder; footsteps; the boulder scraping and his foot slipping on grit; a heavy door groaning open;
              the umbrella snapping in the wind and flapping away; the hiss of sprouts bursting up; a soft air whoosh on
              every whip-pan; a deep sub swell on the big moments
  sujud       the storm gone: silence but for a soft wind, held through the stars and the end card
  levels      about -26 LUFS overall, ducked ~5 dB under the voice (the guide's own envelope, timing only)
Writes public/audio/faqir_mix.wav (upload) and public/audio/faqir_preview_mix.wav (+ the guide, cut at clipEnd:
checking only, never upload).
Run from engine/:  .venv-tts/Scripts/python tools/mix_faqir.py
"""
import json, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from mix_d3 import SR, db, lp, hp, bp, noise, stereo, verb, ROOM, HALL  # noqa: E402
from mix_lastrequest import load, smooth_avg, rain, wind, thunder, rumble, creak, beep  # noqa: E402
from mix_rest import step_stone, step_sand, whoosh, desert_wind, grind, sand_crumble, sand_pour  # noqa: E402
from mix_prison import murmur, swell, limit  # noqa: E402

VDIR = HERE.parent.parent / "videos" / "009-the-poor-one"
AUD = HERE.parent / "public" / "audio"
GUIDE = AUD / "guide" / "faqir_guide.mp4"
OUT, OUT_PREVIEW = AUD / "faqir_mix.wav", AUD / "faqir_preview_mix.wav"
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8"))
story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
TOTAL = timing["length"]; N = int(round(TOTAL * SR)); E = story["events"]
SHOTS = [{**s, "to": story["shots"][i + 1]["at"] if i + 1 < len(story["shots"]) else TOTAL} for i, s in enumerate(story["shots"])]
S = {s["kind"]: s for s in SHOTS}
r = np.random.default_rng(9)
TARGET = -26.0


def put(dst, x, at, g=0.0):
    i = int(at * SR)
    if i >= dst.shape[1] or at < 0: return
    m = min(x.shape[1], dst.shape[1] - i); dst[:, i:i + m] += x[:, :m] * db(g)

def mask(spans, xf=0.3):
    m = np.zeros(N)
    for a, b in spans: m[int(a * SR):int(b * SR)] = 1
    return smooth_avg(m, int(xf * SR))

def kinds(*ks, xf=0.3): return mask([(s["at"], s["to"]) for s in SHOTS if s["kind"] in ks], xf)
def world(*ws, xf=0.3): return mask([(s["at"], s["to"]) for s in SHOTS if s["world"] in ws], xf)
def tt(d): return np.arange(int(d * SR)) / SR

def groan(d=1.6):
    """a heavy door groaning open: a low rasp whose pulse rate slides down as the hinge drags, plus the wood's body"""
    t = tt(d); rate = 30 - 16 * t / d; ph = np.cumsum(rate) / SR
    band = bp(noise(t.size), 140, 520) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * ph))) * np.sin(np.pi * t / d) ** 0.7
    return verb(stereo(band * 0.9 + lp(noise(t.size), 90) * np.sin(np.pi * t / d) * 0.6), HALL)

def snap():
    """the umbrella's ribs snapping inside out: a sharp crack and a cloth flap"""
    t = tt(0.9); crack0 = bp(noise(t.size), 1200, 7000) * np.exp(-t / 0.012) * 2.0 + bp(noise(t.size), 300, 1500) * np.exp(-t / 0.05)
    flap = bp(noise(t.size), 400, 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) * np.exp(-t / 0.35) * 0.7
    return stereo(crack0 + flap, 0.2)

def flutter(d=1.8):
    t = tt(d); return stereo(bp(noise(t.size), 300, 2500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (12 - 5 * t / d) * t))) * (1 - t / d) * 0.45, 0.5)

def hiss(d):
    """sprouts bursting up: a rising, airy hiss with tiny ticks (no pitch)"""
    t = tt(d); u = t / d; x = hp(noise(t.size), 3500) * (0.2 + 0.8 * u) * np.minimum(1, (d - t) / 0.4) * 0.5
    tk = np.zeros(t.size); idx = r.integers(0, t.size, int(d * 40)); tk[idx] = r.uniform(0.2, 0.8, idx.size)
    return stereo(x + bp(tk, 2000, 8000) * 0.8)

def hum(n):
    return stereo(lp(noise(n), 160) * 0.5 + bp(noise(n), 2000, 6000) * 0.03)


def main():
    t = np.arange(N) / SR; meter = pyln.Meter(SR)
    dunes, earth, room, hosp = world("dunes"), world("earth"), world("room"), world("hospital")
    storm = kinds("stormWall") * 0.5 + kinds("armRaise") * 0.85 + kinds("umbrellaGone") * 1.0 + kinds("stormPass", xf=1.2) * 0.35
    quiet = mask([(E["sujudDown"], TOTAL)], 1.5)                                      # the sujud: silence but for soft wind
    # ---------------- beds ----------------
    bed = wind(N) * (0.55 + 0.25 * (1 - quiet)) + desert_wind(N) * (dunes * (0.4 + 1.3 * storm) * (1 - 0.6 * quiet))
    bed += rain(N) * (kinds("mRain") * 1.0 + kinds("earthRain") * 0.9 + kinds("sprouts") * 0.6 + kinds("lightBreak") * 0.3 + kinds("doorOpen") * 0.35)
    sp = np.zeros((2, N)); s0 = sand_pour(TOTAL); sp[:, :min(N, s0.shape[1])] = s0[:, :N]; bed += sp * storm * 0.9
    bed += murmur(N) * kinds("mCrowd", xf=0.15) * 1.1 + hum(N) * room * 0.6 + hum(N) * hosp * 0.5
    # ---------------- the story ----------------
    fx = np.zeros((2, N))
    for k0 in range(3): put(fx, beep(1000, 0.12), S["mHospital"]["at"] + 0.2 + 0.9 * k0, -16)
    for at in E["thunder"]: put(fx, thunder(), at, -6)
    put(fx, thunder(True), S["umbrellaGone"]["at"] + 0.2, -8)
    x = S["shadow"]["at"] + 0.2
    while x < S["shadow"]["to"] - 0.2: put(fx, step_stone(0.5), x, -14); x += 0.65
    put(fx, groan(1.5), E["doorOpen"][0], -6)
    for i in range(3): put(fx, grind(0.9), S["boulderPush"]["at"] + 0.2 + 0.75 * i, -6 - 2 * i)
    put(fx, grind(0.6), S["boulderSlip"]["at"] + 0.1, -8); put(fx, sand_crumble(1.0), E["slip"], -4); put(fx, step_sand(1.2), E["slip"] + 0.05, -6)
    put(fx, hiss(S["sprouts"]["to"] - S["sprouts"]["at"]), S["sprouts"]["at"], -8)
    put(fx, snap(), E["release"], -6); put(fx, flutter(1.8), E["release"] + 0.1, -10)
    put(fx, sand_crumble(1.2), E["matDown"][0], -16)
    for at in E["swell"]: put(fx, swell(4.0, 1.0), at - 1.2, -2); put(fx, rumble(3.0, 0.5), at - 0.6, -12)
    for at, kind in E["transitions"]:
        if kind == "whip": put(fx, whoosh(0.5, 1.0, 400, 5000), at - 0.3, -13)
        if kind == "match": put(fx, whoosh(0.3, 0.6, 800, 6000), at - 0.15, -18)
    sfx = bed + fx
    # ---------------- levels: ducked under the voice, then -26 LUFS overall ----------------
    g = load(GUIDE); g = g[:, :min(g.shape[1], int(timing["clipEnd"] * SR))]
    ge = np.zeros(N); e = smooth_avg(np.abs(g.mean(axis=0)), int(0.12 * SR)); ge[:e.size] = e
    voice = smooth_avg(np.clip(ge / (np.percentile(e, 90) + 1e-9), 0, 1), int(0.25 * SR))
    sfx *= 1 - (1 - db(-5.0)) * voice
    sfx *= np.clip((TOTAL - 0.05 - t) / 2.0, 0, 1) * 0.9 + 0.1 * np.clip((TOTAL - 0.05 - t) / 0.3, 0, 1)
    gain = 0.0
    for _ in range(8):
        y = limit(sfx * db(gain), -1.5); L = meter.integrated_loudness(y.T)
        if abs(L - TARGET) < 0.05: break
        gain += TARGET - L
    sf.write(OUT, y.T, SR, subtype="PCM_24")
    print(f"{OUT.name}: {N / SR:.2f} s; {L:.1f} LUFS overall; peak {20 * np.log10(np.abs(y).max()):.1f} dBFS")
    g2 = np.zeros((2, N)); m = g.shape[1]; g2[:, :m] = g; g2 *= np.clip((timing["clipEnd"] - t) / 0.12, 0, 1)
    pv = y + g2 * db(-14.0 - meter.integrated_loudness(g2[:, :m].T)); pv *= min(1.0, db(-1.0) / np.abs(pv).max())
    sf.write(OUT_PREVIEW, pv.T, SR, subtype="PCM_24")
    print(f"{OUT_PREVIEW.name}: + the guide to {timing['clipEnd']} s (NOT for upload)")


if __name__ == "__main__":
    main()
