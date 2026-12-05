// Video 013, "The Strangers": a full POV film. An English voice (a TikTok sound added in TikTok, NOT in our file), then
// Sheikh Yasser Al-Dossari's recitation of Al-Mutaffifin 83:29-36 (in our file, one continuous cut). Picture:
// timeline.ts (the POV camera), sets/strangers.ts + sets/friends.ts (the masjid, the street), life.ts, hands.tsx,
// Overlay.tsx; timing: videos/013-strangers/timing.json; sound: public/audio/strangers_mix.wav (tools/mix_strangers.py).
import React from "react";
import { Freeze, getInputProps, useCurrentFrame } from "remotion";
import { StoryPlayer } from "../../story/StoryPlayer";
import type { StoryFilm } from "../../story/story";
import { FPS, FRAMES, shotAt, accentAt, fxAt } from "./timeline";
import { Overlay } from "./Overlay";
import { buildLife } from "./life";

const FILM: StoryFilm = { frames: FRAMES, fps: FPS, frameAt: (f) => shotAt(f).frame, irises: [], whips: [], accentAt, fxAt, Overlay, audio: "audio/strangers_mix.wav",
  sets: ["strangers", "friends"], life: buildLife, grainAmount: 0.045 };
export { FRAMES as STRANGERS_FRAMES, FPS as STRANGERS_FPS };
export const Strangers: React.FC = () => <StoryPlayer film={FILM} />;
/** preview only: frame i shows frame samples[i] (props {"samples": [...]}); render with --frames=0-<n-1> */
export const StrangersSamples: React.FC<{ samples?: number[] }> = ({ samples }) => {
  const i = useCurrentFrame(), s = samples ?? (getInputProps() as { samples?: number[] }).samples ?? [0];
  return <Freeze frame={s[Math.min(i, s.length - 1)]}><StoryPlayer film={{ ...FILM, audio: undefined }} /></Freeze>;
};
