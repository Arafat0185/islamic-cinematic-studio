// Video 011, "Close Friends": Surat Az-Zukhruf 43:67-71 recited - a TikTok sound added in TikTok (NOT in our file) -
// over "two kinds of friends" (sets/friends.ts). Picture: timeline.ts, life.ts, Overlay.tsx; timing:
// videos/011-close-friends/timing.json; sound: public/audio/friends_mix.wav (tools/mix_friends.py: sound design only).
import React from "react";
import { Freeze, getInputProps, useCurrentFrame } from "remotion";
import { StoryPlayer } from "../../story/StoryPlayer";
import type { StoryFilm } from "../../story/story";
import { FPS, FRAMES, shotAt, accentAt, fxAt } from "./timeline";
import { Overlay } from "./Overlay";
import { buildLife } from "./life";

const FILM: StoryFilm = { frames: FRAMES, fps: FPS, frameAt: (f) => shotAt(f).frame, irises: [], whips: [], accentAt, fxAt, Overlay, audio: "audio/friends_mix.wav",
  sets: ["friends"], life: buildLife, grainAmount: 0.035 };
export { FRAMES as FRIENDS_FRAMES, FPS as FRIENDS_FPS };
export const Friends: React.FC = () => <StoryPlayer film={FILM} />;
/** preview only: frame i shows frame samples[i] (props {"samples": [...]}); render with --frames=0-<n-1> */
export const FriendsSamples: React.FC<{ samples?: number[] }> = ({ samples }) => {
  const i = useCurrentFrame(), s = samples ?? (getInputProps() as { samples?: number[] }).samples ?? [0];
  return <Freeze frame={s[Math.min(i, s.length - 1)]}><StoryPlayer film={{ ...FILM, audio: undefined }} /></Freeze>;
};
