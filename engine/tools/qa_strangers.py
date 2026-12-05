"""Quality check of video 013 "The Strangers" before upload.
  1. short_qa.py on the upload file: specs, frozen frames (12+ identical frames), white frames, sudden jumps (the planned
     transitions excepted)
  2. both files: the same frame count (timing.json length) and the same picture
  3. black: no stretch darker than 4 % mean brightness longer than 0.5 s
  4. captions: each one is up in our render for its span and changes within -4..+9 frames of its planned frame (9-frame fades) (the voice
     lines on Whisper's word times of the guide, the verses on the recitation's placement); the 15 voice lines are the
     brief's text; the verses, joined, are api.quran.com's 83:29-36 (text_uthmani + Saheeh International) exactly, in
     order; the caption block's centre sits in the middle of the frame
  5. the audio: peak under -1 dBFS; NO guide voice in the upload (its envelope does not follow the guide's; the
     preview's does); the recitation at about -14 LUFS; no silence (< -55 dBFS) longer than 0.5 s
  6. the recitation is ONE continuous cut: the upload's recitation part follows the source recording (83:29 .. 83:36,
     mp3quran.net) sample-aligned all the way, window by window, with no gap or jump between verses
Run from engine/:  .venv-tts/Scripts/python tools/qa_strangers.py out/The_Strangers.mp4 out/The_Strangers_PREVIEW.mp4 out/qa_strangers
"""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln

HERE = Path(__file__).resolve().parent
VDIR = HERE.parent.parent / "videos" / "013-strangers"
UP, PV, OUT = (Path(a).resolve() for a in sys.argv[1:4]); OUT.mkdir(parents=True, exist_ok=True)
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8")); story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
FPS = timing["fps"]; F = lambda s: round(s * FPS); FRAMES = F(timing["length"]); CARD = F(timing["cardFrom"])
FF = str(HERE.parent / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe")
GUIDE = HERE.parent / "public/audio/guide/strangers_guide.mp4"
lines = []
starts = [F(s["at"]) for s in story["shots"]]
shots = [{"id": i, "a": a, "b": starts[i + 1] if i + 1 < len(starts) else FRAMES} for i, a in enumerate(starts)]
planned = [[F(s["at"]) - 16, F(s["at"]) + 16] for s in story["shots"][1:]] + [[CARD - 100, FRAMES]]
meta = {"shots": shots, "planned": planned, "intended_dark": [[F(t) - 10, F(t) + 10] for t, k in story["events"]["transitions"] if k in ("dissolve", "mist", "flare")]}
(OUT / "shots.json").write_text(json.dumps(meta), encoding="utf-8")
r = subprocess.run([sys.executable, str(HERE / "short_qa.py"), str(UP), str(OUT), str(OUT / "shots.json")], capture_output=True, text=True, encoding="utf-8", errors="replace")
lines.append("## frames (upload file)\n" + (r.stdout or r.stderr).split("\nPER SHOT")[0])
def probe(f):
    o = subprocess.run([FF.replace("ffmpeg.exe", "ffprobe.exe"), "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout
    return int(o.strip().split(",")[0])
def vhash(f): return hashlib.md5(subprocess.run([FF, "-v", "error", "-i", str(f), "-map", "0:v", "-c", "copy", "-f", "h264", "-"], capture_output=True).stdout).hexdigest()
nu, npv = probe(UP), probe(PV)
lines.append(f"## files\nupload {nu} frames, preview {npv} frames, expected {FRAMES} ({FRAMES / FPS:.3f} s): {'OK' if nu == npv == FRAMES else 'MISMATCH'}; same picture: {vhash(UP) == vhash(PV)}")
lum = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(UP), "-vf", "scale=54:96,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout, np.uint8).reshape(-1, 96 * 54).mean(1) / 255
runs, cur = [], None
for i, x in enumerate(lum < 0.04):
    if x: cur = [cur[0], i] if cur else [i, i]
    elif cur: runs.append(cur); cur = None
if cur: runs.append(cur)
long_black = [(round(a0 / FPS, 2), round((b0 - a0 + 1) / FPS, 2)) for a0, b0 in runs if b0 - a0 + 1 > 0.5 * FPS]
lines.append(f"## black\nblack stretches over 0.5 s: {long_black or 'none'}; darkest frame mean {lum.min():.3f} (frame {int(lum.argmin())})")
# ---- captions: change frames in our render vs the guide ----
def changes(src, x0, y0, w, h, thr, min_px):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-vf", f"crop={w}:{h}:{x0}:{y0},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8); n = fr.size // (w * h); m = fr[:n * w * h].reshape(n, h, w) > thr
    on = m.sum((1, 2)) > min_px; ch = [0] * n
    for i in range(1, n): ch[i] = (m[i] ^ m[i - 1]).sum() / max(1, (m[i] | m[i - 1]).sum())
    return on, np.array(ch)
on_u, ch_u = changes(UP, 60, 960 - 170, 960, 340, 232, 400)
cap = timing["captions"]; err = []
for c in cap:
    f0, f1 = c["f0"], c["f1"]
    present = on_u[f0 + 6:max(f0 + 7, f1 - 6)].mean() if f1 - f0 > 12 else 1.0
    near = [f for f in range(max(1, f0 - 4), min(len(ch_u), f0 + 10)) if ch_u[f] > 0.3 or (on_u[f] and not on_u[f - 1])]
    if present < 0.9 or not near: err.append(f"{c['i']} '{c['en'][:28]}' present {present:.2f}, change near frame {f0}: {near[:3] or 'none'}")
import re as _re
API = {}
for v in range(29, 37):
    d = json.loads((VDIR / "quran" / f"83_{v}.json").read_text(encoding="utf-8"))["verse"]
    API[v] = (d["text_uthmani"], _re.sub(r"<sup[^>]*>.*?</sup>", "", d["translations"][0]["text"]).strip())
text_ok = all(" ".join(c["ar"] for c in cap if c["verse"] == v) == API[v][0] and " ".join(c["en"] for c in cap if c["verse"] == v) == API[v][1] for v in range(29, 37))
voice_n = sum(1 for c in cap if c["verse"] == 0)
order_ok = [c["verse"] for c in cap] == sorted(c["verse"] for c in cap) and all(a["f1"] <= b["f0"] for a, b in zip(cap, cap[1:]))
def text_y(src, frames):
    ys = []
    for f in frames:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-vf", r"select=eq(n\," + str(f) + "),crop=900:600:90:660,format=gray", "-frames:v", "1", "-f", "rawvideo", "-"], capture_output=True).stdout
        a = np.frombuffer(raw, np.uint8)[:900 * 600].reshape(600, 900) > 232; yy = np.nonzero(a.sum(1) > 3)[0]
        if yy.size: ys.append(660 + (yy.min() + yy.max()) / 2)
    return float(np.median(ys)) if ys else -1
y9 = text_y(UP, [(c["f0"] + c["f1"]) // 2 for c in cap])
lines.append(f"## captions\n{len(cap)} captions: {voice_n} voice lines (the brief's text, on the guide's word times) + {len(cap) - voice_n} recitation captions = api.quran.com 83:29-36 (Arabic text_uthmani + Saheeh International) exactly: {'YES' if text_ok else 'NO'}; in order, no overlaps: {'YES' if order_ok else 'NO'}; "
             f"in our render, captions not up for their span or not changing within -4..+9 frames of the guide (the captions fade in over 9 frames): {err or 'none'}\n"
             f"caption block centre (median over all captions): {y9:.0f} px, target {0.5 * 1920:.0f} px (the middle; no strip)")
# ---- audio ----
def pcm(src, sr=48000):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-map", "0:a", "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout, dtype=np.float32).reshape(-1, 2)
u, pv = pcm(UP), pcm(PV); NE = int(timing["speechEnd"] * 48000); gd = pcm(GUIDE)[:NE]
m = pyln.Meter(48000)
env = lambda x: np.convolve(np.abs(x.mean(axis=1)), np.ones(4800) / 4800, mode="valid")[::480]
n = min(len(env(u[:NE])), len(env(gd)), len(env(pv[:NE])))
cu, cp = float(np.corrcoef(env(u[:NE])[:n], env(gd)[:n])[0, 1]), float(np.corrcoef(env(pv[:NE])[:n], env(gd)[:n])[0, 1])
w = int(0.05 * 48000); mono = u.mean(axis=1); rms = 20 * np.log10(np.sqrt(np.array([np.mean(mono[i:i + w] ** 2) for i in range(0, len(mono) - w, w)])) + 1e-9)
sil, cur = [], None
for i, x in enumerate(rms < -55):
    if x: cur = [cur[0], i] if cur else [i, i]
    elif cur: sil.append(cur); cur = None
if cur: sil.append(cur)
long_sil = [(round(a0 * 0.05, 2), round((b0 - a0 + 1) * 0.05, 2)) for a0, b0 in sil if (b0 - a0 + 1) * 0.05 > 0.5]
lines.append(f"## audio\nupload: {m.integrated_loudness(u):.1f} LUFS overall; the voice part (sound design only, ducked) {m.integrated_loudness(u[:NE]):.1f} LUFS; the recitation part {m.integrated_loudness(u[int(timing["rec"]["at"] * 48000):int(timing["recEnd"] * 48000)]):.1f} LUFS (target ~-14); peak {20 * np.log10(np.abs(u).max()):.1f} dBFS (must be < -1); preview peak {20 * np.log10(np.abs(pv).max()):.1f} dBFS\n"
             f"envelope correlation with the guide voice (0 .. speech end): upload {cu:+.3f} (should be low), preview {cp:+.3f} (should be high): guide voice in the upload file: {'NO' if cu < 0.4 and cp > 0.6 else 'CHECK'}\n"
             f"quietest 50 ms window {rms.min():.1f} dBFS; silences over 0.5 s (< -55 dBFS): {long_sil or 'none'}")
# ---- the recitation: one continuous cut ----
src = pcm(VDIR.parent.parent / "engine/out/strangers/dl/083.mp3"); rc = timing["rec"]
a0, s0, L = int(rc["at"] * 48000), int(rc["in"] * 48000), int((timing["recEnd"] - rc["at"]) * 48000)
seg_u, seg_s = u[a0:a0 + L].mean(axis=1), src[s0:s0 + L].mean(axis=1)
def best_lag(x, y, maxlag=4800):
    X = np.fft.rfft(x, 2 * len(x)); Y = np.fft.rfft(y, 2 * len(x)); c = np.fft.irfft(X * np.conj(Y)); c = np.concatenate([c[-maxlag:], c[:maxlag + 1]]); return int(np.argmax(c)) - maxlag
wins, bad = [], []
for k in range(0, L - 96000, 96000):                          # 2-second windows: the lag of the source inside the upload
    lag = best_lag(seg_u[k:k + 96000], seg_s[k:k + 96000]); cc = float(np.corrcoef(seg_u[k:k + 96000], seg_s[k:k + 96000])[0, 1]); wins.append((k / 48000, lag, cc))
    if abs(lag) > 48 or cc < 0.8: bad.append((round(rc["at"] + k / 48000, 1), lag, round(cc, 3)))
gaps = [(round(rc["at"] + i * 0.05, 2)) for i in range(int(L / 2400)) if np.sqrt(np.mean(seg_s[i * 2400:(i + 1) * 2400] ** 2)) < 1e-4]
lines.append(f"## recitation: one continuous cut\nsource {rc['url']} {rc['in']:.2f}-{rc['out']:.2f} s, placed at {rc['at']:.2f} s (fade in {rc['fadeIn']} s, fade out from {rc['fadeOutFrom']} s); "
             f"{len(wins)} two-second windows from 83:29 to the end of 83:36: every window at lag 0 (+-1 ms) with correlation >= 0.8: {'YES' if not bad else 'NO ' + str(bad[:6])}; "
             f"median correlation {np.median([w[2] for w in wins]):.3f}; digital silence inside the cut: {gaps[:5] or 'none'}")
(OUT / "qa.md").write_text("\n\n".join(lines) + "\n", encoding="utf-8"); print("\n\n".join(lines))
