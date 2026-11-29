// Video 009, "The Poor One": a sung poem by Ibn Taymiyyah (d. 728 AH) - "I am the poor one in need of the Lord of the
// heavens" - a TikTok sound added in TikTok (NOT in our file), over the story of a man who thought he could do it alone
// (sets/wilds.ts, plus the hospital and the old city). Picture: timeline.ts, life.ts, Overlay.tsx; timing:
// videos/009-the-poor-one/timing.json; sound: public/audio/faqir_mix.wav (tools/mix_faqir.py: sound design only).
import React from "react";
import { Freeze, getInputProps, useCurrentFrame } from "remotion";
import { StoryPlayer } from "../../story/StoryPlayer";
import type { StoryFilm } from "../../story/story";
import { FPS, FRAMES, shotAt, accentAt, fxAt } from "./timeline";
import { Overlay } from "./Overlay";
import { buildLife } from "./life";

const FILM: StoryFilm = { frames: FRAMES, fps: FPS, frameAt: (f) => shotAt(f).frame, irises: [], whips: [], accentAt, fxAt, Overlay, audio: "audio/faqir_mix.wav",
  sets: ["wilds", "hospital", "city"], life: buildLife, grainAmount: 0.04 };
export { FRAMES as FAQIR_FRAMES, FPS as FAQIR_FPS };
export const Faqir: React.FC = () => <StoryPlayer film={FILM} />;
/** preview only: frame i shows frame samples[i] (props {"samples": [...]}); render with --frames=0-<n-1> */
export const FaqirSamples: React.FC<{ samples?: number[] }> = ({ samples }) => {
  const i = useCurrentFrame(), s = samples ?? (getInputProps() as { samples?: number[] }).samples ?? [0];
  return <Freeze frame={s[Math.min(i, s.length - 1)]}><StoryPlayer film={{ ...FILM, audio: undefined }} /></Freeze>;
};
