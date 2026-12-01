"""Timing for video 011 "Close Friends": Az-Zukhruf 43:67-71 recited (a TikTok sound the channel owner adds in TikTok,
NOT in our file). The guide (public/audio/guide/friends_guide.mp4) gives the timing only.

How the times were found (engine/out/friends/):
  - the guide's own caption-change frames (frame differencing in its caption band, capchg.py), 30 fps
  - the recitation's edges from its loudness: the voice starts ~0.30 s and dies away by 57.25 s; TikTok's outro chime
    starts at 57.30 s (cut)
  - the reciter repeats two parts: "Al-akhilla'u ... 'aduww" (twice) and "Udkhulu al-jannah ... tuhbarun" (twice);
    every repeat is captioned as recited
The Arabic and English come from api.quran.com (verses/by_key, text_uthmani + translation 20, Saheeh International),
saved raw in videos/011-close-friends/quran/43_<n>.json; each caption is a run of whole words cut from text_uthmani and
the matching run of the translation, never typed by hand.
Writes videos/011-close-friends/timing.json and shots.json.  Run from engine/:  .venv-tts/Scripts/python tools/build_friends_timing.py
"""
import json, re
from pathlib import Path

VDIR = Path(__file__).resolve().parent.parent.parent / "videos" / "011-close-friends"
FPS = 30
VOICE_END, CLIP_END, CARD_FROM, CARD = 57.25, 57.27, 57.3, 4.0
LENGTH = round((CARD_FROM + CARD) * FPS + 1) / FPS          # 1840 frames = 61.33 s (over 60 s)

V = {}
for n in range(67, 72):
    d = json.loads((VDIR / "quran" / f"43_{n}.json").read_text(encoding="utf-8"))["verse"]
    en = re.sub(r"<sup[^>]*>.*?</sup>", "", d["translations"][0]["text"])          # drop the footnote marker
    V[n] = {"ar": d["text_uthmani"].split(" "), "en": en}

def ar(v, a, b): return " ".join(V[v]["ar"][a:b])
def en(v, s):
    assert s in V[v]["en"], (v, s); return s

# (verse, arabic word range, english run (checked to be in the API text), index of the arabic key word in the verse, english key words)
# English runs split the API translation at its own commas; together each verse's runs give its whole translation.
P = {
    "67a": (67, (0, 1), "Close friends,", 0, ["friends"]),
    "67b": (67, (1, 5), "that Day, will be enemies to each other,", 4, ["enemies"]),
    "67c": (67, (5, 7), "except for the righteous", 6, ["righteous"]),
    "68a": (68, (0, 5), "[To whom Allāh will say], \"O My servants, no fear will there be concerning you this Day,", 2, ["fear"]),
    "68b": (68, (5, 8), "nor will you grieve,", 7, ["grieve"]),
    "69": (69, (0, 5), "[You] who believed in Our verses and were Muslims.", 4, ["Muslims"]),
    "70a": (70, (0, 2), "Enter Paradise,", 1, ["Paradise"]),
    "70b": (70, (2, 5), "you and your kinds, delighted.\"", 4, ["delighted"]),
    "71a": (71, (0, 7), "Circulated among them will be plates and vessels of gold.", 4, ["gold"]),
    "71b": (71, (7, 14), "And therein is whatever the souls desire and [what] delights the eyes,", 9, ["desire"]),
    "71c": (71, (14, 17), "and you will abide therein eternally.", 16, ["eternally"]),
}
# the guide's caption frames (30 fps): on, off
ORDER = [("67a", 8, 86), ("67b", 86, 205), ("67a", 214, 277), ("67b", 277, 388), ("67c", 388, 451), ("68a", 459, 563), ("68b", 563, 691),
         ("69", 697, 854), ("70a", 861, 916), ("70b", 916, 1060), ("70a", 1067, 1122), ("70b", 1122, 1259), ("71a", 1267, 1458),
         ("71b", 1466, 1625), ("71c", 1630, 1718)]

caps = []
for i, (k, f0, f1) in enumerate(ORDER):
    v, (a, b), e, key, ekeys = P[k]
    s = ar(v, a, b); key = V[v]["ar"][key]; assert key in s, (k, key)
    caps.append({"i": i, "id": k, "verse": v, "ar": s, "en": en(v, e), "keys": [key], "enKeys": ekeys, "f0": f0, "f1": f1})
# every verse's English runs, joined, must give the API translation (nothing dropped or invented)
for v in range(67, 72):
    runs = [P[k][2] for k in P if P[k][0] == v]
    assert " ".join(runs).replace("  ", " ") == V[v]["en"].strip(), (v, " ".join(runs), V[v]["en"])
    assert " ".join(ar(v, *P[k][1]) for k in P if P[k][0] == v) == " ".join(V[v]["ar"]), v
# the verse tag: shown for the first seconds of each verse
tags = []
for v in range(67, 72):
    c = next(c for c in caps if c["verse"] == v); tags.append({"verse": v, "t0": round(c["f0"] / FPS, 2), "t1": round(c["f0"] / FPS + 3.6, 2)})

timing = {"fps": FPS, "length": LENGTH, "voiceStart": 0.30, "voiceEnd": VOICE_END, "clipEnd": CLIP_END, "cardFrom": CARD_FROM,
          "captions": caps, "tags": tags, "tagText": "AZ-ZUKHRUF 43:{v}", "cardText": "Quran 43:67-71"}

# ---------------- the shots: a new one every ~2.5-4 s ----------------
SHOTS = [("roofGlide", "road", 0.0), ("groupOrbit", "road", 2.87), ("lampLow", "road", 5.7), ("turnBacks", "road", 8.4), ("walkOff", "road", 10.9),
         ("handShoulder", "road", 12.93), ("roadWalk", "road", 15.6), ("benchWide", "field", 18.3), ("benchClose", "field", 20.8),
         ("masjidRow", "masjid", 23.23), ("masjidSujud", "masjid", 25.8), ("doorOut", "sunrise", 28.47), ("sunTrees", "sunrise", 31.4),
         ("craneUp", "sunrise", 34.6), ("sunWalk", "sunrise", 38.4), ("snowForest", "snow", 41.97), ("trainDolly", "snow", 45.0),
         ("teaPour", "room", 48.6), ("teaGather", "room", 51.4), ("pullBack", "night", 54.17)]
TRANSITIONS = [[2.87, "match"], [5.7, "dissolve"], [8.4, "match"], [10.9, "dissolve"], [12.93, "dissolve"], [15.6, "match"], [18.3, "sky"],
               [20.8, "dissolve"], [23.23, "dissolve"], [25.8, "match"], [28.47, "leak"], [31.4, "leak"], [34.6, "match"], [38.4, "dissolve"],
               [41.97, "sky"], [45.0, "dissolve"], [48.6, "leak"], [51.4, "match"], [54.17, "sky"]]
EVENTS = {"transitions": TRANSITIONS, "laugh": [3.0, 8.4], "turn": [8.9, 9.9], "lampFlicker": [11.7, 12.75], "hand": [14.3, 14.9],
          "swell": [28.7, 35.57], "trainPass": [45.0, 48.6], "pour": [49.0, 51.0], "qiyamToRuku": 24.55, "sujudRise": 27.45}
story = {"shots": [{"kind": k, "world": w, "at": t} for k, w, t in SHOTS], "events": EVENTS}
(VDIR / "timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=1), encoding="utf-8")
(VDIR / "shots.json").write_text(json.dumps(story, ensure_ascii=False, indent=1), encoding="utf-8")
lens = [round((SHOTS[i + 1][2] if i + 1 < len(SHOTS) else CARD_FROM) - SHOTS[i][2], 2) for i in range(len(SHOTS))]
print(f"{len(caps)} captions, {len(SHOTS)} shots (lengths {min(lens)}-{max(lens)} s), length {LENGTH:.2f} s = {round(LENGTH * FPS)} frames")
