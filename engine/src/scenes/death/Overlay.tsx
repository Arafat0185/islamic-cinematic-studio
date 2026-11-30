// The 2D layer of video 010 "Live As You Wish":
//  - PART 1, the shouted lines: each SLAMS in on its impact, centred a little below the middle: the Arabic huge (Amiri
//    Bold 70, white), the English under it in bold caps (Inter Black 30, white, the key words DIE / GRAVE / FIRE /
//    REPENT in blood red); a scale punch + a shake on entry; it snaps out on the cut. The last one ("REPENT TO ALLAH")
//    drifts out slowly in the silence. On the guide's own caption frames (timing.json "shout").
//  - PART 2, the recitation (At-Tahrim 66:8): calm word-by-word captions - one or two words of the verse (Amiri 60) with
//    the English in small spaced caps, soft fades, no shake; a small "AT-TAHRIM 66:8" tag
//  - flash frames to black (max 4 frames) on the biggest hits; a quick fade in from black; slow dissolves in part 2
//  - the end card: the logo on black + "Quran 66:8"
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { smooth } from "../../camera/ease";
import { FONT, useFonts } from "../../text/fonts";
import { FPS, FRAMES, CARD_FROM, TRANSITIONS, CHARACTER_SHOTS, EV, shotOf, pitchAt } from "./timeline";
import TIMING from "../../../../videos/010-live-as-you-wish/timing.json";

const W = 1080, H = 1920, RED = "#D4142A", LOGO = "brand/logo/traveller_logo_transparent.svg";
type Shout = { i: number; ar: string; en: string; keys: string[]; f0: number; f1: number };
type Verse = { i: number; ar: string; en: string; f0: number; f1: number };
const SHOUT = TIMING.shout as Shout[], VERSE = TIMING.verse as Verse[];
const TAG = [Math.round(TIMING.tag[0] * FPS), Math.round(TIMING.tag[1] * FPS)];
const BLACK = (EV.blackFlash as [number, number][]).map(([t, n]) => [Math.round(t * FPS), n]);
const fr = (x: number) => x - Math.floor(x);
const jit = (s: number) => fr(Math.sin(s * 91.7) * 43758.5) - 0.5;

/** English caps with the key words in blood red */
const EnLine: React.FC<{ s: string; keys: string[] }> = ({ s, keys }) => (
  <>{s.split(" ").map((w, i) => { const hot = keys.some((k) => w.replace(/[^A-Z]/g, "") === k);
    return <span key={i} style={hot ? { color: RED, textShadow: "0 0 18px rgba(212,20,42,0.6), 0 3px 8px rgba(0,0,0,0.9)" } : undefined}>{w}{" "}</span>; })}</>
);
const ShoutCap: React.FC<{ c: Shout; f: number }> = ({ c, f }) => {
  const d = f - c.f0, last = c.i === SHOUT.length - 1;
  const punch = d < 5 ? 1.38 - 0.38 * smooth(d / 4) : 1, shake = d < 10 ? (10 - d) * 1.6 : 0;
  const out = last ? 1 - smooth((f - (c.f1 - 26)) / 26) : 1, drift = last ? Math.max(0, f - (c.f1 - 26)) * 0.6 : 0;
  const op = (d < 1 ? 0.7 : 1) * out;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 0.585 * H, transform: `translate(${shake * jit(f)}px, ${shake * jit(f + 7) - 50 - drift}px) scale(${punch})`, transformOrigin: "50% 0%", opacity: op, textAlign: "center" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: -50, height: 270, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)" }} />
      <div dir="rtl" style={{ position: "relative", padding: "0 50px", fontFamily: FONT.arabic, fontWeight: 700, fontSize: 70, lineHeight: 1.45, color: "#FFFFFF", textShadow: "0 4px 14px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)" }}>{c.ar}</div>
      <div style={{ position: "relative", padding: "0 60px", marginTop: 8, fontFamily: FONT.caption, fontWeight: 900, fontSize: 30, lineHeight: 1.3, letterSpacing: "0.04em", color: "#FFFFFF", textShadow: "0 3px 10px rgba(0,0,0,0.9)" }}><EnLine s={c.en} keys={c.keys} /></div>
    </div>
  );
};
const VerseCap: React.FC<{ c: Verse; f: number; next?: Verse }> = ({ c, f }) => {
  const k = Math.min(smooth((f - c.f0 + 1) / 9), 1 - smooth((f - c.f1 + 7) / 7));
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 0.52 * H, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 8}px)` }}>
      <div style={{ position: "absolute", left: 140, right: 140, top: -40, height: 230, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.38), rgba(0,0,0,0) 70%)" }} />
      <div dir="rtl" style={{ position: "relative", fontFamily: FONT.arabic, fontWeight: 400, fontSize: 60, lineHeight: 1.6, color: "#FFFFFF", textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>{c.ar}</div>
      <div style={{ position: "relative", marginTop: 6, fontFamily: FONT.caption, fontWeight: 600, fontSize: 20, letterSpacing: "0.32em", color: "rgba(255,255,255,0.88)", textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>{c.en}</div>
    </div>
  );
};
const Tag: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.min(smooth((f - TAG[0]) / 15), 1 - smooth((f - TAG[1] + 15) / 15)); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 0, width: W, top: 0.52 * H - 120, textAlign: "center", opacity: 0.85 * k }}>
    <span style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 18, letterSpacing: "0.34em", color: "#E9E2D2", padding: "8px 20px", border: "1.5px solid rgba(233,226,210,0.55)", borderRadius: 999, background: "rgba(10,12,14,0.35)" }}>{TIMING.tagText}</span></div>;
};
/** the fade in, the cuts to black, the slow dissolves (a dip through dark grey) */
const Transition: React.FC<{ f: number }> = ({ f }) => {
  if (f < 6) return <AbsoluteFill style={{ background: "#000", opacity: 1 - smooth(f / 6) }} />;
  for (const [b, n] of BLACK) if (f >= b && f < b + n) return <AbsoluteFill style={{ background: "#000" }} />;
  for (const tr of TRANSITIONS) { const d = f - tr.f;
    if (tr.kind === "dissolve" && Math.abs(d) < 15) return <AbsoluteFill style={{ background: "#16181c", opacity: 0.78 * smooth(1 - Math.abs(d) / 15) }} />; }
  return null;
};
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const k = smooth((f - CARD_FROM) / 12); if (k <= 0) return null; const lk = smooth((f - CARD_FROM - 6) / 16);
  return (
    <AbsoluteFill style={{ background: `rgba(0,0,0,${k})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Img src={staticFile(LOGO)} style={{ width: 360, height: 360, objectFit: "contain", opacity: lk }} />
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: "#EDE6D6", marginTop: 46, opacity: smooth((f - CARD_FROM - 14) / 14) }}>{TIMING.cardText.toUpperCase()}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Overlay: React.FC = () => {
  const ready = useFonts(), f = useCurrentFrame();
  React.useMemo(() => {
    if (!(getInputProps() as { post?: { pitchReport?: boolean } }).post?.pitchReport) return;
    let worst = -90, at = 0; for (let g = 0; g < FRAMES; g++) { if (!CHARACTER_SHOTS.has(shotOf(g).kind)) continue; const pp = pitchAt(g); if (pp > worst) { worst = pp; at = g; } }
    console.log(`PITCH REPORT: steepest downward look on him ${worst.toFixed(1)} degrees at frame ${at} (${shotOf(at).kind}); limit 45`);
  }, []);
  if (!ready) return null;
  const si = SHOUT.findIndex((c) => f >= c.f0 && f < c.f1), vi = VERSE.findIndex((c) => f >= c.f0 && f < c.f1);
  const black = BLACK.some(([b, n]) => f >= b && f < b + n);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Transition f={f} />
      {si >= 0 && !black ? <ShoutCap c={SHOUT[si]} f={f} /> : null}
      {vi >= 0 ? <VerseCap c={VERSE[vi]} f={f} /> : null}
      <Tag f={f} />
      <EndCard f={f} />
    </AbsoluteFill>
  );
};
