// Video 012, "Leave It To Time": an Arabic voice (a TikTok sound added in TikTok, NOT in our file) then Sheikh Yasser
// Al-Dossari's recitation of Ash-Sharh 94:5-8 (in our file), over "the drive home" (sets/peace.ts). Picture: timeline.ts,
// life.ts, Overlay.tsx; timing: videos/012-leave-it-to-time/timing.json; sound: public/audio/peace_mix.wav
// (tools/mix_peace.py: the recitation + sound design).
import React from "react";
import { Freeze, getInputProps, useCurrentFrame } from "remotion";
import { StoryPlayer } from "../../story/StoryPlayer";
import type { StoryFilm } from "../../story/story";
import { FPS, FRAMES, shotAt, accentAt, fxAt } from "./timeline";
import { Overlay } from "./Overlay";
import { buildLife } from "./life";

const FILM: StoryFilm = { frames: FRAMES, fps: FPS, frameAt: (f) => shotAt(f).frame, irises: [], whips: [], accentAt, fxAt, Overlay, audio: "audio/peace_mix.wav",
  sets: ["peace"], life: buildLife, grainAmount: 0.04 };
export { FRAMES as PEACE_FRAMES, FPS as PEACE_FPS };
export const Peace: React.FC = () => <StoryPlayer film={FILM} />;
/** preview only: frame i shows frame samples[i] (props {"samples": [...]}); render with --frames=0-<n-1> */
export const PeaceSamples: React.FC<{ samples?: number[] }> = ({ samples }) => {
  const i = useCurrentFrame(), s = samples ?? (getInputProps() as { samples?: number[] }).samples ?? [0];
  return <Freeze frame={s[Math.min(i, s.length - 1)]}><StoryPlayer film={{ ...FILM, audio: undefined }} /></Freeze>;
};
