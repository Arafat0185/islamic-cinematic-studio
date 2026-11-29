"""Timing sheet + shot list for video 009 "The Poor One" -> videos/009-the-poor-one/timing.json and shots.json

  0 .. VOICE_END   a sung Arabic poem (a TikTok sound the channel owner adds in TikTok; NEVER in our file). The guide
                   (public/audio/guide/faqir_guide.mp4, timing + preview only, its pictures never used) burns in its own
                   captions: 12 chunks (each verse-half, the first and last verses split in two). Our captions change on
                   the same frames (the first frame of each guide caption's fade-in .. the frame its fade-out ends),
                   found by frame differencing of the guide's white caption text (tools in the 008 QA, same method).
                   The singing ends ~49.0 s (the last fresh note); its echo tail fades out by ~58.3 s; TikTok's outro
                   starts at 58.37 s (cut).
  the poem         Ibn Taymiyyah (d. 728 AH), quoted by Ibn al-Qayyim, Madarij as-Salikin 1/520-521 ("he sent me, near the
                   end of his life, a treatise on tafsir in his own hand, and on its back verses in his hand of his own
                   composition"). The text sung (and captioned, as the channel owner gave it) has small variants from
                   that print; see references.yaml.
  CARD             the end card (logo + the last line + the attribution), 4 s
Run from engine/:  .venv-tts/Scripts/python tools/build_faqir_timing.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
VDIR = HERE.parent.parent / "videos" / "009-the-poor-one"
FPS = 30
VOICE_END = 49.0          # the last sung note; the guide's echo tail runs on (quiet) to ~58.3 s
CLIP_END = 58.3           # the guide is cut here in the preview (TikTok's outro at 58.37 s)
CARD_FROM = 58.0
CARD = 4.0
TAG = (0.2, 6.3)          # the attribution tag while the first verse is on screen

# (frame on, frame off (exclusive), Arabic, English, Arabic key words in amber)
CAPS = [
    (4, 96, "أنا الفقير إلى", "I am the poor one in need", ["الفقير"]),
    (105, 191, "رب السماوات", "of the Lord of the heavens.", ["رب"]),
    (201, 378, "أنا المسكين في مجموع حالاتي", "I am the wretched one in all my states.", ["المسكين"]),
    (387, 566, "أنا الظلوم لنفسي وهي ظالمتي", "I have wronged myself, and my self wrongs me.", ["الظلوم"]),
    (575, 660, "والخير إن يأتنا", "And good, if it comes to us,", ["والخير"]),
    (669, 750, "من عنده يأتي", "comes from Him.", ["عنده"]),
    (759, 939, "لا أستطيع لنفسي جلب منفعة", "I cannot bring any benefit to myself,", ["لا أستطيع"]),
    (949, 1123, "ولا عن النفس في دفع المضرات", "nor ward off harm from myself.", ["المضرات"]),
    (1132, 1214, "وليس لي دونه", "I have no lord besides Him", ["دونه"]),
    (1223, 1307, "مولى يدبرني", "to govern my affairs,", ["مولى"]),
    (1316, 1401, "ولا شفيع إلى", "and no intercessor before", ["شفيع"]),
    (1410, 1732, "رب البريات", "the Lord of all creation.", ["رب البريات"]),
]

# the shots: (start s, kind, area/set, transition INTO this shot)
SHOTS = [
    (0.00, "skyDive", "cliff", "fade"),
    (3.40, "duaRise", "cliff", "cut"),
    (6.70, "mHospital", "hospital", "whip"),
    (8.20, "mDesk", "room", "match"),
    (9.60, "mRain", "city", "match"),
    (11.10, "mCrowd", "city", "match"),
    (12.90, "window", "room", "whip"),
    (15.00, "shadow", "room", "cut"),
    (17.00, "phone", "room", "cut"),
    (19.17, "earthRain", "earth", "whip"),
    (21.00, "sprouts", "earth", "cut"),
    (22.30, "lightBreak", "earth", "cut"),
    (23.70, "doorOpen", "alley", "whip"),
    (25.30, "boulderPush", "mountain", "whip"),
    (27.50, "boulderSlip", "mountain", "cut"),
    (29.30, "fruitReach", "mountain", "cut"),
    (31.63, "stormWall", "dunes", "whip"),
    (33.60, "armRaise", "dunes", "cut"),
    (35.40, "umbrellaGone", "dunes", "cut"),
    (37.73, "stormPass", "dunes", "dissolve"),
    (39.80, "crossroads", "dunes", "cut"),
    (41.80, "lookUp", "dunes", "cut"),
    (43.87, "matLay", "dunes", "whip"),
    (46.20, "sujud", "dunes", "dissolve"),
    (49.40, "craneAway", "dunes", "cut"),
    (53.60, "stars", "dunes", "dissolve"),
]
EVENTS = {
    "duaUp": [3.9, 6.2],        # his hands rising in du'a
    "slip": 28.35,              # his foot slips on the path
    "release": 36.05,           # the wind rips the umbrella away
    "doorOpen": [24.0, 25.2],
    "thunder": [19.4, 20.6, 32.4, 34.6],
    "matDown": [44.3, 45.8],    # the mat unrolls
    "sujudDown": 46.4,
    "swell": [6.7, 31.63, 47.0],
}


def main():
    caps = []
    for i, (a, b, ar, en, keys) in enumerate(CAPS):
        assert b > a and (i == 0 or a > CAPS[i - 1][1]), i
        for k in keys: assert k in ar, (ar, k)
        caps.append({"i": i, "ar": ar, "en": en, "keys": keys, "start": round(a / FPS, 3), "end": round(b / FPS, 3), "f0": a, "f1": b})
    length = round(round((CARD_FROM + CARD) * FPS) / FPS, 3)
    out = {"fps": FPS, "voiceEnd": VOICE_END, "clipEnd": CLIP_END, "cardFrom": CARD_FROM, "length": length, "tag": TAG,
           "tagText": "IBN TAYMIYYAH (d. 728 AH)", "cardAr": "أنا الفقير إلى رب البريات", "cardBy": "Ibn Taymiyyah (d. 728 AH)", "captions": caps}
    (VDIR / "timing.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    shots = {"shots": [{"at": a, "kind": k, "world": w, "into": tr} for a, k, w, tr in SHOTS],
             "events": {**EVENTS, "transitions": [[a, tr] for a, _, _, tr in SHOTS[1:]]}}
    (VDIR / "shots.json").write_text(json.dumps(shots, indent=1), encoding="utf-8")
    print(f"length {length:.2f} s ({round(length * FPS)} frames); {len(caps)} captions; {len(SHOTS)} shots; card from {CARD_FROM}")


if __name__ == "__main__":
    main()
