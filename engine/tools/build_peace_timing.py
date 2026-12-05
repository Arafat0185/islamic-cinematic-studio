"""Timing for video 012 "Leave It To Time".
  0 .. 40.80 s   an Arabic voice clip (a TikTok sound the channel owner adds in TikTok, NOT in our file). The guide
                 (public/audio/guide/peace_guide.mp4) gives the timing only: Whisper "small" word times (out/peace/
                 guide16.json) and the loudness. The speech ends at 40.46 s ("... wala salah", a complete sentence);
                 the clip itself is cut at 40.80 s; TikTok's outro chime starts at 41.03 s.
  41.30 s ..     Sheikh Yasser Al-Dossari, Surat Ash-Sharh 94:5-8, IN our file (everyayah.com, Yasser_Ad-Dussary_128kbps,
                 094005..094008), joined with natural gaps (tools/mix_peace.py uses REC below).
Voice captions: the channel owner's own Arabic and English lines (the brief), timed to the words actually said.
Recitation captions: api.quran.com (verses/by_key, text_uthmani + translation 20, Saheeh International), saved raw in
videos/012-leave-it-to-time/quran/94_<n>.json; whole words of the API text, never typed by hand.
Writes videos/012-leave-it-to-time/timing.json and shots.json.  Run from engine/:  .venv-tts/Scripts/python tools/build_peace_timing.py
"""
import json, re
from pathlib import Path

VDIR = Path(__file__).resolve().parent.parent.parent / "videos" / "012-leave-it-to-time"
FPS = 30
SPEECH_END, CLIP_END = 40.46, 40.80
REC0 = 41.30                                  # ~0.8 s after the last word
# the recitation: file, where it starts in the film, its length (s); gaps 1.0 / 1.2 / 1.1 s between verses
REC = [("094005", 41.30, 3.24), ("094006", 45.54, 3.60), ("094007", 50.34, 3.53), ("094008", 54.97, 3.03)]
REC_END = REC[-1][1] + REC[-1][2]             # 58.00
CARD_FROM, LENGTH = 58.4, 62.0                # the end card ~3.6 s; 1860 frames (over 60 s)
SPLIT_947 = 1.65                              # the pause between "faraghta" and "fansab" inside 094007.mp3

V = {}
for n in range(5, 9):
    d = json.loads((VDIR / "quran" / f"94_{n}.json").read_text(encoding="utf-8"))["verse"]
    en = re.sub(r"<sup[^>]*>.*?</sup>", "", d["translations"][0]["text"])
    V[n] = {"ar": d["text_uthmani"].split(" "), "en": en}

# ---------------- the voice part: (arabic, english, arabic key word, english key words, on, off) ----------------
# on = the first word's start (Whisper), off = the next line's start (the last one holds to the clip's end)
VOICE = [
    ("أنا أعتقد أن الإنسان", "I believe a person", "الإنسان", ["person"], 0.00),
    ("يصير أكثر هدوءًا في حياته", "finds more peace in life", "هدوءًا", ["peace"], 1.90),
    ("إذا عرف أنه ما يقدر يصلح كل شيء", "when they realise they can't fix everything.", "يصلح", ["fix", "everything"], 5.16),
    ("لأنه إذا وصل لهذه القناعة", "Because once they come to this realisation,", "القناعة", ["realisation"], 9.06),
    ("بيفهم أن مو كل شيء يحتاج إصلاح", "they begin to understand that not everything needs fixing.", "إصلاح", ["not", "everything"], 11.04),
    ("بعض الأشياء تحتاج قبول", "Some things require acceptance.", "قبول", ["acceptance"], 15.24),
    ("يتقبلها الواحد ويتعايش معها", "You simply accept them and learn to live with them.", "ويتعايش", ["accept", "live"], 17.76),
    ("وبعضها تحتاج مسافة", "And some things require distance.", "مسافة", ["distance"], 20.80),
    ("بينه وبينها مسافة ويعيش", "You put some distance between you and them, and carry on.", "ويعيش", ["carry", "on"], 23.14),
    ("وبعضها تحتاج", "And some things require", "تحتاج", ["require"], 25.92),
    ("أنه يتركها للوقت", "that you leave them to time,", "للوقت", ["time"], 27.84),
    ("والوقت يتكفل بإصلاحها", "and let time take care of them.", "والوقت", ["time"], 29.82),
    ("لأن الوقت، سبحان الله", "Because time, SubhanAllah,", "سبحان الله", ["SubhanAllah"], 32.34),
    ("تلقاه يصلح ويرتب ويضبط", "has a way of healing and putting things into place.", "يصلح", ["healing"], 34.90),
    ("اللي أنت حاولت فيه مرة ومرة ولا صلح", "The very things you tried a hundred times to fix, but couldn't.", "حاولت", ["tried", "hundred"], 37.42),
]
# ---------------- the recitation: (verse, arabic word range, english run, arabic key index, english keys, on, off) ----------------
R5, R6, R7, R8 = (s for _, s, _ in REC)
P = [
    (5, (0, 4), "For indeed, with hardship [will be] ease [i.e., relief].", 3, ["ease"], R5 - 0.05, R6 - 0.1),
    (6, (0, 4), "Indeed, with hardship [will be] ease.", 3, ["ease"], R6 - 0.05, R7 - 0.1),
    (7, (0, 2), "So when you have finished [your duties],", 1, ["finished"], R7 - 0.05, R7 + SPLIT_947),
    (7, (2, 3), "then stand up [for worship].", 2, ["stand", "up"], R7 + SPLIT_947, R8 - 0.1),
    (8, (0, 3), "And to your Lord direct [your] longing.", 1, ["Lord", "longing"], R8 - 0.05, CARD_FROM + 0.1),
]

F = lambda s: int(round(s * FPS))
caps = []
for i, (a, e, k, ek, t0) in enumerate(VOICE):
    t1 = VOICE[i + 1][4] if i + 1 < len(VOICE) else CLIP_END + 0.1
    assert k in a, (a, k)
    for w in ek: assert w in re.sub(r"[^A-Za-z' ]", " ", e).split(), (e, w)
    caps.append({"i": i, "part": "voice", "verse": 0, "ar": a, "en": e, "keys": [k], "enKeys": ek, "f0": max(2, F(t0)), "f1": F(t1)})
for v, (a, b), e, key, ek, t0, t1 in P:
    assert e in V[v]["en"], (v, e)
    s = " ".join(V[v]["ar"][a:b]); kw = V[v]["ar"][key]; assert kw in s
    caps.append({"i": len(caps), "part": "quran", "verse": v, "ar": s, "en": e, "keys": [kw], "enKeys": ek, "f0": F(t0), "f1": F(t1)})
for v in range(5, 9):   # every verse's pieces join back into the API text exactly
    runs = [p for p in P if p[0] == v]
    assert " ".join(p[2] for p in runs) == V[v]["en"].strip(), (v, V[v]["en"])
    assert " ".join(" ".join(V[v]["ar"][p[1][0]:p[1][1]]) for p in runs) == " ".join(V[v]["ar"]), v
for a, b in zip(caps, caps[1:]): assert a["f1"] <= b["f0"], (a["i"], b["i"])
tags = [{"verse": v, "t0": round(c["f0"] / FPS, 2), "t1": round(c["f0"] / FPS + 2.6, 2)} for v in range(5, 9) for c in [next(c for c in caps if c["verse"] == v)]]
timing = {"fps": FPS, "length": LENGTH, "speechEnd": SPEECH_END, "clipEnd": CLIP_END, "rec": [{"file": f, "at": s, "dur": d} for f, s, d in REC],
          "recEnd": REC_END, "cardFrom": CARD_FROM, "captions": caps, "tags": tags, "tagText": "ASH-SHARH 94:{v}",
          "cardLines": ["Quran 94:5-8", "Recitation: Sheikh Yasser Al-Dossari", "Translation: Saheeh International"]}

# ---------------- the shots: a new one every ~2.5-4 s (the flashes of broken things are quicker, as flashes) ----------------
SHOTS = [("droneOpen", "road", 0.0), ("backSeat", "road", 2.6),
         ("cafeArgue", "cafe", 5.0), ("hands1", "road", 5.95), ("phoneCrack", "desk", 6.5), ("hands2", "road", 7.3), ("watchBroken", "desk", 7.8),
         ("hands3", "road", 8.55), ("billsStack", "desk", 9.0), ("handsGrip", "road", 9.75),
         ("breathe", "road", 11.0), ("wipers", "road", 13.1),
         ("laybyPull", "layby", 15.24), ("bonnet", "layby", 17.76),
         ("mirror", "road", 20.8), ("dronePull", "road", 23.14),
         ("skyLapse", "tree", 25.92), ("treeLapse", "tree", 28.9),
         ("rainSoft", "road", 32.34), ("cafeHand", "cafe", 34.9), ("watchTick", "desk", 36.45),
         ("wheelLow", "road", 37.42), ("emptyRoad", "road", 39.5),
         ("dawnDrone", "road", 41.3), ("goldGlass", "road", 44.0), ("sunDrops", "road", 46.6),
         ("parkMasjid", "masjid", 49.4), ("feetWalk", "masjid", 52.0), ("doorway", "masjid", 54.6), ("craneUp", "masjid", 57.2)]
TR = {2.6: "rain", 5.0: "streak", 5.95: "match", 6.5: "match", 7.3: "match", 7.8: "match", 8.55: "match", 9.0: "match", 9.75: "match",
      11.0: "rain", 13.1: "match", 15.24: "streak", 17.76: "rain", 20.8: "match", 23.14: "streak", 25.92: "rain", 28.9: "dissolve",
      32.34: "dissolve", 34.9: "streak", 36.45: "match", 37.42: "match", 39.5: "dissolve", 41.3: "streak", 44.0: "dissolve",
      46.6: "match", 49.4: "dissolve", 52.0: "match", 54.6: "dissolve", 57.2: "dissolve"}
assert sorted(TR) == [s[2] for s in SHOTS[1:]]
EVENTS = {
    "transitions": [[t, k] for t, k in sorted(TR.items())],
    "loosen": [9.9, 12.4],          # his grip on the wheel loosens; he leans back
    "breath": 11.7,                 # he breathes out
    "wipe": [13.3, 15.2],           # the wipers sweep the windscreen clear
    "indicator": [15.24, 17.3],     # pulling over into the lay-by
    "stop": 17.2,                   # the car stops in the lay-by
    "slow": [37.42, 41.3],          # the car slows on the empty road
    "doorOpen": [50.6, 51.2], "stepOut": 51.2, "parked": 50.4,
    "rain": [[0, 1.0], [32.34, 1.0], [37.4, 0.45], [41.3, 0.18], [44.0, 0.0]],     # rain falling (time, amount)
    "dawn": [[0, 0.0], [37.42, 0.0], [41.3, 0.18], [44.0, 0.55], [49.4, 1.0]],      # 0 night .. 1 sunrise
}
story = {"shots": [{"kind": k, "world": w, "at": t} for k, w, t in SHOTS], "events": EVENTS}
(VDIR / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
(VDIR / "shots.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
lens = [round((SHOTS[i + 1][2] if i + 1 < len(SHOTS) else CARD_FROM) - SHOTS[i][2], 2) for i in range(len(SHOTS))]
print(f"{len(caps)} captions, {len(SHOTS)} shots (lengths {min(lens)}-{max(lens)} s), length {LENGTH:.2f} s = {round(LENGTH * FPS)} frames")
