"""Timing for video 013 "The Strangers" (a full POV film: the camera is the Traveller's eyes).
  0 .. 32.68 s   a voice clip (a TikTok sound the channel owner adds in TikTok, NOT in our file). The guide
                 (public/audio/guide/strangers_guide.mp4) gives the timing only: Whisper "small" word times and the
                 loudness (out/strangers/). The speech runs 0.24 .. 32.62 s ("... wa tooba lahum fil-akhirah", a complete
                 sentence); TikTok's outro starts at 32.72 s, so the clip is cut at 32.68 s.
  33.50 s ..     Sheikh Yasser Al-Dossari, Surat Al-Mutaffifin 83:29-36, IN our file: ONE continuous cut from his full
                 recording of the surah (mp3quran.net, cdn.mp3quran.net/audio/yasser-dosari/r1/083.mp3): from the breath
                 before 83:29 (141.64 s in the recording) to the end of the recording after 83:36 (195.30 s), a short
                 fade in and a gentle fade out. Never joined from per-verse files.
Voice captions: the channel owner's own English lines (the brief), timed to the speech.
Recitation captions: api.quran.com (verses/by_key, text_uthmani + translation 20, Saheeh International), saved raw in
videos/013-strangers/quran/83_<n>.json; whole words of the API text, never typed by hand; phrase-timed to the recitation
(verse starts found from the breaths in the recording; the phrase splits from Whisper word times).
Writes videos/013-strangers/timing.json and shots.json.  Run from engine/:  .venv-tts/Scripts/python tools/build_strangers_timing.py
"""
import json, re
from pathlib import Path

VDIR = Path(__file__).resolve().parent.parent.parent / "videos" / "013-strangers"
FPS = 30
SPEECH_END, CLIP_END = 32.62, 32.68
SRC = {"url": "https://cdn.mp3quran.net/audio/yasser-dosari/r1/083.mp3", "in": 141.64, "out": 195.30, "fadeIn": 0.12, "fadeOutFrom": 194.40}
REC_AT = 33.50
F2 = lambda src: round(REC_AT + (src - SRC["in"]), 2)           # a time in the recording -> film time
# where each verse starts in the recording (the breaths between verses), and where the last one's voice ends
VSRC = {29: 141.85, 30: 149.80, 31: 153.60, 32: 161.55, 33: 172.05, 34: 177.85, 35: 184.35, 36: 188.95}
VOICE_END_SRC = 194.30
REC_DUR = round(SRC["out"] - SRC["in"], 2)
REC_END = F2(VOICE_END_SRC)                                       # 86.16: the reciter's voice ends
CARD_FROM, LENGTH = 86.4, 89.5                                    # the end card ~3.1 s; 2685 frames (over 60 s)

V = {}
for n in range(29, 37):
    d = json.loads((VDIR / "quran" / f"83_{n}.json").read_text(encoding="utf-8"))["verse"]
    en = re.sub(r"<sup[^>]*>.*?</sup>", "", d["translations"][0]["text"])
    V[n] = {"ar": d["text_uthmani"].split(" "), "en": en}

# ---------------- the voice part: (english, english key words, on, tag) ----------------
VOICE = [
    ("If a young man or woman becomes religious,", ["religious"], 0.24, None),
    ("then they become strangers among old friends,", ["strangers"], 2.50, None),
    ("even in their own homes", ["homes"], 6.04, None),
    ("and within their families.", ["families"], 8.22, None),
    ("Ridiculed,", ["Ridiculed"], 9.98, None),
    ("Slandered,", ["Slandered"], 11.34, None),
    ("And mocked,", ["mocked"], 12.64, None),
    ("but it does not harm them,", ["not", "harm"], 14.24, None),
    ("for verily the Prophet ﷺ said:", ["Prophet"], 16.12, None),
    ("“Glad tidings to the Strangers”", ["Glad", "tidings", "Strangers"], 19.32, "SAHIH MUSLIM 145"),
    ("they are patient in the face of harm from offenders,", ["patient"], 20.72, None),
    ("they are the most severe in Strangeness,", ["Strangeness"], 23.34, None),
    ("and they are the true people of Allāh.", ["Allāh"], 25.52, None),
    ("So glad tidings for them in this world", ["glad", "tidings"], 29.10, None),
    ("and glad tidings for them in the hereafter.", ["hereafter"], 31.10, None),
]
# ---------------- the recitation: (verse, arabic word range, english run, arabic key index, english keys, on, off) ----------------
S = {n: F2(s) for n, s in VSRC.items()}
SPLIT = {29: F2(144.68), 31: F2(158.70), 32: F2(164.58), 34: F2(180.54)}
P = [
    (29, (0, 3), "Indeed, those who committed crimes", 2, ["crimes"], S[29] - 0.05, SPLIT[29]),
    (29, (3, 8), "used to laugh at those who believed.", 7, ["laugh", "believed"], SPLIT[29], S[30] - 0.1),
    (30, (0, 4), "And when they passed by them, they would exchange derisive glances.", 3, ["derisive", "glances"], S[30] - 0.05, S[31] - 0.1),
    (31, (0, 4), "And when they returned to their people,", 1, ["returned"], S[31] - 0.05, SPLIT[31]),
    (31, (4, 6), "they would return jesting.", 5, ["jesting"], SPLIT[31], S[32] - 0.1),
    (32, (0, 3), "And when they saw them, they would say,", 1, ["saw"], S[32] - 0.05, SPLIT[32]),
    (32, (3, 6), "\"Indeed, those are truly lost.\"", 5, ["lost"], SPLIT[32], S[33] - 0.1),
    (33, (0, 4), "But they had not been sent as guardians over them.", 3, ["guardians"], S[33] - 0.05, S[34] - 0.1),
    (34, (0, 3), "So Today those who believed", 2, ["believed"], S[34] - 0.05, SPLIT[34]),
    (34, (3, 6), "are laughing at the disbelievers,", 5, ["laughing"], SPLIT[34], S[35] - 0.1),
    (35, (0, 3), "On adorned couches, observing.", 2, ["adorned", "couches", "observing"], S[35] - 0.05, S[36] - 0.1),
    (36, (0, 6), "Have the disbelievers [not] been rewarded [this Day] for what they used to do?", 1, ["rewarded"], S[36] - 0.05, CARD_FROM + 0.1),
]

F = lambda s: int(round(s * FPS))
caps = []
words = lambda e: re.sub(r"[^A-Za-zĀ-ž' ]", " ", e).split()
for i, (e, ek, t0, tag) in enumerate(VOICE):
    t1 = VOICE[i + 1][2] if i + 1 < len(VOICE) else CLIP_END + 0.2
    for w in ek: assert w in words(e), (e, w)
    caps.append({"i": i, "part": "voice", "verse": 0, "ar": "", "en": e, "keys": [], "enKeys": ek, "f0": max(2, F(t0)), "f1": F(t1), "tag": tag})
for v, (a, b), e, key, ek, t0, t1 in P:
    assert e in V[v]["en"], (v, e)
    for w in ek: assert w in words(e), (e, w)
    s = " ".join(V[v]["ar"][a:b]); kw = V[v]["ar"][key]; assert kw in s, (v, kw)
    caps.append({"i": len(caps), "part": "quran", "verse": v, "ar": s, "en": e, "keys": [kw], "enKeys": ek, "f0": F(t0), "f1": F(t1), "tag": None})
for v in range(29, 37):   # every verse's pieces join back into the API text exactly
    runs = [p for p in P if p[0] == v]
    assert " ".join(p[2] for p in runs) == V[v]["en"].strip(), (v, V[v]["en"])
    assert " ".join(" ".join(V[v]["ar"][p[1][0]:p[1][1]]) for p in runs) == " ".join(V[v]["ar"]), v
for a, b in zip(caps, caps[1:]): assert a["f1"] <= b["f0"], (a["i"], b["i"])
tags = [{"verse": v, "t0": round(c["f0"] / FPS, 2), "t1": round(c["f0"] / FPS + 2.6, 2)} for v in range(29, 37) for c in [next(c for c in caps if c["verse"] == v)]]
timing = {"fps": FPS, "length": LENGTH, "speechEnd": SPEECH_END, "clipEnd": CLIP_END, "rec": {"at": REC_AT, "dur": REC_DUR, **SRC},
          "verseStarts": {str(n): S[n] for n in S}, "recEnd": REC_END, "cardFrom": CARD_FROM, "captions": caps, "tags": tags,
          "tagText": "AL-MUTAFFIFIN 83:{v}",
          "cardLines": ["Hadith: Sahih Muslim 145", "Quran 83:29-36", "Recitation: Sheikh Yasser Al-Dossari"]}

# ---------------- the shots (all POV) ----------------
SHOTS = [("mushaf", "forest", 0.0), ("campfire", "camp", 2.5), ("homeDoor", "home", 6.04), ("homeTV", "home", 8.22),
         ("ridicule", "camp", 9.98), ("phone", "home", 11.34), ("street", "road", 12.64), ("steadyForest", "forest", 14.24),
         ("masjidGlimpse", "forest", 16.12), ("windRain", "forest", 20.72), ("emptyPath", "forest", 23.34),
         ("enterMasjid", "masjidIn", 25.52), ("takbir", "masjidIn", 29.10),
         ("masjidExit", "forest", 33.5), ("goldForest", "forest", 37.6), ("birds", "forest", 41.66), ("emptyCamp", "camp", 45.46),
         ("campLeave", "camp", 49.6), ("quietStreet", "road", 53.41), ("forestReturn", "forest", 58.6), ("treeTouch", "forest", 63.91),
         ("meadow", "forest", 69.71), ("sunPath", "forest", 73.0), ("tiltUp", "forest", 76.21)]
TR = {2.5: "dissolve", 6.04: "dissolve", 8.22: "cut", 9.98: "dissolve", 11.34: "dissolve", 12.64: "dissolve", 14.24: "dissolve",
      16.12: "mist", 20.72: "dissolve", 23.34: "mist", 25.52: "dissolve", 29.10: "cut", 33.5: "flare", 37.6: "mist", 41.66: "mist",
      45.46: "dissolve", 49.6: "mist", 53.41: "dissolve", 58.6: "dissolve", 63.91: "mist", 69.71: "mist", 73.0: "mist", 76.21: "mist"}
assert sorted(TR) == [s[2] for s in SHOTS[1:]]
EVENTS = {
    "transitions": [[t, k] for t, k in sorted(TR.items())],
    "closeBook": [1.45, 2.0],       # he closes the mushaf
    "turnBacks": [4.0, 4.7],        # the old friends turn their backs on him
    "pushDoor": [6.35, 7.2],        # his hand pushes the front door open
    "point": [10.15, 11.2],         # a friend points at his thobe; the group laughs
    "buzz": [11.45, 11.85, 12.15],  # the phone buzzes with messages
    "faceDown": [12.3, 12.62],      # he puts it face-down
    "takbir": [29.35, 30.2],        # his hands rise to his ears
    "touch": [65.4, 68.6],          # his hand on the sunlit tree
    "birdsUp": 42.3,                # the birds take off
    "rain": [[0, 0.0], [20.72, 0.0], [22.4, 0.55], [25.5, 0.8], [33.5, 0.0]],
    "wind": [[0, 0.3], [20.4, 0.3], [21.4, 1.0], [23.6, 0.8], [25.5, 0.5], [33.5, 0.15]],
    "dawn": [[0, 0.0], [33.4, 0.0], [33.5, 0.38], [45.0, 0.6], [63.0, 0.85], [80.0, 1.0]],
}
story = {"shots": [{"kind": k, "world": w, "at": t} for k, w, t in SHOTS], "events": EVENTS}
(VDIR / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
(VDIR / "shots.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
lens = [round((SHOTS[i + 1][2] if i + 1 < len(SHOTS) else CARD_FROM) - SHOTS[i][2], 2) for i in range(len(SHOTS))]
print(f"{len(caps)} captions, {len(SHOTS)} shots (lengths {min(lens)}-{max(lens)} s), recitation {REC_AT}-{REC_AT + REC_DUR:.2f} s "
      f"(voice to {REC_END}), length {LENGTH:.2f} s = {round(LENGTH * FPS)} frames")
