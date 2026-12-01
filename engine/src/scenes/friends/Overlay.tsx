// The 2D layer of video 011 "Close Friends":
//  - captions in the format of videos 008/009: a full-width dark strip (black at 65 %, feathered top and bottom, fading
//    in and out with the caption), centred, the caption's centre at 62 % of the frame height; the Arabic on top (Amiri 50,
//    white, the key word in warm amber), the English under it (Inter SemiBold 28, white, its key words in amber). They
//    change on the guide's own caption frames (timing.json "captions"), repeats included
//  - a small verse tag ("AZ-ZUKHRUF 43:67", then :68 ...) for the first seconds of each verse
//  - transitions: soft dissolves (a dip through night blue), fades through the sky (a pale lavender), warm light leaks
//    sweeping across, a fade in from black; match cuts are a short blur in the picture (timeline.ts fxAt)
//  - the end card: the logo + "Quran 43:67-71" under a soft violet sky with a little starlight
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { smooth } from "../../camera/ease";
import { FONT, useFonts } from "../../text/fonts";
import { FPS, FRAMES, CARD_FROM, TRANSITIONS, CHARACTER_SHOTS, shotOf, pitchAt } from "./timeline";
import TIMING from "../../../../videos/011-close-friends/timing.json";

const W = 1080, H = 1920, AMBER = "#FFB24A", PAD = 32, CY = 0.62 * H;
const AR = 50, AR_LH = 1.55, EN = 28, EN_LH = 1.32, GAP = 6;
const LOGO = "brand/logo/traveller_logo_transparent.svg";
type Cap = { i: number; ar: string; en: string; keys: string[]; enKeys: string[]; f0: number; f1: number; verse: number };
const CAPS = TIMING.captions as Cap[];
const TAGS = (TIMING.tags as { verse: number; t0: number; t1: number }[]).map((g) => ({ v: g.verse, f0: Math.round(g.t0 * FPS), f1: Math.round(g.t1 * FPS) }));
const hot = { color: AMBER, textShadow: "0 0 14px rgba(255,170,60,0.35)" };

/** an Arabic line with its key word in amber */
const ArLine: React.FC<{ s: string; keys: string[] }> = ({ s, keys }) => {
  const parts: React.ReactNode[] = []; let rest = s, n = 0;
  while (rest.length) {
    let best = -1, len = 0;
    for (const k of keys) { const i = rest.indexOf(k); if (i >= 0 && (best < 0 || i < best)) { best = i; len = k.length; } }
    if (best < 0) { parts.push(rest); break; }
    if (best > 0) parts.push(rest.slice(0, best));
    parts.push(<span key={n++} style={hot}>{rest.slice(best, best + len)}</span>);
    rest = rest.slice(best + len);
  }
  return <div dir="rtl">{parts}</div>;
};
/** the English with its key words in amber (whole words, punctuation kept) */
const EnLine: React.FC<{ s: string; keys: string[] }> = ({ s, keys }) => (
  <>{s.split(" ").map((w, i) => { const k = keys.includes(w.replace(/[^A-Za-zĀ-ž]/g, "")); return <span key={i} style={k ? hot : undefined}>{w}{i < s.split(" ").length - 1 ? " " : ""}</span>; })}</>
);
const Caption: React.FC<{ c: Cap; f: number }> = ({ c, f }) => {
  const k = Math.min(smooth((f - c.f0 + 2) / 6), 1 - smooth((f - c.f1 + 6) / 6));
  const lines = c.en.length > 46 ? 2 : 1, th = AR * AR_LH + GAP + EN * EN_LH * lines, band = th + 2 * PAD;
  return (
    <>
      <div style={{ position: "absolute", left: 0, width: W, top: CY - band / 2 - 26, height: band + 52, opacity: k,
        background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.65) 22%, rgba(0,0,0,0.65) 78%, rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 70, width: W - 140, top: CY - th / 2, textAlign: "center", color: "#FFFFFF", opacity: k,
        textShadow: "0 2px 10px rgba(0,0,0,0.45)", transform: `translateY(${(1 - k) * 6}px)` }}>
        <div style={{ fontFamily: FONT.arabic, fontWeight: 400, fontSize: AR, lineHeight: AR_LH }}><ArLine s={c.ar} keys={c.keys} /></div>
        <div style={{ height: GAP }} />
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: EN, lineHeight: EN_LH }}><EnLine s={c.en} keys={c.enKeys} /></div>
      </div>
    </>
  );
};
const Tag: React.FC<{ f: number }> = ({ f }) => {
  const g = TAGS.find((x) => f >= x.f0 - 2 && f < x.f1); if (!g) return null;
  const k = Math.min(smooth((f - g.f0) / 12), 1 - smooth((f - g.f1 + 14) / 14)); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 0, width: W, top: CY - 172, textAlign: "center", opacity: 0.9 * k }}>
    <span style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 19, letterSpacing: "0.3em", color: "#F3D9AE", padding: "8px 20px", border: "1.5px solid rgba(255,178,74,0.7)", borderRadius: 999, background: "rgba(10,14,24,0.45)" }}>{TIMING.tagText.replace("{v}", String(g.v))}</span></div>;
};
/** the fade in; dissolves (night blue); fades through the sky (pale lavender); warm light leaks sweeping across */
const Transition: React.FC<{ f: number }> = ({ f }) => {
  const out: React.ReactNode[] = [];
  if (f < 16) out.push(<AbsoluteFill key="in" style={{ background: "#000", opacity: 1 - smooth(f / 16) }} />);
  for (const tr of TRANSITIONS) { const d = f - tr.f;
    if (tr.kind === "dissolve" && Math.abs(d) < 12) { const g = smooth(1 - Math.abs(d) / 12);
      out.push(<AbsoluteFill key={tr.f} style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(40,56,100,0.75), rgba(8,12,30,0.92))", opacity: 0.72 * g }} />); }
    if (tr.kind === "sky" && Math.abs(d) < 16) { const g = smooth(1 - Math.abs(d) / 16);
      out.push(<AbsoluteFill key={tr.f} style={{ background: "linear-gradient(180deg, #8f86c8 0%, #c9b4d8 55%, #f0c8b8 100%)", opacity: 0.82 * g }} />); }
    if (tr.kind === "leak" && Math.abs(d) < 18) { const g = smooth(1 - Math.abs(d) / 18), x = 50 + (d / 18) * 60;
      out.push(<AbsoluteFill key={tr.f} style={{ mixBlendMode: "screen", opacity: 0.85 * g,
        background: `radial-gradient(ellipse 70% 55% at ${x}% 40%, rgba(255,170,90,0.95), rgba(255,110,90,0.45) 45%, rgba(255,90,120,0) 75%)` }} />); }
  }
  return <>{out}</>;
};
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const k = smooth((f - CARD_FROM) / 20); if (k <= 0) return null; const lk = smooth((f - CARD_FROM - 10) / 20);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(44,36,88,${k}), rgba(10,10,30,${k}) 80%)`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 34%, rgba(255,196,130,0.2), rgba(0,0,0,0) 60%)", opacity: k * (0.85 + 0.15 * Math.sin(f / FPS * 1.2)) }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: k }}>
        <Img src={staticFile(LOGO)} style={{ width: 340, height: 340, objectFit: "contain", opacity: lk }} />
        <div style={{ width: 120, height: 3, background: AMBER, margin: "40px auto 30px", opacity: lk }} />
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 32, letterSpacing: "0.22em", color: "#F3E6D2", opacity: smooth((f - CARD_FROM - 18) / 16) }}>{TIMING.cardText.toUpperCase()}</div>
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
  const ci = CAPS.findIndex((c) => f >= c.f0 && f < c.f1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Transition f={f} />
      {ci >= 0 ? <Caption c={CAPS[ci]} f={f} /> : null}
      <Tag f={f} />
      <EndCard f={f} />
    </AbsoluteFill>
  );
};
