"""Timing sheet + shot list for video 010 "Live As You Wish" -> videos/010-live-as-you-wish/timing.json and shots.json

  0 .. 40.3 s    PART 1: a man shouting at a burial (a TikTok sound the channel owner adds in TikTok; NEVER in our file).
                 The guide (public/audio/guide/death_guide.mp4, timing + preview only, its pictures never used) burns in
                 its own captions; ours change on the same frames (frame differencing of the guide's white caption text,
                 out/death/capchg.py), and the three "فإنك ميت" are split on Whisper's word times (each repeat slams in
                 again). He says "توبوا إلى الله" once (38.4-40.3 s); the three pushes land on its three words.
  40.3 s         the shout ends: silence (a ringing in the ears) and slow motion
  44.07 .. 62.03 PART 2: a recitation of At-Tahrim 66:8 (its first words: "يا أيها الذين آمنوا توبوا إلى الله توبة
                 نصوحا", "توبوا إلى الله" recited twice). 40.4-44.0 s is a held tone before the verse (not captioned).
                 The recitation ends 62.03 s; TikTok's outro starts at 62.10 s (cut). Captions: one or two words at a
                 time on the guide's own change frames; text from api.quran.com (quran/66_8.json, text_uthmani +
                 translation 20, Saheeh International).
  CARD           the end card (logo + "Quran 66:8"), 3 s
Run from engine/:  .venv-tts/Scripts/python tools/build_death_timing.py
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
VDIR = HERE.parent.parent / "videos" / "010-live-as-you-wish"
FPS = 30
SHOUT_END = 40.3          # the last shouted word
VOICE_END = 62.03         # the end of the recitation
CLIP_END = 62.05          # the guide is cut here in the preview (TikTok's outro at 62.10 s)
CARD_FROM = 62.0
CARD = 3.0
TAG = (44.0, 50.4)        # "AT-TAHRIM 66:8" while the verse begins

# PART 1 (frame on, frame off (exclusive), Arabic, English, English key words in blood red)
SHOUT = [
    (13, 91, "يا ابن آدم", "O SON OF ADAM", []),
    (91, 174, "عِشْ ما شِئْتَ فإنَّكَ ميِّتٌ", "LIVE AS YOU WISH - FOR YOU WILL SURELY DIE", ["DIE"]),
    (174, 222, "يا ابن آدم", "O SON OF ADAM", []),
    (222, 291, "مهما طال بك العمر", "NO MATTER HOW LONG YOU LIVE", []),
    (292, 340, "ومهما طالت بك الدنيا", "NO MATTER HOW LONG THE DUNYA LASTS", []),
    (355, 424, "فإنك ميت", "YOU WILL DIE", ["DIE"]),
    (424, 481, "فإنك ميت", "YOU WILL DIE", ["DIE"]),
    (481, 527, "فإنك ميت", "YOU WILL DIE", ["DIE"]),
    (546, 594, "ستترك الزوجة", "YOU WILL LEAVE YOUR WIFE", []),
    (594, 646, "وتترك الأولاد", "YOU WILL LEAVE THE CHILDREN", []),
    (646, 728, "وتترك متاع الحياة الدنيا", "AND LEAVE THE PLEASURES OF THIS WORLD", []),
    (728, 788, "وتنزل إلى قبرك", "AND GO DOWN INTO YOUR GRAVE", ["GRAVE"]),
    (788, 844, "فإن عملت خيرًا", "IF YOU DID GOOD", []),
    (844, 943, "كان قبرك روضة من رياض الجنة", "YOUR GRAVE WILL BE A GARDEN OF PARADISE", ["GRAVE"]),
    (943, 1009, "وإن عملت غير ذلك", "AND IF YOU DID OTHERWISE", []),
    (1009, 1112, "كان قبرك حفرة من حفر النار", "YOUR GRAVE WILL BE A PIT OF THE FIRE", ["GRAVE", "FIRE"]),
    (1112, 1162, "أيها الناس", "O PEOPLE", []),
    (1162, 1236, "توبوا إلى الله", "REPENT TO ALLAH", ["REPENT"]),
]
# PART 2: (frame on, frame off, the verse's word numbers (1-based) shown, English)
VERSE = [
    (1322, 1445, [1], "O YOU"),
    (1445, 1477, [2], "WHO HAVE"),
    (1477, 1513, [3], "BELIEVED"),
    (1513, 1567, [4], "REPENT"),
    (1567, 1609, [5, 6], "TO ALLĀH"),
    (1629, 1712, [4], "REPENT"),
    (1712, 1744, [5, 6], "TO ALLĀH"),
    (1744, 1823, [7], "WITH REPENTANCE"),
    (1823, 1860, [7, 8], "WITH SINCERE REPENTANCE"),
]

# the shots: (start s, kind, area, transition INTO this shot)
SHOTS = [
    (0.00, "skyCrash", "grave", "fade"),
    (3.03, "whipFaces", "grave", "whip"),
    (4.60, "fromGrave", "grave", "cut"),
    (5.80, "whirl", "grave", "whip"),
    (7.40, "lifeYoung", "street", "cut"),
    (8.05, "lifeWork", "office", "cut"),
    (8.70, "lifeOld", "house", "cut"),
    (9.30, "snapGrave", "grave", "cut"),
    (9.73, "dunyaFall", "void", "cut"),
    (11.82, "hitAbove", "grave", "cut"),
    (14.14, "hitLower", "grave", "cut"),
    (16.02, "hitSoil", "grave", "cut"),
    (16.79, "crackGlow", "grave", "black"),
    (18.20, "houseBed", "house", "cut"),
    (19.80, "houseShoes", "house", "cut"),
    (20.65, "houseSwing", "house", "cut"),
    (21.53, "riches", "riches", "whip"),
    (24.27, "graveDrop", "grave", "cut"),
    (26.27, "gardenOpen", "grave", "cut"),
    (28.13, "gardenBloom", "grave", "cut"),
    (31.43, "coldPit", "grave", "cut"),
    (33.63, "fire", "grave", "cut"),
    (37.07, "crowd360", "grave", "black"),
    (38.73, "repent", "grave", "cut"),
    (41.00, "lakeWide", "lake", "dissolve"),
    (46.00, "lakeClose", "lake", "dissolve"),
    (50.43, "masjidWalk", "masjid", "dissolve"),
    (54.00, "masjidSujud", "masjid", "dissolve"),
    (57.07, "lampRain", "lamp", "dissolve"),
]
# impacts: (s, weight 1..3); 3 = a flash frame. Every shouted line lands on one; the key words ميت / قبرك / النار hit hardest
IMPACTS = [
    (0.43, 2), (3.03, 2), (4.60, 3), (5.80, 2), (7.40, 1), (9.73, 2), (11.82, 2), (12.86, 3), (14.14, 2), (14.84, 3), (16.02, 2), (16.72, 3),
    (18.20, 2), (19.80, 1), (21.53, 2), (24.27, 2), (25.46, 3), (26.27, 1), (28.62, 2), (31.43, 2), (33.63, 2), (34.12, 3), (36.06, 3),
    (37.07, 2), (38.73, 2), (39.45, 2), (39.95, 3),
]
EVENTS = {
    "blackFlash": [[16.72, 2], [36.93, 4]],      # (s, frames) a cut to black
    "whiteFlash": [4.60, 12.86, 14.84, 25.46, 34.12, 39.95],
    "silence": SHOUT_END,                          # everything stops; a ringing in the ears
    "fireRoar": [33.63, 37.0, 36.06],              # from, to, its peak (النار)
    "crows": [0.6, 5.9, 37.3],
    "pushes": [38.73, 39.45, 39.95],
    "shovel": [16.02, 16.35],
    "heartSlow": [44.2, 46.6],
}


def main():
    shout = []
    for i, (a, b, ar, en, keys) in enumerate(SHOUT):
        assert b > a and (i == 0 or a >= SHOUT[i - 1][1]), i
        for k in keys: assert k in en, (en, k)
        shout.append({"i": i, "ar": ar, "en": en, "keys": keys, "start": round(a / FPS, 3), "end": round(b / FPS, 3), "f0": a, "f1": b})
    v = json.loads((VDIR / "quran" / "66_8.json").read_text(encoding="utf-8"))["verse"]
    words = v["text_uthmani"].split(" ")
    verse = []
    for i, (a, b, ws, en) in enumerate(VERSE):
        assert b > a and (i == 0 or a >= VERSE[i - 1][1]), i
        verse.append({"i": i, "ar": " ".join(words[w - 1] for w in ws), "words": ws, "en": en, "start": round(a / FPS, 3), "end": round(b / FPS, 3), "f0": a, "f1": b})
    length = round(round((CARD_FROM + CARD) * FPS) / FPS, 3)
    out = {"fps": FPS, "shoutEnd": SHOUT_END, "voiceEnd": VOICE_END, "clipEnd": CLIP_END, "cardFrom": CARD_FROM, "length": length, "tag": TAG,
           "tagText": "AT-TAHRIM 66:8", "cardText": "Quran 66:8", "verseKey": v["verse_key"], "shout": shout, "verse": verse,
           "verseUsed": " ".join(words[:8]), "translationUsed": "O you who have believed, repent to Allāh with sincere repentance."}
    (VDIR / "timing.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    shots = {"shots": [{"at": a, "kind": k, "world": w, "into": tr} for a, k, w, tr in SHOTS],
             "events": {**EVENTS, "impacts": IMPACTS, "transitions": [[a, tr] for a, _, _, tr in SHOTS[1:]]}}
    (VDIR / "shots.json").write_text(json.dumps(shots, indent=1), encoding="utf-8")
    print(f"length {length:.2f} s ({round(length * FPS)} frames); {len(shout)} shouted + {len(verse)} verse captions; {len(SHOTS)} shots; card from {CARD_FROM}")
    print("verse words used:", out["verseUsed"])


if __name__ == "__main__":
    main()
