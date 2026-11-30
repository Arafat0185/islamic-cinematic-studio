"""Quality check of video 010 "Live As You Wish" before upload.
  1. short_qa.py on the upload file: specs, frozen frames (12+ identical frames), white frames, sudden jumps (the planned
     cuts, flash frames and impacts excepted)
  2. both files: the same frame count (timing.json length) and the same picture
  3. black: darker than 4 % mean brightness only on the intended flashes / cuts, each under 0.3 s (the end card, the
     logo on black, is reported apart)
  4. captions vs the guide: every caption is up for its span and appears/changes within 4 frames of the guide's own
     caption change (the shouted lines in their band a little below the middle; the verse words in theirs); the shouted
     text = the brief's lines (in the order said, repeats included); the verse words = api.quran.com's text_uthmani
  5. the audio: sound design only at about -22 LUFS, peak under -1 dBFS, NO voice (its envelope does not follow the
     guide's; the preview's does), no unplanned silence (< -55 dBFS) longer than 0.5 s
  6. the 45-degree rule on shots framing a person
Run from engine/:  .venv-tts/Scripts/python tools/qa_death.py out/Live_As_You_Wish.mp4 out/Live_As_You_Wish_PREVIEW.mp4 out/qa_death
"""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
import pyloudnorm as pyln

HERE = Path(__file__).resolve().parent
VDIR = HERE.parent.parent / "videos" / "010-live-as-you-wish"
UP, PV, OUT = (Path(a).resolve() for a in sys.argv[1:4]); OUT.mkdir(parents=True, exist_ok=True)
timing = json.loads((VDIR / "timing.json").read_text(encoding="utf-8")); story = json.loads((VDIR / "shots.json").read_text(encoding="utf-8"))
FPS = timing["fps"]; F = lambda s: round(s * FPS); FRAMES = F(timing["length"]); CARD = F(timing["cardFrom"])
FF = str(HERE.parent / "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe")
GUIDE = HERE.parent / "public/audio/guide/death_guide.mp4"
lines = []
starts = [F(s["at"]) for s in story["shots"]]
shots = [{"id": i, "a": a, "b": starts[i + 1] if i + 1 < len(starts) else FRAMES} for i, a in enumerate(starts)]
planned = [[F(s["at"]) - 16, F(s["at"]) + 16] for s in story["shots"][1:]] + [[CARD - 100, FRAMES]]
planned += [[F(t) - 3, F(t) + 8] for t, w in story["events"]["impacts"]] + [[F(t) - 2, F(t) + 4] for t, n in story["events"]["blackFlash"]]
meta = {"shots": shots, "planned": planned, "intended_dark": [[F(t) - 2, F(t) + n + 2] for t, n in story["events"]["blackFlash"]] + [[CARD, FRAMES]]}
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
intended = [(F(t), F(t) + n) for t, n in story["events"]["blackFlash"]] + [(0, 3)]                       # + the 0.1 s fade in from black at the start
card_runs = [(round(a0 / FPS, 2), round((b0 - a0 + 1) / FPS, 2)) for a0, b0 in runs if a0 >= CARD - 2]
dark = [(a0, b0) for a0, b0 in runs if a0 < CARD - 2]
bad = [(round(a0 / FPS, 2), round((b0 - a0 + 1) / FPS, 2)) for a0, b0 in dark if (b0 - a0 + 1) > 0.3 * FPS or not any(a1 - 3 <= a0 and b0 <= b1 + 3 for a1, b1 in intended)]
ok = [(round(a0 / FPS, 2), round((b0 - a0 + 1) / FPS, 2)) for a0, b0 in dark if (round(a0 / FPS, 2), round((b0 - a0 + 1) / FPS, 2)) not in bad]
lines.append(f"## black\nintended black flashes (each must be under 0.3 s): {ok or 'none found'}; UNPLANNED or too long: {bad or 'none'}; "
             f"the end card (logo on black, from {CARD / FPS:.1f} s): {card_runs or 'not dark'}; darkest frame before the card {lum[:CARD - 2].min():.3f} (frame {int(lum[:CARD - 2].argmin())})")
# ---- captions: change frames in our render vs the guide ----
def changes(src, x0, y0, w, h, thr, min_px):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-vf", f"crop={w}:{h}:{x0}:{y0},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8); n = fr.size // (w * h); m = fr[:n * w * h].reshape(n, h, w) > thr
    on = m.sum((1, 2)) > min_px; ch = [0] * n
    for i in range(1, n): ch[i] = (m[i] ^ m[i - 1]).sum() / max(1, (m[i] | m[i - 1]).sum())
    return on, np.array(ch)
cap = timing["shout"] + timing["verse"]; err = []
bands = {"shout": changes(UP, 60, int(0.585 * 1920) - 80, 960, 240, 225, 400), "verse": changes(UP, 160, int(0.52 * 1920) - 30, 760, 200, 225, 250)}
for kind, cs in (("shout", timing["shout"]), ("verse", timing["verse"])):
    on_u, ch_u = bands[kind]
    for c in cs:
        f0, f1 = c["f0"], c["f1"]
        blk = [(F(t), F(t) + n) for t, n in story["events"]["blackFlash"]]
        span = [f for f in range(f0 + 6, max(f0 + 7, f1 - 8)) if not any(a1 <= f < b1 for a1, b1 in blk)]
        present = float(np.mean([on_u[f] for f in span])) if span else 1.0
        near = [f for f in range(max(1, f0 - 4), min(len(ch_u), f0 + 5)) if ch_u[f] > 0.3 or (on_u[f] and not on_u[f - 1])]
        if present < 0.9 or not near: err.append(f"{kind} {c['i']} '{c['en'][:24]}' present {present:.2f}, change near frame {f0}: {near[:3] or 'none'}")
BRIEF = ["يا ابن آدم", "عِشْ ما شِئْتَ فإنَّكَ ميِّتٌ", "يا ابن آدم", "مهما طال بك العمر", "ومهما طالت بك الدنيا", "فإنك ميت", "فإنك ميت", "فإنك ميت", "ستترك الزوجة", "وتترك الأولاد",
         "وتترك متاع الحياة الدنيا", "وتنزل إلى قبرك", "فإن عملت خيرًا", "كان قبرك روضة من رياض الجنة", "وإن عملت غير ذلك", "كان قبرك حفرة من حفر النار", "أيها الناس", "توبوا إلى الله"]
BRIEF_EN = ["O SON OF ADAM", "LIVE AS YOU WISH - FOR YOU WILL SURELY DIE", "O SON OF ADAM", "NO MATTER HOW LONG YOU LIVE", "NO MATTER HOW LONG THE DUNYA LASTS", "YOU WILL DIE", "YOU WILL DIE", "YOU WILL DIE",
            "YOU WILL LEAVE YOUR WIFE", "YOU WILL LEAVE THE CHILDREN", "AND LEAVE THE PLEASURES OF THIS WORLD", "AND GO DOWN INTO YOUR GRAVE", "IF YOU DID GOOD", "YOUR GRAVE WILL BE A GARDEN OF PARADISE",
            "AND IF YOU DID OTHERWISE", "YOUR GRAVE WILL BE A PIT OF THE FIRE", "O PEOPLE", "REPENT TO ALLAH"]
api = json.loads((VDIR / "quran" / "66_8.json").read_text(encoding="utf-8"))["verse"]; words = api["text_uthmani"].split(" ")
shout_ok = [c["ar"] for c in timing["shout"]] == BRIEF and [c["en"] for c in timing["shout"]] == BRIEF_EN
verse_ok = all(c["ar"] == " ".join(words[w - 1] for w in c["words"]) for c in timing["verse"]) and api["verse_key"] == "66:8"
lines.append(f"## captions vs the guide\n{len(timing['shout'])} shouted + {len(timing['verse'])} verse captions; shouted text = the brief's lines exactly (repeats as said): {'YES' if shout_ok else 'NO'}; "
             f"verse words = api.quran.com 66:8 text_uthmani: {'YES' if verse_ok else 'NO'} ({timing['verseUsed']}); on/off frames = the guide's caption-change frames; "
             f"in our render, captions not up for their span or not changing within 4 frames of the guide: {err or 'none'}")
# ---- audio ----
def pcm(src, sr=48000):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-map", "0:a", "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout, dtype=np.float32).reshape(-1, 2)
u, pv = pcm(UP), pcm(PV); NE = int(timing["voiceEnd"] * 48000); gd = pcm(GUIDE)[:NE]
m = pyln.Meter(48000)
env = lambda x: np.convolve(np.abs(x.mean(axis=1)), np.ones(4800) / 4800, mode="valid")[::480]
n = min(len(env(u[:NE])), len(env(gd)), len(env(pv[:NE])))
cu, cp = float(np.corrcoef(env(u[:NE])[:n], env(gd)[:n])[0, 1]), float(np.corrcoef(env(pv[:NE])[:n], env(gd)[:n])[0, 1])
w = int(0.05 * 48000); mono = u.mean(axis=1); rms = 20 * np.log10(np.sqrt(np.array([np.mean(mono[i:i + w] ** 2) for i in range(0, len(mono) - w, w)])) + 1e-9)[:int((timing['length'] - 0.1) / 0.05)]
sil, cur = [], None
for i, x in enumerate(rms < -55):
    if x: cur = [cur[0], i] if cur else [i, i]
    elif cur: sil.append(cur); cur = None
if cur: sil.append(cur)
long_sil = [(round(a0 * 0.05, 2), round((b0 - a0 + 1) * 0.05, 2)) for a0, b0 in sil if (b0 - a0 + 1) * 0.05 > 0.5]
lines.append(f"## audio\nupload: {m.integrated_loudness(u):.1f} LUFS overall (target ~-22), peak {20 * np.log10(np.abs(u).max()):.1f} dBFS (must be < -1); preview peak {20 * np.log10(np.abs(pv).max()):.1f} dBFS\n"
             f"envelope correlation with the guide voice (0 .. recitation end): upload {cu:+.3f} (should be low), preview {cp:+.3f} (should be high): voice in the upload file: {'NO' if cu < 0.4 and cp > 0.6 else 'CHECK'}\n"
             f"quietest 50 ms window {rms.min():.1f} dBFS; silences over 0.5 s (< -55 dBFS): {long_sil or 'none'}")
env2 = {**os.environ, "TEMP": str(HERE.parent / ".remotion-tmp"), "TMP": str(HERE.parent / ".remotion-tmp")}
(OUT / "pitch.json").write_text(json.dumps({"samples": [0], "post": {"pitchReport": True}}), encoding="utf-8")
pr = subprocess.run(["npx", "remotion", "render", "src/index.ts", "LiveAsYouWishSamples", str(OUT / "pitch"), "--sequence", "--image-format=jpeg", "--frames=0-0", "--scale=0.25", f"--props={OUT / 'pitch.json'}", "--log=verbose"],
                    capture_output=True, text=True, encoding="utf-8", errors="replace", shell=True, cwd=HERE.parent, env=env2)
pl = re.findall(r"PITCH REPORT: [^\x1b\n]*", pr.stdout + pr.stderr)
lines.append("## 45-degree rule\n" + (pl[0] if pl else "pitch report not found"))
(OUT / "qa.md").write_text("\n\n".join(lines) + "\n", encoding="utf-8"); print("\n\n".join(lines))
