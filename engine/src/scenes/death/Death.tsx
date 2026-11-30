// Video 010, "Live As You Wish": a man shouting at a burial, then a recitation of At-Tahrim 66:8 - a TikTok sound added
// in TikTok (NOT in our file) - over a cold graveyard, a crowd round an open grave, an empty house, a table of riches,
// the grave's darkness, a garden of light and a pit of fire; then a grey lake, a masjid at night, a lamp in the rain
// (sets/burial.ts, plus the street and the office for his life flashing past). Picture: timeline.ts, life.ts,
// Overlay.tsx; timing: videos/010-live-as-you-wish/timing.json; sound: public/audio/death_mix.wav (tools/mix_death.py).
import React from "react";
import { Freeze, getInputProps, useCurrentFrame } from "remotion";
import { StoryPlayer } from "../../story/StoryPlayer";
import type { StoryFilm } from "../../story/story";
import { FPS, FRAMES, shotAt, accentAt, fxAt } from "./timeline";
import { Overlay } from "./Overlay";
import { buildLife } from "./life";

const FILM: StoryFilm = { frames: FRAMES, fps: FPS, frameAt: (f) => shotAt(f).frame, irises: [], whips: [], accentAt, fxAt, Overlay, audio: "audio/death_mix.wav",
  sets: ["burial", "street", "office"], life: buildLife, grainAmount: 0.085 };
export { FRAMES as DEATH_FRAMES, FPS as DEATH_FPS };
export const Death: React.FC = () => <StoryPlayer film={FILM} />;
/** preview only: frame i shows frame samples[i] (props {"samples": [...]}); render with --frames=0-<n-1> */
export const DeathSamples: React.FC<{ samples?: number[] }> = ({ samples }) => {
  const i = useCurrentFrame(), s = samples ?? (getInputProps() as { samples?: number[] }).samples ?? [0];
  return <Freeze frame={s[Math.min(i, s.length - 1)]}><StoryPlayer film={{ ...FILM, audio: undefined }} /></Freeze>;
};
