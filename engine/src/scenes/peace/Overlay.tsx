// The 2D layer of video 012 "Leave It To Time":
//  - captions in the format of videos 008/009: a full-width dark strip (black at 65 %, feathered), centred, the caption's
//    centre at 62 % of the frame height; Arabic above (Amiri 50, white, key word in warm amber), English below (Inter
//    SemiBold 28, white, key words in amber). Voice lines: the channel owner's own text, timed to the speech; the
//    recitation: api.quran.com verbatim
//  - a small verse tag ("ASH-SHARH 94:5", then :6 ...) for the first seconds of each verse
//  - transitions: dissolves through rain on glass (drops and a cold blur), light streaks sweeping across, plain soft
//    dissolves; match cuts are a short blur in the picture (timeline.ts fxAt); a fade in from black
//  - the end card: the logo + "Quran 94:5-8 · Recitation: Sheikh Yasser Al-Dossari · Translation: Saheeh International"
import React from "react";
import { AbsoluteFill, Img, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { smooth } from "../../camera/ease";
import { FONT, useFonts } from "../../text/fonts";
import { FPS, FRAMES, CARD_FROM, TRANSITIONS, CHARACTER_SHOTS, shotOf, pitchAt } from "./timeline";
import TIMING from "../../../../videos/012-leave-it-to-time/timing.json";

const W = 1080, H = 1920, AMBER = "#FFB24A", PAD = 32, CY = 0.62 * H;
const AR = 50, AR_LH = 1.55, EN = 28, EN_LH = 1.32, GAP = 6;
const LOGO = "brand/logo/traveller_logo_transparent.svg";
type Cap = { i: number; ar: string; en: string; keys: string[]; enKeys: string[]; f0: number; f1: number; verse: number };
const CAPS = TIMING.captions as Cap[];
const TAGS = (TIMING.tags as { verse: number; t0: number; t1: number }[]).map((g) => ({ v: g.verse, f0: Math.round(g.t0 * FPS), f1: Math.round(g.t1 * FPS) }));
const hot = { color: AMBER, textShadow: "0 0 14px rgba(255,170,60,0.35)" };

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
const EnLine: React.FC<{ s: string; keys: string[] }> = ({ s, keys }) => (
  <>{s.split(" ").map((w, i, all) => { const k = keys.includes(w.replace(/[^A-Za-zĀ-ž']/g, "").replace(/'$/, "")); return <span key={i} style={k ? hot : undefined}>{w}{i < all.length - 1 ? " " : ""}</span>; })}</>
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
// rain on the lens / glass: deterministic drops (an SVG), drifting down slowly
const DROPS = (() => { let s = 7; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  return Array.from({ length: 150 }, () => ({ x: r() * W, y: r() * H, r: 4 + r() * r() * 26, v: r() < 0.25 ? 40 + 120 * r() : 4 * r() })); })();
const RainGlass: React.FC<{ g: number; d: number }> = ({ g, d }) => (
  <AbsoluteFill style={{ opacity: g }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(40,52,70,0.35), rgba(6,8,14,0.7))" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <defs><radialGradient id="drop" cx="38%" cy="35%" r="65%"><stop offset="0%" stopColor="rgba(235,240,255,0.85)" /><stop offset="55%" stopColor="rgba(120,140,170,0.35)" /><stop offset="100%" stopColor="rgba(0,0,0,0)" /></radialGradient></defs>
      {DROPS.map((p, i) => { const y = (p.y + p.v * (d / FPS) + H) % H; return <g key={i}>{p.v > 30 ? <line x1={p.x} y1={y - p.r * 6} x2={p.x + 1} y2={y} stroke="rgba(200,215,235,0.22)" strokeWidth={p.r * 0.5} /> : null}<circle cx={p.x} cy={y} r={p.r} fill="url(#drop)" /></g>; })}
    </svg>
  </AbsoluteFill>
);
/** the fade in; rain-on-glass dissolves; light streaks; soft dissolves */
const Transition: React.FC<{ f: number }> = ({ f }) => {
  const out: React.ReactNode[] = [];
  if (f < 16) out.push(<AbsoluteFill key="in" style={{ background: "#000", opacity: 1 - smooth(f / 16) }} />);
  for (const tr of TRANSITIONS) { const d = f - tr.f;
    if (tr.kind === "rain" && Math.abs(d) < 16) out.push(<RainGlass key={tr.f} g={0.9 * smooth(1 - Math.abs(d) / 16)} d={d} />);
    if (tr.kind === "dissolve" && Math.abs(d) < 12) { const g = smooth(1 - Math.abs(d) / 12);
      out.push(<AbsoluteFill key={tr.f} style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(30,26,30,0.7), rgba(4,4,8,0.92))", opacity: 0.66 * g }} />); }
    if (tr.kind === "streak" && Math.abs(d) < 14) { const g = smooth(1 - Math.abs(d) / 14), x = (d / 14) * 120;
      out.push(<AbsoluteFill key={tr.f} style={{ mixBlendMode: "screen", opacity: g }}>
        {[[0.32, "255,170,80", 10, 1], [0.38, "255,60,40", 5, 1.4], [0.47, "255,200,130", 16, 0.8], [0.55, "240,245,255", 6, 1.2], [0.6, "255,140,60", 9, 1.1], [0.71, "255,70,50", 4, 0.9]].map(([y, c, h, sp], i) =>
          <div key={i} style={{ position: "absolute", left: `${-60 + x * (sp as number)}%`, width: "220%", top: (y as number) * H, height: (h as number) * 3,
            background: `linear-gradient(90deg, rgba(${c},0), rgba(${c},0.9) 45%, rgba(${c},0.9) 55%, rgba(${c},0))`, filter: "blur(6px)" }} />)}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 30% at 50% 50%, rgba(255,170,90,0.35), rgba(0,0,0,0))" }} />
      </AbsoluteFill>); }
  }
  return <>{out}</>;
};
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const k = smooth((f - CARD_FROM) / 20); if (k <= 0) return null; const lk = smooth((f - CARD_FROM - 10) / 20), tk = (d: number) => smooth((f - CARD_FROM - d) / 16);
  const [l1, l2, l3] = TIMING.cardLines;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(70,44,30,${k}), rgba(12,9,8,${k}) 80%)`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, rgba(255,190,120,0.22), rgba(0,0,0,0) 60%)", opacity: k * (0.85 + 0.15 * Math.sin(f / FPS * 1.2)) }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: k }}>
        <Img src={staticFile(LOGO)} style={{ width: 320, height: 320, objectFit: "contain", opacity: lk }} />
        <div style={{ width: 120, height: 3, background: AMBER, margin: "38px auto 30px", opacity: lk }} />
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 34, letterSpacing: "0.22em", color: "#F3E6D2", opacity: tk(16) }}>{l1.toUpperCase()}</div>
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 24, letterSpacing: "0.06em", color: "#E8D6BE", marginTop: 26, opacity: tk(24) }}>{l2}</div>
        <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 24, letterSpacing: "0.06em", color: "#E8D6BE", marginTop: 10, opacity: tk(30) }}>{l3}</div>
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
