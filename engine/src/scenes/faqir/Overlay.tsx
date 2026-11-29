// The 2D layer of video 009 "The Poor One":
//  - captions in EXACTLY video 008's format: the same full-width strip (black at 65 %, soft feathered top and bottom,
//    fading in and out with the caption), the same place (centred, the caption's centre at 62 % of the frame height);
//    Arabic on top (Amiri 52, white, a key word in warm amber), English under it (Inter SemiBold 30, white). They change
//    on the guide's own caption frames (timing.json "captions")
//  - behind the scene: the current Arabic line huge, faint (8 %) and blurred, drifting slowly, changing with each line
//  - a small "IBN TAYMIYYAH (d. 728 AH)" tag while the first verse is on screen (the attribution checked, see
//    references.yaml)
//  - transitions: soft dissolves through night blue, a fade in from black; whip-pan blur and match-cut flashes are in
//    the picture (timeline.ts fxAt)
//  - the end card: the logo + "أنا الفقير إلى رب البريات" + the attribution, under the stars
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { smooth } from "../../camera/ease";
import { FONT, useFonts } from "../../text/fonts";
import { FPS, FRAMES, CARD_FROM, TRANSITIONS, CHARACTER_SHOTS, shotOf, pitchAt } from "./timeline";
import TIMING from "../../../../videos/009-the-poor-one/timing.json";

// the strip and its place: the same numbers as video 008 (scenes/prison/Overlay.tsx)
const W = 1080, H = 1920, AMBER = "#FFB24A", PAD = 34, CY = 0.62 * H;
const AR = 52, AR_LH = 1.5, EN = 30, EN_LH = 1.32, GAP = 6;
const LOGO = "brand/logo/traveller_logo_transparent.svg";
type Cap = { i: number; ar: string; en: string; keys: string[]; f0: number; f1: number };
const CAPS = TIMING.captions as Cap[];
const TAG = [Math.round(TIMING.tag[0] * FPS), Math.round(TIMING.tag[1] * FPS)];

/** an Arabic line with its key words in amber */
const ArLine: React.FC<{ s: string; keys: string[] }> = ({ s, keys }) => {
  const parts: React.ReactNode[] = []; let rest = s, n = 0;
  while (rest.length) {
    let best = -1, len = 0;
    for (const k of keys) { const i = rest.indexOf(k); if (i >= 0 && (best < 0 || i < best)) { best = i; len = k.length; } }
    if (best < 0) { parts.push(rest); break; }
    if (best > 0) parts.push(rest.slice(0, best));
    parts.push(<span key={n++} style={{ color: AMBER, textShadow: "0 0 14px rgba(255,170,60,0.35)" }}>{rest.slice(best, best + len)}</span>);
    rest = rest.slice(best + len);
  }
  return <div dir="rtl">{parts}</div>;
};
const Caption: React.FC<{ c: Cap; f: number }> = ({ c, f }) => {
  const k = Math.min(smooth((f - c.f0 + 2) / 5), 1 - smooth((f - c.f1 + 5) / 5));
  const th = AR * AR_LH + GAP + EN * EN_LH, band = th + 2 * PAD;
  return (
    <>
      <div style={{ position: "absolute", left: 0, width: W, top: CY - band / 2 - 26, height: band + 52, opacity: k,
        background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.65) 22%, rgba(0,0,0,0.65) 78%, rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 60, width: W - 120, top: CY - th / 2, textAlign: "center", color: "#FFFFFF", opacity: k,
        textShadow: "0 2px 10px rgba(0,0,0,0.45)", transform: `translateY(${(1 - k) * 6}px)` }}>
        <div style={{ fontFamily: FONT.arabic, fontWeight: 400, fontSize: AR, lineHeight: AR_LH }}><ArLine s={c.ar} keys={c.keys} /></div>
        <div style={{ height: GAP }} />
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: EN, lineHeight: EN_LH }}>{c.en}</div>
      </div>
    </>
  );
};
/** the current line, huge, faint and blurred, drifting behind the scene */
const Ghost: React.FC<{ f: number }> = ({ f }) => {
  const out: React.ReactNode[] = [];
  CAPS.forEach((c, i) => {
    const k = Math.min(smooth((f - c.f0 + 6) / 18), 1 - smooth((f - c.f1 + 2) / 16)); if (k <= 0) return;
    const d = (f - c.f0) / FPS, dx = (i % 2 ? -1 : 1) * (40 - 14 * d), dy = -8 * d;
    out.push(<div key={i} dir="rtl" style={{ position: "absolute", left: -40, width: W + 80, top: 0.3 * H, textAlign: "center", fontFamily: FONT.arabic, fontWeight: 700, fontSize: 210, lineHeight: 1.25,
      color: "#FFFFFF", opacity: 0.08 * k, filter: "blur(9px)", transform: `translate(${dx}px, ${dy}px) scale(${1.04 + 0.006 * d})`, whiteSpace: "normal" }}>{c.ar}</div>);
  });
  return <>{out}</>;
};
const Tag: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.min(smooth((f - TAG[0]) / 10), 1 - smooth((f - TAG[1] + 10) / 10)); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 0, width: W, top: CY - 170, textAlign: "center", opacity: 0.9 * k }}>
    <span style={{ fontFamily: FONT.poppins, fontWeight: 600, fontSize: 19, letterSpacing: "0.3em", color: "#F3D9AE", padding: "8px 20px", border: "1.5px solid rgba(255,178,74,0.7)", borderRadius: 999, background: "rgba(10,14,16,0.45)" }}>{TIMING.tagText}</span></div>;
};
/** dissolves (a dip through night blue) and the fade in from black */
const Transition: React.FC<{ f: number }> = ({ f }) => {
  if (f < 14) return <AbsoluteFill style={{ background: "#000", opacity: 1 - smooth(f / 14) }} />;
  for (const tr of TRANSITIONS) { const d = f - tr.f;
    if (tr.kind === "dissolve" && Math.abs(d) < 9) { const g = smooth(1 - Math.abs(d) / 9);
      return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(30,44,80,0.7), rgba(6,10,24,0.9))", opacity: 0.8 * g }} />; }
  }
  return null;
};
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const k = smooth((f - CARD_FROM) / 18); if (k <= 0) return null; const lk = smooth((f - CARD_FROM - 8) / 18);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, rgba(26,34,62,${k}), rgba(4,7,18,${k}) 80%)`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, rgba(255,190,110,0.22), rgba(0,0,0,0) 60%)", opacity: k * (0.85 + 0.15 * Math.sin(f / FPS * 1.4)) }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: k }}>
        <Img src={staticFile(LOGO)} style={{ width: 340, height: 340, objectFit: "contain", opacity: lk }} />
        <div style={{ width: 120, height: 3, background: AMBER, margin: "40px auto 30px", opacity: lk }} />
        <div dir="rtl" style={{ fontFamily: FONT.arabic, fontWeight: 700, fontSize: 64, color: "#FFF3DE", opacity: smooth((f - CARD_FROM - 12) / 14), textShadow: "0 0 18px rgba(255,170,60,0.35)" }}>{TIMING.cardAr}</div>
        <div style={{ fontFamily: FONT.poppins, fontWeight: 600, fontSize: 28, letterSpacing: "0.08em", color: AMBER, marginTop: 22, opacity: smooth((f - CARD_FROM - 20) / 14) }}>{TIMING.cardBy}</div>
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
      {f < CARD_FROM + 18 ? <Ghost f={f} /> : null}
      <Transition f={f} />
      {ci >= 0 ? <Caption c={CAPS[ci]} f={f} /> : null}
      <Tag f={f} />
      <EndCard f={f} />
    </AbsoluteFill>
  );
};
