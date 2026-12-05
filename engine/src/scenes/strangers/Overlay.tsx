// The 2D layer of video 013 "The Strangers":
//  - his hands and chest (hands.tsx), under everything else
//  - captions centred in the middle of the screen, no strip: an elegant serif (Cormorant Garamond SemiBold 46), soft
//    white with a subtle glow, gentle fades; "ﷺ" in Amiri. Voice lines: the channel owner's own text, timed to the
//    speech; the hadith line carries a small tag "SAHIH MUSLIM 145". The recitation: Arabic (Amiri 48) above English
//    (the same serif, 30), api.quran.com verbatim, with a small verse tag ("AL-MUTAFFIFIN 83:29" ...)
//  - transitions: dark dissolves, pale mist veils, the warm flare from the takbir into dawn; the lamplight swelling
//    during the takbir; a fade in from black
//  - the end card: the logo + "Hadith: Sahih Muslim 145 · Quran 83:29-36 · Recitation: Sheikh Yasser Al-Dossari"
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { smooth } from "../../camera/ease";
import { FONT, useFonts } from "../../text/fonts";
import { FPS, CARD_FROM, TRANSITIONS, EV, dawnAt } from "./timeline";
import { Hands } from "./hands";
import TIMING from "../../../../videos/013-strangers/timing.json";

const W = 1080, H = 1920, CY = 0.5 * H, SOFT = "#F6F1E6";
const LOGO = "brand/logo/traveller_logo_transparent.svg";
type Cap = { i: number; ar: string; en: string; f0: number; f1: number; verse: number; tag: string | null; part: string };
const CAPS = TIMING.captions as Cap[];
const TAGS = (TIMING.tags as { verse: number; t0: number; t1: number }[]).map((g) => ({ v: g.verse, f0: Math.round(g.t0 * FPS), f1: Math.round(g.t1 * FPS) }));
const GLOW = "0 0 18px rgba(255,240,220,0.32), 0 0 4px rgba(255,240,220,0.25), 0 2px 12px rgba(0,0,0,0.65)";
const tagStyle: React.CSSProperties = { fontFamily: FONT.caption, fontWeight: 600, fontSize: 18, letterSpacing: "0.32em", color: "#EADFC8", padding: "7px 18px", border: "1.2px solid rgba(234,223,200,0.55)", borderRadius: 999, background: "rgba(10,10,20,0.28)" };

/** English with the salawat sign drawn in Amiri */
const En: React.FC<{ s: string }> = ({ s }) => <>{s.split("ﷺ").map((p, i, a) => <React.Fragment key={i}>{p}{i < a.length - 1 ? <span style={{ fontFamily: FONT.arabic, fontWeight: 400 }}>ﷺ</span> : null}</React.Fragment>)}</>;
const Caption: React.FC<{ c: Cap; f: number }> = ({ c, f }) => {
  const k = Math.min(smooth((f - c.f0 + 2) / 9), 1 - smooth((f - c.f1 + 9) / 9)); if (k <= 0) return null;
  const quran = c.part === "quran";
  return (
    <div style={{ position: "absolute", left: 80, width: W - 160, top: CY, transform: `translateY(-50%) translateY(${(1 - k) * 8}px)`, textAlign: "center", opacity: k, filter: `blur(${((1 - k) * 2.5).toFixed(2)}px)`, color: SOFT, textShadow: GLOW }}>
      {c.tag ? <div style={{ marginBottom: 26 }}><span style={tagStyle}>{c.tag}</span></div> : null}
      {quran ? <div dir="rtl" style={{ fontFamily: FONT.arabic, fontWeight: 400, fontSize: 48, lineHeight: 1.6, marginBottom: 10 }}>{c.ar}</div> : null}
      <div style={{ fontFamily: FONT.title, fontWeight: 600, fontSize: quran ? 30 : 46, lineHeight: quran ? 1.3 : 1.22, letterSpacing: quran ? "0.01em" : "0.005em" }}><En s={c.en} /></div>
    </div>
  );
};
const Tag: React.FC<{ f: number }> = ({ f }) => {
  const g = TAGS.find((x) => f >= x.f0 - 2 && f < x.f1); if (!g) return null;
  const k = Math.min(smooth((f - g.f0) / 12), 1 - smooth((f - g.f1 + 14) / 14)); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 0, width: W, top: CY - 190, textAlign: "center", opacity: 0.9 * k }}><span style={tagStyle}>{TIMING.tagText.replace("{v}", String(g.v))}</span></div>;
};
const Transition: React.FC<{ f: number }> = ({ f }) => {
  const out: React.ReactNode[] = [], t = f / FPS;
  if (f < 18) out.push(<AbsoluteFill key="in" style={{ background: "#000", opacity: 1 - smooth(f / 18) }} />);
  // the takbir: warm lamplight filling the view
  const [ta] = EV.takbir as number[], swell = smooth((t - ta - 0.9) / 3.2) * (t < 33.6 ? 1 : 0);
  if (swell > 0) out.push(<AbsoluteFill key="sw" style={{ mixBlendMode: "screen", opacity: 0.6 * swell, background: "radial-gradient(ellipse at 50% 46%, rgba(255,214,150,0.95), rgba(232,160,70,0.45) 45%, rgba(120,60,20,0.15) 80%)" }} />);
  for (const tr of TRANSITIONS) { const d = f - tr.f;
    if (tr.kind === "dissolve" && Math.abs(d) < 12) out.push(<AbsoluteFill key={tr.f} style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(14,14,26,0.75), rgba(2,2,6,0.95))", opacity: 0.72 * smooth(1 - Math.abs(d) / 12) }} />);
    if (tr.kind === "mist" && Math.abs(d) < 14) { const dn = dawnAt(tr.f / FPS), c = dn > 0.2 ? "255,230,200" : "170,178,215";
      out.push(<AbsoluteFill key={tr.f} style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(${c},0.75), rgba(${c},0.45) 70%, rgba(${c},0.3))`, opacity: 0.7 * smooth(1 - Math.abs(d) / 14) }} />); }
    if (tr.kind === "flare" && Math.abs(d) < 20) out.push(<AbsoluteFill key={tr.f} style={{ background: "radial-gradient(circle at 50% 45%, #fffaf0, #fff0d0 55%, #ffd8a0)", opacity: 0.96 * smooth(1 - Math.abs(d) / 20) }} />);
  }
  return <>{out}</>;
};
const EndCard: React.FC<{ f: number }> = ({ f }) => {
  const k = smooth((f - CARD_FROM) / 20); if (k <= 0) return null; const lk = smooth((f - CARD_FROM - 10) / 20), tk = (d: number) => smooth((f - CARD_FROM - d) / 16);
  const [l1, l2, l3] = TIMING.cardLines;
  const line = (s: string, d: number, top: number) => <div style={{ fontFamily: FONT.caption, fontWeight: 600, fontSize: 25, letterSpacing: "0.06em", color: "#E8DCC6", marginTop: top, opacity: tk(d) }}>{s}</div>;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(66,46,34,${k}), rgba(12,9,10,${k}) 80%)`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, rgba(255,200,130,0.2), rgba(0,0,0,0) 60%)", opacity: k }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: k }}>
        <Img src={staticFile(LOGO)} style={{ width: 320, height: 320, objectFit: "contain", opacity: lk }} />
        <div style={{ width: 120, height: 3, background: "#FB5606", margin: "38px auto 30px", opacity: lk }} />
        {line(l1, 16, 0)}{line(l2, 24, 14)}{line(l3, 30, 14)}
      </div>
    </AbsoluteFill>
  );
};

export const Overlay: React.FC = () => {
  const ready = useFonts(), f = useCurrentFrame();
  if (!ready) return null;
  const ci = CAPS.findIndex((c) => f >= c.f0 && f < c.f1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {f < CARD_FROM + 20 ? <Hands f={f} /> : null}
      <Transition f={f} />
      {ci >= 0 ? <Caption c={CAPS[ci]} f={f} /> : null}
      <Tag f={f} />
      <EndCard f={f} />
    </AbsoluteFill>
  );
};
