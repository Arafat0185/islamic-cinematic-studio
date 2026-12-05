"""Sound for video 013 "The Strangers" (a POV film).
  0 .. 32.68 s  the voice is a TikTok sound the channel owner adds in TikTok: NOT in our file (the guide gives the timing
                and the ducking envelope only)
  33.50 s ..    Sheikh Yasser Al-Dossari, Surat Al-Mutaffifin 83:29-36, IN our file: ONE continuous cut from his full
                recording of the surah (mp3quran.net, cdn.mp3quran.net/audio/yasser-dosari/r1/083.mp3, downloaded to
                out/strangers/dl/, never committed): from the breath before 83:29 to the end of the recording after 83:36,
                a short fade in and a gentle fade out; -14 LUFS. Never joined from per-verse files.
  sound design (no music, nothing melodic), about -26 LUFS on its own, ducked under the voice and the recitation:
    his footsteps on forest leaves and twigs, his breathing, night wind in the trees, an owl, old friends laughing at a
    campfire (crackling), the TV murmuring, a door closing, his phone buzzing, whispers and laughter behind him in the
    street, rain starting softly; at the recitation calmer wind and dawn birds (wings as they take off)
Writes public/audio/strangers_mix.wav (upload: recitation + sound design) and public/audio/strangers_preview_mix.wav
(+ the guide voice to clipEnd: checking only, never upload).   Run from engine/:  .venv-tts/Scripts/python tools/mix_strangers.py
"""
import json, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from mix_d3 import SR, db, lp, hp, bp, noise, stereo, verb, ROOM, HALL  # noqa: E402
from mix_lastrequest import load, smooth_avg, rain, buzz, wings  # noqa: E402
from mix_rest import birds, whoosh  # noqa: E402
from mix_hold import wind, door_thunk  # noqa: E402

ENG = HERE.parent
VDIR = ENG.parent / "videos" / "013-strangers"
AUD = ENG / "public" / "audio"
GUIDE = AUD / "guide" / "strangers_guide.mp4"
SRC = ENG / "out" / "strangers" / "dl" / "083.mp3"
OUT, OUT_PREVIEW = AUD / "strangers_mix.wav", AUD / "strangers_preview_mix.wav"
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8"))
story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
TOTAL = timing["length"]; N = int(round(TOTAL * SR)); E = story["events"]
SHOTS = [{**s, "to": story["shots"][i + 1]["at"] if i + 1 < len(story["shots"]) else TOTAL} for i, s in enumerate(story["shots"])]
S = {s["kind"]: s for s in SHOTS}
r = np.random.default_rng(13)
TARGET_SFX, TARGET_REC = -26.0, -14.0


def put(dst, x, at, g=0.0):
    i = int(at * SR)
    if i >= dst.shape[1] or at < 0: return
    m = min(x.shape[1], dst.shape[1] - i); dst[:, i:i + m] += x[:, :m] * db(g)

def mask(spans, xf=0.4):
    m = np.zeros(N)
    for a, b in spans: m[int(a * SR):int(b * SR)] = 1
    return smooth_avg(m, int(xf * SR))

def world(*ws, xf=0.4): return mask([(s["at"], s["to"]) for s in SHOTS if s["world"] in ws], xf)
def kinds(*ks, xf=0.4): return mask([(s["at"], s["to"]) for s in SHOTS if s["kind"] in ks], xf)
def curve(pts):
    t = np.arange(N) / SR; return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def tt(d): return np.arange(int(d * SR)) / SR

# ---------------- the sounds ----------------
def leaf_step(k=1.0):
    """a foot on dry forest leaves: a crisp crackle over a soft thud"""
    m = int(0.32 * SR); t = np.arange(m) / SR; g = np.zeros(m); idx = r.integers(0, int(0.2 * SR), 90); g[idx] = r.uniform(0.2, 1.0, idx.size)
    x = bp(g, 1200, 8000) * 1.3 * np.exp(-t / 0.12) + lp(noise(m), 250) * np.exp(-t / 0.03) * 0.7 + bp(noise(m), 500, 3000) * np.exp(-t / 0.07) * 0.2
    return stereo(x * k, r.uniform(-0.15, 0.15))

def floor_step(k=1.0):
    t = tt(0.25); return verb(stereo((lp(noise(t.size), 300) * np.exp(-t / 0.025) * 0.8 + bp(noise(t.size), 1500, 5000) * np.exp(-t / 0.02) * 0.15) * k, r.uniform(-0.15, 0.15)), ROOM)

def pave_step(k=1.0):
    t = tt(0.25); return stereo((lp(noise(t.size), 400) * np.exp(-t / 0.02) * 0.7 + bp(noise(t.size), 2000, 7000) * np.exp(-t / 0.015) * 0.3) * k, r.uniform(-0.15, 0.15))

def twig(k=1.0):
    t = tt(0.3); x = bp(noise(t.size), 1500, 9000) * np.exp(-t / 0.008) * 1.4 + bp(noise(t.size), 600, 3000) * np.exp(-np.maximum(0, t - 0.03) / 0.02) * (t > 0.03) * 0.8
    return verb(stereo(x * k, r.uniform(-0.3, 0.3)), ROOM)

def breathing(d, rate=0.28):
    """his calm breathing through the nose: slow, soft in and out"""
    t = tt(d); ph = (t * rate) % 1
    env = np.where(ph < 0.4, np.sin(np.pi * ph / 0.4) * 0.5, np.where(ph < 0.85, np.sin(np.pi * (ph - 0.4) / 0.45) * 0.75, 0))
    return stereo(bp(noise(t.size), 300, 2200) * env * 0.35 * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4))

def owl(k=1.0):
    """a tawny owl far off: a low 'hoo' and a wavering 'hoo-hoo-oo' (pure tones with breath)"""
    out = np.zeros(int(2.6 * SR))
    for t0, d, f0, f1 in [(0.0, 0.45, 390, 370), (0.9, 0.22, 400, 395), (1.18, 0.7, 395, 360)]:
        t = tt(d); f = np.linspace(f0, f1, t.size); ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.15 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** 0.8 * (1 + 0.12 * np.sin(2 * np.pi * 9 * t)) + lp(noise(t.size), 900) * 0.05 * np.sin(np.pi * t / d)
        i = int(t0 * SR); out[i:i + t.size] += x * 0.4
    return verb(stereo(out * k, -0.45), HALL)

def laugh(d=1.2, f0=170.0, pan=0.0, k=1.0):
    """a man laughing a little way off: 'ha-ha-ha' pulses (a buzz through two vowel formants), no words"""
    t = tt(d); rate = r.uniform(4.6, 5.6); ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.06 * np.sin(2 * np.pi * 0.7 * t)) - 0.25 * f0 * t / d) / SR
    src = np.sign(np.sin(ph)) * 0.5 + noise(t.size) * 0.35
    vow = bp(src, 650, 900) * 1.0 + bp(src, 1100, 1500) * 0.6 + bp(noise(t.size), 2000, 5000) * 0.15
    puls = np.maximum(0, np.sin(np.pi * rate * t)) ** 1.6 * np.minimum(1, t / 0.05) * np.exp(-t / (d * 0.8))
    return stereo(lp(vow * puls, 3500) * k, pan)

def group_laugh(d, k=1.0):
    out = np.zeros((2, int(d * SR)))
    for _ in range(int(d * 1.6)):
        at = r.uniform(0, max(0.1, d - 1.3)); put_local(out, laugh(r.uniform(0.8, 1.4), r.uniform(130, 220), r.uniform(-0.6, 0.6), r.uniform(0.6, 1.0)), at)
    return verb(out * k, HALL)

def put_local(dst, x, at):
    i = int(at * SR); m = min(x.shape[1], dst.shape[1] - i)
    if m > 0: dst[:, i:i + m] += x[:, :m]

def murmur(n, k=1.0):
    """friends talking at the fire, words never clear: a few voices' syllable rhythm in band noise"""
    t = np.arange(n) / SR; x = np.zeros(n)
    for v in range(4):
        rate = r.uniform(3.2, 4.6); gate = np.maximum(0, np.sin(2 * np.pi * rate * t + r.uniform(0, 6))) ** 2 * (0.5 + 0.5 * np.sin(2 * np.pi * t / r.uniform(2, 4) + v) > 0.3)
        x += bp(noise(n), r.uniform(350, 500), r.uniform(1200, 1800)) * gate
    return verb(stereo(x * 0.25 * k), HALL)

def whispers(d, k=1.0):
    """whispers and a stifled laugh behind him: breathy syllables, high-passed, wide"""
    n = int(d * SR); t = np.arange(n) / SR; out = np.zeros((2, n))
    for v in range(3):
        rate = r.uniform(4, 6); gate = np.maximum(0, np.sin(2 * np.pi * rate * t + v * 2)) ** 3 * (np.sin(2 * np.pi * t / r.uniform(1.2, 2.0) + v) > -0.2)
        x = bp(noise(n), 1800, 7000) * gate * 0.5; pan = [-0.8, 0.75, -0.2][v]; out += stereo(x, pan)
    put_local(out, laugh(1.0, 160, 0.6, 0.35), 0.4)
    return verb(out * k, ROOM)

def crackling(n, rate=30):
    d = np.zeros(n); idx = r.integers(0, n, int(n / SR * rate)); d[idx] = r.uniform(0.2, 1.0, idx.size)
    return stereo(bp(d, 1200, 7000) * 1.4 + lp(noise(n), 200) * 0.25, 0.1)

def tv(n):
    """a TV in the next room: muffled voices and a studio audience, no music"""
    t = np.arange(n) / SR; gate = (np.maximum(0, np.sin(2 * np.pi * 3.8 * t)) ** 2 + 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 2.3))
    return verb(stereo(lp(bp(noise(n), 250, 2500) * gate, 1400) * 0.5, -0.5), ROOM)

def room_tone(n): return stereo(lp(noise(n), 160) * 0.22 + bp(noise(n), 300, 1200) * 0.02)

def latch():
    t = tt(0.2); return verb(stereo(bp(noise(t.size), 2000, 7000) * np.exp(-t / 0.006) * 0.8 + bp(noise(t.size), 800, 2500) * np.exp(-np.maximum(0, t - 0.06) / 0.01) * (t > 0.06) * 0.6), ROOM)

def recitation():
    """the one continuous cut: from the breath before 83:29 to the end after 83:36, a short fade in, a gentle fade out"""
    meter = pyln.Meter(SR); rc = timing["rec"]; x = load(SRC)
    i0, i1 = int(rc["in"] * SR), min(x.shape[1], int(rc["out"] * SR)); y = x[:, i0:i1].copy()
    fi = int(rc["fadeIn"] * SR); y[:, :fi] *= np.linspace(0, 1, fi) ** 2
    j = int((rc["fadeOutFrom"] - rc["in"]) * SR); m = y.shape[1] - j; y[:, j:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, m)))
    out = np.zeros((2, N)); put(out, y, rc["at"])
    seg = out[:, int(rc["at"] * SR):int(timing["recEnd"] * SR)]
    return out * db(TARGET_REC - meter.integrated_loudness(seg.T))


WALK = {  # shot: (step sound, first step, step gap)
    "mushaf": ("leaf", 0.1, 0.72), "campfire": ("leaf", 2.6, 0.62), "homeDoor": ("floor", 7.5, 0.6), "homeTV": ("floor", 8.3, 0.58),
    "street": ("pave", 12.7, 0.56), "steadyForest": ("leaf", 14.3, 0.56), "masjidGlimpse": ("leaf", 16.2, 0.58), "windRain": ("leaf", 20.8, 0.62),
    "emptyPath": ("leaf", 23.4, 0.62), "enterMasjid": ("carpet", 25.6, 0.6), "masjidExit": ("leaf", 33.9, 0.62), "goldForest": ("leaf", 37.7, 0.58),
    "birds": ("leaf", 41.7, 0.6), "emptyCamp": ("leaf", 45.5, 0.62), "campLeave": ("leaf", 50.9, 0.62), "quietStreet": ("pave", 53.5, 0.58),
    "forestReturn": ("leaf", 58.7, 0.58), "treeTouch": ("leaf", 64.0, 0.6), "meadow": ("leaf", 69.8, 0.62), "sunPath": ("leaf", 73.1, 0.58), "tiltUp": ("leaf", 76.3, 0.7),
}
STOP = {"campfire": 5.2, "treeTouch": 65.1, "tiltUp": 79.0, "enterMasjid": 28.9, "emptyCamp": 48.4}


def main():
    t = np.arange(N) / SR; meter = pyln.Meter(SR)
    night = (t < 33.5).astype(float); dawn = 1 - night
    forest, camp, home, road, mosque = (world(w) for w in ("forest", "camp", "home", "road", "masjidIn"))
    rainK = curve(E["rain"]); windK = curve(E["wind"])
    # ---------------- beds ----------------
    bed = wind(N, 1.0, 600) * (forest * (0.5 + 0.9 * windK) * night + forest * 0.35 * dawn + camp * 0.45)
    bed += stereo(bp(noise(N), 1500, 6000) * 0.12) * forest * (0.3 + windK) * night                    # leaves rustling in the wind
    bed += rain(N) * forest * rainK * 0.55 + rain(N) * mosque * rainK * 0.08
    bed += crackling(N) * camp * night * 0.6 + stereo(lp(noise(N), 120) * 0.25) * camp * night            # the fire
    bed += murmur(N) * kinds("campfire", "ridicule") * 0.8
    bed += room_tone(N) * (home + mosque * 0.8) + tv(N) * kinds("homeTV", "homeDoor") * np.clip((t - 7.4) / 0.6, 0, 1) * 0.9
    bed += wind(N, 0.5, 300) * road + stereo(lp(noise(N), 220) * 0.15) * road                               # the far town
    # ---------------- the story ----------------
    fx = np.zeros((2, N))
    for k, (kind, t0, gap) in WALK.items():
        end = min(STOP.get(k, S[k]["to"] - 0.1), S[k]["to"] - 0.1); x = t0
        while x < end:
            s = {"leaf": leaf_step, "floor": floor_step, "pave": pave_step, "carpet": lambda: floor_step(0.4)}[kind]()
            put(fx, s, x + r.uniform(-0.03, 0.03), -6 if kind == "leaf" else -9); x += gap
    for at in (15.1, 17.6, 22.1, 38.4, 60.2, 74.0): put(fx, twig(), at, -8)
    put(fx, breathing(9.0), 14.2, -14); put(fx, breathing(4.5), 20.7, -12); put(fx, breathing(3.8), 25.6, -16)
    put(fx, owl(), 14.8, -10); put(fx, owl(0.8), 23.6, -12)
    put(fx, group_laugh(2.6), 3.4, -6); put(fx, group_laugh(1.4), 10.15, -2); put(fx, laugh(1.3, 180, 0.4), 4.7, -8)
    put(fx, whispers(1.6), 12.66, -8)
    put(fx, door_thunk(), 7.85, -8); put(fx, latch(), 8.0, -12); put(fx, door_thunk(), 9.75, -16)     # the front door shuts behind him; his own door
    for b in E["buzz"]: put(fx, buzz(0.32), b, -6)
    put(fx, floor_step(0.6), E["faceDown"][1] - 0.02, -6)                                                 # the phone laid face-down
    put(fx, wings(), E["birdsUp"], -6); put(fx, birds(TOTAL - 33.8), 33.8, -10)
    put(fx, stereo(bp(noise(int(1.2 * SR)), 300, 2000) * np.sin(np.pi * tt(1.2) / 1.2) * 0.3), E["takbir"][0] - 0.1, -14)   # sleeves rising
    for at, kind in E["transitions"]:
        if kind in ("mist", "dissolve"): put(fx, whoosh(0.9, 0.35, 150, 1500), at - 0.5, -30)
    sfx = bed + fx
    # ---------------- levels ----------------
    g = load(GUIDE); g = g[:, :min(g.shape[1], int(timing["clipEnd"] * SR))]
    ge = np.zeros(N); e = smooth_avg(np.abs(g.mean(axis=0)), int(0.12 * SR)); ge[:e.size] = e
    voice = smooth_avg(np.clip(ge / (np.percentile(e, 90) + 1e-9), 0, 1), int(0.25 * SR))
    rec = recitation()
    re = smooth_avg(np.abs(rec.mean(axis=0)), int(0.3 * SR)); recm = smooth_avg(np.clip(re / (np.percentile(re[re > 0], 90) + 1e-9), 0, 1), int(0.3 * SR))
    sfx *= (1 - (1 - db(-4.0)) * voice) * (1 - (1 - db(-5.0)) * recm)
    sfx *= np.clip(t / 0.5, 0, 1) * np.clip((TOTAL - 0.02 - t) / 2.5, 0, 1) ** 0.7
    gain = 0.0
    for _ in range(10):
        L = meter.integrated_loudness((sfx[:, :int(timing["clipEnd"] * SR)] * db(gain)).T)     # -26 LUFS under the voice
        if abs(L - TARGET_SFX) < 0.05: break
        gain += TARGET_SFX - L
    sfx = sfx * db(gain)
    print(f"sound design alone: {meter.integrated_loudness(sfx[:, :int(timing['clipEnd'] * SR)].T):.1f} LUFS under the voice, {meter.integrated_loudness(sfx.T):.1f} LUFS overall")
    y = sfx + rec; pk = np.abs(y).max()
    if pk > db(-1.0): y *= db(-1.0) / pk
    i0, i1 = int(timing["rec"]["at"] * SR), int(timing["recEnd"] * SR)
    sf.write(OUT, y.T, SR, subtype="PCM_24")
    print(f"{OUT.name}: {N / SR:.2f} s; {meter.integrated_loudness(y.T):.1f} LUFS overall; recitation part {meter.integrated_loudness(y[:, i0:i1].T):.1f} LUFS; "
          f"voice part {meter.integrated_loudness(y[:, :int(timing['clipEnd'] * SR)].T):.1f} LUFS; peak {20 * np.log10(np.abs(y).max()):.1f} dBFS")
    g2 = np.zeros((2, N)); m = g.shape[1]; g2[:, :m] = g; g2 *= np.clip((timing["clipEnd"] - t) / 0.06, 0, 1)
    pv = y + g2 * db(-14.0 - meter.integrated_loudness(g2[:, :m].T)); pv *= min(1.0, db(-1.0) / np.abs(pv).max())
    sf.write(OUT_PREVIEW, pv.T, SR, subtype="PCM_24")
    print(f"{OUT_PREVIEW.name}: + the guide voice to {timing['clipEnd']} s (NOT for upload)")


if __name__ == "__main__":
    main()
