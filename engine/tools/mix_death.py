"""Sound for video 010 "Live As You Wish": HEAVY cinematic sound design ONLY (no music, nothing melodic; the shouting and
the recitation are a TikTok sound the channel owner adds in TikTok and are NEVER in our file).
  part 1 (0 .. 40.3 s)   wind howling across the graveyard, crows, a deep heartbeat; shovels biting the soil and soil
                         thudding onto the shroud; massive sub-bass impacts + bass drops on every shouted line (hardest on
                         ميت / قبرك / النار), camera-shake rumbles, whooshes on the whips and the 360, the riches clattering
                         away, the drop into the grave, a fire roar on "pit of the Fire"
  40.3 s                 everything cut: a sudden ear-ringing silence (a high ring fading over a near-silent room)
  part 2 (41 .. 65 s)    almost nothing: soft rain, a distant wind, one slow heartbeat, then calm
  levels                 about -22 LUFS overall, ducked ~5 dB under the voice (the guide's own envelope, timing only),
                         peaks under -1 dBFS
Writes public/audio/death_mix.wav (upload) and public/audio/death_preview_mix.wav (+ the guide, cut at clipEnd:
checking only, never upload).
Run from engine/:  .venv-tts/Scripts/python tools/mix_death.py
"""
import json, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from mix_d3 import SR, db, lp, hp, bp, noise, stereo, verb, ROOM, HALL, sub_drop  # noqa: E402
from mix_lastrequest import load, smooth_avg, rain, wind, howl, rumble, heartbeat, creak, soil  # noqa: E402
from mix_rest import whoosh, sand_pour  # noqa: E402
from mix_prison import limit  # noqa: E402

VDIR = HERE.parent.parent / "videos" / "010-live-as-you-wish"
AUD = HERE.parent / "public" / "audio"
GUIDE = AUD / "guide" / "death_guide.mp4"
OUT, OUT_PREVIEW = AUD / "death_mix.wav", AUD / "death_preview_mix.wav"
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8"))
story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
TOTAL = timing["length"]; N = int(round(TOTAL * SR)); E = story["events"]
SHOTS = [{**s, "to": story["shots"][i + 1]["at"] if i + 1 < len(story["shots"]) else TOTAL} for i, s in enumerate(story["shots"])]
S = {s["kind"]: s for s in SHOTS}
r = np.random.default_rng(10)
TARGET = -22.0
SIL = E["silence"]


def put(dst, x, at, g=0.0):
    i = int(at * SR)
    if i >= dst.shape[1] or at < 0: return
    m = min(x.shape[1], dst.shape[1] - i); dst[:, i:i + m] += x[:, :m] * db(g)

def mask(spans, xf=0.3):
    m = np.zeros(N)
    for a, b in spans: m[int(a * SR):int(b * SR)] = 1
    return smooth_avg(m, int(xf * SR)) if xf > 0 else m

def kinds(*ks, xf=0.3): return mask([(s["at"], s["to"]) for s in SHOTS if s["kind"] in ks], xf)
def tt(d): return np.arange(int(d * SR)) / SR

def impact(w):
    """a massive hit: a sub-bass boom (a sine sliding down), a punchy low thump, a crack of noise on top; w 1..3"""
    t = tt(2.2); f = 34 + 70 * np.exp(-t / 0.09); boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.35 + 0.15 * w)) * np.minimum(1, t / 0.002)
    thump = lp(noise(t.size), 160) * np.exp(-t / 0.08) * 1.6
    crack0 = bp(noise(t.size), 1500, 9000) * np.exp(-t / 0.018) * (0.35 + 0.25 * w)
    x = stereo(boom * 1.6 + thump + crack0)
    x = x * 0.75 + verb(x, HALL) * 0.35
    if w >= 2: x[:, :] += np.pad(sub_drop(), ((0, 0), (0, max(0, x.shape[1] - sub_drop().shape[1]))))[:, :x.shape[1]] * (0.6 + 0.3 * w)
    return x * (0.55 + 0.2 * w)

def caw(n=3):
    """a crow: rough, nasal bursts (buzzy noise in a band, no melody), with distance"""
    out = np.zeros((2, int(SR * (0.45 * n + 0.8))))
    for k in range(n):
        t = tt(0.22); buzz = np.sign(np.sin(2 * np.pi * (520 - 120 * t / 0.22) * t)) * noise(t.size) * 0.5 + noise(t.size) * 0.4
        c = bp(buzz, 900, 2600) * np.sin(np.pi * t / 0.22) ** 0.6
        put(out, stereo(c, 0.4), 0.42 * k + r.uniform(0, 0.05))
    return verb(out * 0.6, HALL)

def scrape(d=0.45):
    """a shovel biting soil: a gritty scrape"""
    t = tt(d); return stereo((bp(noise(t.size), 1200, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 23 * t))) * np.sin(np.pi * t / d) ** 0.5 + lp(noise(t.size), 300) * np.exp(-t / 0.05)) * 0.7, -0.2)

def roar(d):
    """the fire: a deep, rolling roar with crackle (no pitch)"""
    t = tt(d); body = lp(noise(t.size), 420) * (0.75 + 0.25 * np.sin(2 * np.pi * 1.7 * t) * np.sin(2 * np.pi * 0.6 * t)) * 1.6
    hiss = bp(noise(t.size), 1500, 6000) * 0.25
    cr = np.zeros(t.size); idx = r.integers(0, t.size, int(d * 70)); cr[idx] = r.uniform(0.3, 1.0, idx.size); cr = bp(cr, 1500, 9000) * 2.2
    return stereo((body + hiss + cr) * np.minimum(1, t / 0.35))

def clatter(d):
    """watches, keys, coins sliding and dropping away: many small clicks and knocks"""
    t = tt(d); x = np.zeros(t.size); idx = r.integers(0, t.size, int(d * 45)); x[idx] = r.uniform(0.2, 1.0, idx.size)
    return verb(stereo(bp(x, 1800, 9000) * 1.6 + lp(x, 500) * 0.8), ROOM)

def ring(d):
    """the ear-ringing silence: a thin high ring fading out, over almost nothing"""
    t = tt(d); e = np.exp(-t / (d / 3)) * np.minimum(1, t / 0.05)
    return stereo((np.sin(2 * np.pi * 3900 * t) * 0.6 + np.sin(2 * np.pi * 5600 * t + 1) * 0.25) * e * 0.12 + lp(noise(t.size), 200) * 0.01)

def fall_air(d):
    t = tt(d); return stereo(bp(noise(t.size), 200, 2500) * (t / d) ** 1.5 * 0.9 + lp(noise(t.size), 120) * (t / d) * 0.8)


def main():
    t = np.arange(N) / SR; meter = pyln.Meter(SR)
    p1 = mask([(0, SIL)], 0.0) * np.clip((SIL - t) / 0.03, 0, 1)                  # part 1 (cut hard at the silence)
    p2 = mask([(41.0, TOTAL)], 1.2)
    grave = mask([(s["at"], s["to"]) for s in SHOTS if s["world"] == "grave"], 0.12)
    inside = kinds("graveDrop", "gardenOpen", "gardenBloom", "coldPit", "crackGlow", xf=0.1)
    # ---------------- beds ----------------
    hw = np.zeros((2, N))
    for a in np.arange(0, SIL, 4.0): put(hw, howl(5.0), a, -2)
    bed = (wind(N) * 0.9 + hw) * (grave * (1 - 0.7 * inside) + 0.35) * p1
    bed += wind(N) * 0.22 * p2 + rain(N) * (0.18 * p2 + 0.35 * kinds("lampRain", xf=0.8))
    bed += stereo(lp(noise(N), 140)) * 0.12 * kinds("masjidWalk", "masjidSujud", xf=0.8)
    hb = np.zeros((2, N))                                                            # part 1: a deep heartbeat, quickening
    x = 0.4
    while x < SIL - 0.3: put(hb, heartbeat(1.3), x, -4); x += 0.92 - 0.3 * x / SIL
    for at in E["heartSlow"]: put(hb, heartbeat(1.0), at, -8)                      # part 2: one slow heartbeat
    bed += hb
    # ---------------- the story ----------------
    fx = np.zeros((2, N))
    for at in E["crows"]: put(fx, caw(3), at, -10)
    for at, w in E["impacts"]:
        put(fx, impact(w), at - 0.01, -1 if w == 3 else -3)
        put(fx, rumble(1.2, 0.5 + 0.25 * w), at, -10)
        if w == 3: put(fx, whoosh(0.45, 1.0, 300, 6000, rev=True), at - 0.45, -10)
    for at, kind in story["events"]["transitions"]:
        if kind == "whip": put(fx, whoosh(0.5, 1.0, 300, 6000), at - 0.3, -8)
    put(fx, whoosh(1.5, 1.0, 200, 4000), S["whirl"]["at"], -8)
    put(fx, whoosh(1.2, 1.0, 150, 3000), S["skyCrash"]["at"] + 1.4, -8)              # the crash down from the sky
    for k in ("lifeYoung", "lifeWork", "lifeOld", "snapGrave"): put(fx, whoosh(0.3, 0.8, 800, 7000), S[k]["at"] - 0.12, -12)
    put(fx, creak(1.6), S["hitLower"]["at"] + 0.3, -8)                               # the straps
    for k in range(4):                                                               # shovel loads
        a = S["hitSoil"]["at"] + 0.12 + 0.16 * k
        put(fx, scrape(0.35), a - 0.3, -8); put(fx, soil(), a + 0.45, 0)
    put(fx, soil(), E["shovel"][0] - 1.2, -6)
    put(fx, clatter(S["riches"]["to"] - S["riches"]["at"]), S["riches"]["at"], -6)
    put(fx, fall_air(2.0), S["graveDrop"]["at"], -4)
    s0 = sand_pour(2.0); put(fx, s0, S["graveDrop"]["at"], -8)
    a, b, pk = E["fireRoar"]; rr = roar(b - a); rr *= np.clip((b - a - tt(b - a)) / 0.08, 0, 1); put(fx, rr, a, -2)
    put(fx, impact(3), pk, -4)
    put(fx, ring(3.6), SIL, -6)
    sfx = bed + fx
    # after the silence: only the ring until 41 s, then part 2
    after = (t >= SIL) & (t < 41.0); keep = np.zeros((2, N)); put(keep, ring(3.6), SIL, -6)
    sfx[:, after] = keep[:, after] + (wind(N) * 0.02)[:, after]
    # ---------------- levels: ducked under the voice, then -22 LUFS overall ----------------
    g = load(GUIDE); g = g[:, :min(g.shape[1], int(timing["clipEnd"] * SR))]
    ge = np.zeros(N); e = smooth_avg(np.abs(g.mean(axis=0)), int(0.1 * SR)); ge[:e.size] = e
    voice = smooth_avg(np.clip(ge / (np.percentile(e, 90) + 1e-9), 0, 1), int(0.2 * SR))
    duck = np.where(t < SIL, 1 - (1 - db(-5.0)) * voice, 1 - (1 - db(-3.0)) * voice)
    sfx *= duck
    sfx *= np.clip((TOTAL - 0.05 - t) / 2.0, 0, 1) * 0.9 + 0.1 * np.clip((TOTAL - 0.05 - t) / 0.3, 0, 1)
    gain = 0.0
    for _ in range(10):
        y = np.clip(limit(sfx * db(gain), -1.5), -db(-1.2), db(-1.2)); L = meter.integrated_loudness(y.T)
        if abs(L - TARGET) < 0.05: break
        gain += TARGET - L
    sf.write(OUT, y.T, SR, subtype="PCM_24")
    print(f"{OUT.name}: {N / SR:.2f} s; {L:.1f} LUFS overall; peak {20 * np.log10(np.abs(y).max()):.1f} dBFS")
    g2 = np.zeros((2, N)); m = g.shape[1]; g2[:, :m] = g; g2 *= np.clip((timing["clipEnd"] - t) / 0.03, 0, 1)
    pv = y + g2 * db(-14.0 - meter.integrated_loudness(g2[:, :m].T)); pv *= min(1.0, db(-1.0) / np.abs(pv).max())
    sf.write(OUT_PREVIEW, pv.T, SR, subtype="PCM_24")
    print(f"{OUT_PREVIEW.name}: + the guide to {timing['clipEnd']} s (NOT for upload)")


if __name__ == "__main__":
    main()
