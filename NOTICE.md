# Notices and credits

This project is MIT-licensed (see [LICENSE](LICENSE)). It builds on the open-source work listed below.

## Claude Animated Shorts

- Project: **Claude Animated Shorts**, https://github.com/mromidev/claude-animated-shorts
- Copyright (c) 2026 Mr omi
- Licence: MIT (full text below)

How this repo uses it:

- **`engine/src/`** reuses parts of that project's `templates/bridge/` engine. Each copied file starts with a comment
  naming its source file, this copyright line, and what was changed:
  - `draw/toon.ts` (the Pen drawing tool and colour helpers) and `draw/paint.ts` (canvas-texture helpers)
  - `render/shade.ts`, `render/cardshade.ts`, `render/card.ts` (from `cast.ts`), `render/ink.ts`,
    `render/lensblur.ts`, `render/grade.ts`
  - `camera/ease.ts` (easing and camera helpers from `story.ts`)
- [`engine/src/characters/traveller.ts`](engine/src/characters/traveller.ts) (The Traveller) is our own character
  design, drawn with that project's `Pen` toolkit (`engine/src/draw/toon.ts`).
- The reference images [`traveller_v7.png`](characters/traveller/traveller_v7.png) and
  [`traveller_v7_head.png`](characters/traveller/traveller_v7_head.png) were rendered with that project's bridge-short
  template (Remotion + three.js). `traveller_v7.png` shows its bridge scene, town and soldier characters around The
  Traveller.

### MIT License (Claude Animated Shorts)

```
MIT License

Copyright (c) 2026 Mr omi

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files
(the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify,
merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR
IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

Also copied from Claude Animated Shorts (MIT): `engine/tools/short_qa.py` (from `templates/scripts/short_qa.py`, adapted
to use Remotion's bundled ffmpeg and to skip intended dark spans).

## Recitation audio (video 002, "The Last Request")

`engine/public/audio/recitation/recitation_63_10-11.m4a`: Surat Al-Munafiqun 63:10-11 (47.7 s, with its own echo),
taken from a TikTok upload by @islamthetruth100 (supplied by the channel owner, 2026-11-20). The reciter is not
confirmed, so the end card does not name one. Used unchanged (level only) inside the video's own sound track. The audio
file is never committed (engine/public/audio/ is git-ignored).

## Recitation and template (video 003, "The Sirat")

`engine/public/audio/guide/sirat_recitation.mp4`: Sheikh Yasser Al-Dossari, Surat Maryam 19:66-72 (a Taraweeh recording),
a TikTok sound supplied by the channel owner (2026-11-21). It IS in our video's sound track (level only, unchanged
otherwise): from its 0:00, cut in the breath after 19:72 (110.2 s) so nothing of 19:73 is heard; the echo that fades out
under the end card is made by our mix from the last second of the recitation, not taken from the recording. `engine/public/audio/guide/sirat_guide.mp4` (a TikTok video) was used only as a template for the order, pacing
and shot types; none of its pictures, text or sound are used. Neither file is ever committed (engine/public/audio/ is
git-ignored).

## Narration (video 004, "The Man Who Never Rested")

`engine/public/audio/guide/rest_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-21) is used only as a
timing guide: its narration is a TikTok sound the channel owner adds in TikTok, and it is mixed only into the local check
file `The_Man_Who_Never_Rested_PREVIEW.mp4`. Its pictures are never used. Our own file carries only our sound design.
The guide is never committed (engine/public/audio/ is git-ignored). No background vocals file is used.

## Recitation and voice clip (video 005, "The Dunya")

`engine/public/audio/recitation/dossari_057022.mp3`, `dossari_057023.mp3`: Sheikh Yasser Al-Dossari, Surat Al-Hadid 57:22
and 57:23, downloaded from everyayah.com (https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/, 2026-11-25). They ARE
in our video's sound track: joined with a 0.6 s gap, level only (-14 LUFS), the last reverb tail faded out under the end
card. `engine/public/audio/guide/dunya_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-25) is used
only for timing and the local check file `The_Dunya_PREVIEW.mp4`: its Arabic voice clip is a TikTok sound the channel
owner adds in TikTok, and its pictures are never used. None of these files is ever committed (engine/public/audio/ is
git-ignored).
## Recitation and talk (video 006, "Hold On To This")

`engine/public/audio/recitation/dossari_013028.mp3`, `dossari_013029.mp3`: Sheikh Yasser Al-Dossari, Surat Ar-Ra'd 13:28
and 13:29, downloaded from everyayah.com (https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/, 2026-11-26). They ARE in
our video's sound track: joined with a 0.3 s gap, level only (-14 LUFS), the last tail faded out under the end card.
`engine/public/audio/guide/deen_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-26) is used only for
timing and the local check file `Hold_On_To_This_PREVIEW.mp4`: its Arabic talk is a TikTok sound the channel owner adds
in TikTok, and its pictures are never used. None of these files is ever committed (engine/public/audio/ is git-ignored).

## Talk (video 007, "The Lesson")

`engine/public/audio/guide/lesson_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-27; watermark
@serverofdeen) is used only for timing and the local check file `The_Lesson_PREVIEW.mp4`: its Arabic talk is a TikTok
sound the channel owner adds in TikTok, and its pictures are never used. Our sound track is our own sound design (no
recitation, no music). The guide is never committed (engine/public/audio/ is git-ignored).

## Narration (video 008, "The Prison")

`engine/public/audio/guide/prison_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-28; watermark
@ahmed_50s) is used only for timing, for its caption wording, and for the local check file `The_Prison_PREVIEW.mp4`:
its Arabic narration is a TikTok sound the channel owner adds in TikTok, and its pictures are never used. Our sound track
is our own sound design (no music). The guide is never committed (engine/public/audio/ is git-ignored).
The caption font Poppins (SIL Open Font License 1.1) is installed from npm (@fontsource/poppins).

## Nasheed (video 009, "The Poor One")

`engine/public/audio/guide/faqir_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-29; watermark
@ajnadmediafoundat) is used only for timing (its caption-change frames) and for the local check file
`The_Poor_One_PREVIEW.mp4`: its sung Arabic poem is a TikTok sound the channel owner adds in TikTok, and its pictures are
never used. The poem is Ibn Taymiyyah's (d. 728 AH; Ibn al-Qayyim, Madarij as-Salikin 1/520-521). Our sound track is our
own sound design (no music). The guide is never committed (engine/public/audio/ is git-ignored).

## Shouting and recitation (video 010, "Live As You Wish")

`engine/public/audio/guide/death_guide.mp4` (a TikTok video supplied by the channel owner, 2026-11-30) is used only for
timing (its caption-change frames and Whisper word times) and for the local check file `Live_As_You_Wish_PREVIEW.mp4`:
its sound (a man shouting at a burial, then a recitation of At-Tahrim 66:8) is a TikTok sound the channel owner adds in
TikTok, and its pictures (real people) are never used. The verse text and translation come from api.quran.com
(Saheeh International; `videos/010-live-as-you-wish/quran/66_8.json`). Our sound track is our own sound design (no
music). The guide is never committed (engine/public/audio/ is git-ignored).
