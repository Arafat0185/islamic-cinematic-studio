"""Sound for video 011 "Close Friends": soft, calming sound design ONLY (no music, nothing melodic; the recitation of
Az-Zukhruf 43:67-71 is a TikTok sound the channel owner adds in TikTok and is NEVER in our file).
  beds        evening wind everywhere (softer indoors); distant traffic on the blue-hour road; a streetlight's faint
              electric buzz near the lamp (crackling as it flickers out); trees rustling (field, sunrise, snow); a quiet
              room tone in the masjid and the tea room
  story       birds at dusk over the rooftops and at the sunrise; footsteps on the wet road; a distant train passing
              (the snow); tea poured into a cup and a soft clink; snow crunching under two pairs of feet (the last road)
  swells      a gentle, deep, airy swell on both "Enter Paradise" (no pitch)
  levels      about -26 LUFS overall, ducked ~4 dB under the recitation (the guide's own envelope, timing only)
Writes public/audio/friends_mix.wav (upload) and public/audio/friends_preview_mix.wav (+ the guide recitation, cut at
clipEnd: checking only, never upload).
Run from engine/:  .venv-tts/Scripts/python tools/mix_friends.py
"""
import json, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from mix_d3 import SR, db, lp, hp, bp, noise, stereo, verb, ROOM, HALL  # noqa: E402
from mix_lastrequest import load, smooth_avg, splash_step, rumble  # noqa: E402
from mix_rest import leaves, birds, whoosh  # noqa: E402
from mix_hold import wind, engine_pass, limit  # noqa: E402
from mix_lesson import swell  # noqa: E402

VDIR = HERE.parent.parent / "videos" / "011-close-friends"
AUD = HERE.parent / "public" / "audio"
GUIDE = AUD / "guide" / "friends_guide.mp4"
OUT, OUT_PREVIEW = AUD / "friends_mix.wav", AUD / "friends_preview_mix.wav"
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8"))
story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
TOTAL = timing["length"]; N = int(round(TOTAL * SR)); E = story["events"]
SHOTS = [{**s, "to": story["shots"][i + 1]["at"] if i + 1 < len(story["shots"]) else TOTAL} for i, s in enumerate(story["shots"])]
S = {s["kind"]: s for s in SHOTS}
r = np.random.default_rng(11)
TARGET = -26.0


def put(dst, x, at, g=0.0):
    i = int(at * SR)
    if i >= dst.shape[1] or at < 0: return
    m = min(x.shape[1], dst.shape[1] - i); dst[:, i:i + m] += x[:, :m] * db(g)

def mask(spans, xf=0.5):
    m = np.zeros(N)
    for a, b in spans: m[int(a * SR):int(b * SR)] = 1
    return smooth_avg(m, int(xf * SR))

def kinds(*ks, xf=0.5): return mask([(s["at"], s["to"]) for s in SHOTS if s["kind"] in ks], xf)
def world(*ws, xf=0.5): return mask([(s["at"], s["to"]) for s in SHOTS if s["world"] in ws], xf)
def tt(d): return np.arange(int(d * SR)) / SR

def traffic(n):
    """far-off traffic: a low, slowly breathing rush (no engines up close)"""
    t = np.arange(n) / SR; sw = 0.6 + 0.4 * np.sin(2 * np.pi * t / 11.0) ** 2
    return np.stack([lp(noise(n), 260) * sw + bp(noise(n), 400, 1400) * 0.08, lp(noise(n), 260) * np.roll(sw, SR) + bp(noise(n), 400, 1400) * 0.08]) * 0.6

def lamp_buzz(n):
    """a streetlight's faint electric buzz: noise pulsed at the mains rate, high-passed (barely there)"""
    t = np.arange(n) / SR; x = bp(noise(n), 1500, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 100 * t))) * 0.05
    return stereo(x, 0.35)

def crackle(d=0.12):
    t = tt(d); return stereo(bp(noise(t.size), 1200, 8000) * np.exp(-t / 0.02) * 0.5, 0.35)

def room_tone(n):
    return stereo(lp(noise(n), 180) * 0.25 + bp(noise(n), 300, 1200) * 0.02)

def train(d):
    """a train passing at a distance: a low rolling rumble, wheel clacks in pairs, a soft rush of air"""
    t = tt(d); env = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.2)
    roll = lp(noise(t.size), 120) * 1.2 + bp(noise(t.size), 200, 900) * 0.35
    cl = np.zeros(t.size); gap = 0.42
    for k in np.arange(0.1, d - 0.1, gap * 2):
        for dt in (0, 0.11):
            i = int((k + dt + r.uniform(-0.01, 0.01)) * SR); m = int(0.05 * SR)
            if i + m < t.size: cl[i:i + m] += bp(noise(m), 300, 2500) * np.exp(-np.arange(m) / SR / 0.012)
    air = bp(noise(t.size), 800, 5000) * 0.12
    return verb(np.stack([(roll + cl * 0.5 + air) * env, (roll * 0.9 + cl * 0.45 + air) * env]), HALL)

def pour(d):
    """tea poured into a small glass: a liquid stream (band noise with fast bubbling), rising as the glass fills"""
    t = tt(d); u = t / d; bub = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * (28 + 20 * u) * t)) * lp(noise(t.size), 40) / 3
    lo, x = 900 + 900 * u, np.zeros(t.size); seg = int(0.05 * SR)
    for i in range(0, t.size, seg):
        w = min(seg, t.size - i); x[i:i + w] = bp(noise(w + 1500), lo[i], lo[i] * 3.2)[750:750 + w]
    return verb(stereo(x * bub * np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.15) * 0.7, 0.1), ROOM)

def clink():
    t = tt(0.5); return verb(stereo((bp(noise(t.size), 3000, 9000) * np.exp(-t / 0.02) * 0.4 + bp(noise(t.size), 1800, 3200) * np.exp(-t / 0.12) * 0.12), 0.2), ROOM)

def crunch(k=1.0):
    """a foot pressing into fresh snow: a short, dense crackle of tiny grains"""
    m = int(0.22 * SR); t = np.arange(m) / SR; g = np.zeros(m); idx = r.integers(0, m, 120); g[idx] = r.uniform(0.2, 1.0, idx.size)
    return stereo((bp(g, 1500, 7000) * 1.6 + bp(noise(m), 300, 2000) * 0.25) * np.sin(np.pi * t / t[-1]) ** 0.6 * k, r.uniform(-0.2, 0.2))

def air_rise(d):
    """the swell's airy top: soft filtered air opening upward, no pitch"""
    t = tt(d); u = t / d; out = np.zeros(t.size); seg = int(0.03 * SR)
    for i in range(0, t.size, seg):
        c = 300 + 2600 * u[i] ** 1.4; w = min(seg, t.size - i); out[i:i + w] = bp(noise(w + 2000), c * 0.5, c * 1.5)[1000:1000 + w]
    return stereo(out * np.sin(np.pi * t / d) ** 1.5 * 0.5)


def main():
    t = np.arange(N) / SR; meter = pyln.Meter(SR)
    road, field, masjid, sunrise, snow, night, room = (world(w) for w in ("road", "field", "masjid", "sunrise", "snow", "night", "room"))
    indoor = np.clip(masjid + room, 0, 1)
    nearLamp = kinds("groupOrbit", "lampLow", "turnBacks", "walkOff", xf=0.3) * np.clip((E["lampFlicker"][1] - t) / 0.2, 0, 1)
    # ---------------- beds ----------------
    bed = wind(N, 1.0, 500) * (0.55 * (1 - indoor) + 0.12 * indoor + 0.2 * (snow + night))
    bed += traffic(N) * road * 0.55
    bed += lamp_buzz(N) * nearLamp
    bed += leaves(N) * (field * 0.6 + sunrise * 0.9 + snow * 0.5 + road * 0.25)
    bed += room_tone(N) * indoor * 0.7
    # ---------------- the story ----------------
    fx = np.zeros((2, N))
    put(fx, birds(S["groupOrbit"]["to"] - 0.2), 0.2, -6)
    put(fx, birds(S["sunWalk"]["to"] - S["doorOut"]["at"]), S["doorOut"]["at"], -4)
    put(fx, engine_pass(4.0), 1.0, -16); put(fx, engine_pass(4.5), 16.0, -18)
    a, b = E["lampFlicker"]
    for k in np.arange(a, b, 0.105): put(fx, crackle(), k + r.uniform(0, 0.03), -14)
    # footsteps on the wet road: the group walking off, the friend coming back, the two walking together
    for i in range(5):
        x = E["turn"][0] + 0.2 * i + 0.65
        while x < S["walkOff"]["to"]: put(fx, splash_step(0.7, 1.0), x + r.uniform(-0.03, 0.03), -16 - 2 * i); x += 0.52
    x = S["handShoulder"]["at"] + 0.1
    while x < E["hand"][0] - 0.2: put(fx, splash_step(0.8, 1.0), x, -12); x += 0.5
    x = S["roadWalk"]["at"]
    while x < S["roadWalk"]["to"]: put(fx, splash_step(0.6, 1.0), x, -17); put(fx, splash_step(0.6, 1.0), x + 0.27, -18); x += 0.55
    # footsteps leaving the masjid onto the path (soft, dry)
    x = S["doorOut"]["at"] + 0.3
    while x < S["doorOut"]["to"]: put(fx, splash_step(0.5, 0.2), x, -20); x += 0.55
    # the train
    put(fx, train(S["trainDolly"]["to"] - S["trainDolly"]["at"] + 1.5), S["trainDolly"]["at"] - 0.8, -6)
    put(fx, rumble(3.0, 0.4), S["snowForest"]["at"] + 0.5, -20)
    # the tea
    p0, p1 = E["pour"]; put(fx, pour(p1 - p0), p0, -8); put(fx, clink(), p1 + 0.4, -14); put(fx, clink(), S["teaGather"]["at"] + 1.2, -18)
    # snow crunching (two pairs of feet)
    x = S["pullBack"]["at"] + 0.1
    while x < timing["cardFrom"] + 0.6:
        put(fx, crunch(1.0), x, -10 - 3 * (x - S["pullBack"]["at"]) / 4); put(fx, crunch(0.9), x + 0.29, -11 - 3 * (x - S["pullBack"]["at"]) / 4); x += 0.62
    # the swells on "Enter Paradise"
    for at in E["swell"]: put(fx, swell(4.5, 0.8), at - 1.4, -4); put(fx, air_rise(4.0), at - 1.2, -12)
    for at, kind in E["transitions"]:
        if kind == "match": put(fx, whoosh(0.5, 0.5, 300, 3000), at - 0.25, -24)
        if kind in ("sky", "leak"): put(fx, air_rise(1.6), at - 0.8, -18)
    sfx = bed + fx
    # ---------------- levels: ducked under the recitation, then -26 LUFS overall ----------------
    g = load(GUIDE); g = g[:, :min(g.shape[1], int(timing["clipEnd"] * SR))]
    ge = np.zeros(N); e = smooth_avg(np.abs(g.mean(axis=0)), int(0.12 * SR)); ge[:e.size] = e
    voice = smooth_avg(np.clip(ge / (np.percentile(e, 90) + 1e-9), 0, 1), int(0.25 * SR))
    sfx *= 1 - (1 - db(-4.0)) * voice
    sfx *= np.clip(t / 0.4, 0, 1) * np.clip((TOTAL - 0.02 - t) / 1.8, 0, 1) ** 0.7 * 0.9 + 0.1 * np.clip((TOTAL - 0.02 - t) / 0.25, 0, 1)
    gain = 0.0
    for _ in range(10):
        y = limit(sfx * db(gain), -1.5); L = meter.integrated_loudness(y.T)
        if abs(L - TARGET) < 0.05: break
        gain += TARGET - L
    y = np.clip(y, -db(-1.2), db(-1.2))
    sf.write(OUT, y.T, SR, subtype="PCM_24")
    print(f"{OUT.name}: {N / SR:.2f} s; {meter.integrated_loudness(y.T):.1f} LUFS overall; peak {20 * np.log10(np.abs(y).max()):.1f} dBFS")
    g2 = np.zeros((2, N)); m = g.shape[1]; g2[:, :m] = g; g2 *= np.clip((timing["clipEnd"] - t) / 0.12, 0, 1)
    pv = y + g2 * db(-14.0 - meter.integrated_loudness(g2[:, :m].T)); pv *= min(1.0, db(-1.0) / np.abs(pv).max())
    sf.write(OUT_PREVIEW, pv.T, SR, subtype="PCM_24")
    print(f"{OUT_PREVIEW.name}: + the guide to {timing['clipEnd']} s (NOT for upload)")


if __name__ == "__main__":
    main()
