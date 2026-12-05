// Video 013 "The Strangers": his own body, seen through his eyes (the film is POV). Drawn in 2D over the picture, in
// the Traveller's colours and ink (skin #C08A5E, thobe #7B5238, orange scarf, ink #241726), lit to match each place,
// moving in step with the camera's walking sway (timeline.ts povAt):
//   chest     his thobe and scarf at the bottom of the frame whenever he looks down
//   mushaf    a small mushaf held open in both hands (the pages are plain ruled lines, never text), then closed
//   phone     his phone lighting up with messages about him (buzzing), then turned face-down
//   push      his right hand pushing the front door open
//   branch    his hands pushing branches aside in the wind
//   takbir    both hands raised to his ears (the backs of his hands at the edges of the view), the lamplight swelling
//   touch     his left hand resting on a sunlit tree
import React from "react";
import { AbsoluteFill } from "remotion";
import { smooth } from "../../camera/ease";
import { FONT } from "../../text/fonts";
import { FPS, EV, shotOf, povAt } from "./timeline";

const W = 1080, H = 1920, INK = "#241726", SKIN = "#C08A5E", THOBE = "#7B5238", SCARF = "#EE5A0A", CUFF = "#5e3e2a";
type RGB = [number, number, number];
const LIGHT: Record<string, RGB> = {
  mushaf: [0.5, 0.56, 0.82], campfire: [0.95, 0.62, 0.42], ridicule: [0.95, 0.62, 0.42], homeDoor: [0.9, 0.74, 0.58], phone: [0.52, 0.6, 0.86],
  windRain: [0.48, 0.53, 0.78], takbir: [1.05, 0.86, 0.64], treeTouch: [1.12, 0.95, 0.74],
};
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const lit = (h: string, L: RGB, k = 1) => { const c = hex(h); return `rgb(${c.map((v, i) => Math.round(Math.min(255, v * L[i] * k))).join(",")})`; };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const win = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** a rounded capsule from (x, y) of length len along angle a (radians, 0 = up), width w */
const capsule = (x: number, y: number, len: number, w: number, a: number) => {
  const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx, r = w / 2, ex = x + dx * len, ey = y + dy * len;
  return `M${x + nx * r},${y + ny * r} L${ex + nx * r},${ey + ny * r} A${r},${r} 0 0 0 ${ex - nx * r},${ey - ny * r} L${x - nx * r},${y - ny * r} A${r},${r} 0 0 0 ${x + nx * r},${y + ny * r}Z`;
};
/** the back of a right hand (fingers up, thumb on the left), wrist at the origin; spread 0..1 */
const Hand: React.FC<{ L: RGB; spread?: number; curl?: number }> = ({ L, spread = 0.4, curl = 0 }) => {
  const skin = lit(SKIN, L), shade = lit(SKIN, L, 0.78), knuck = lit(SKIN, L, 1.08);
  const fingers = [[-30, 92, 24, -0.1], [-8, 102, 25, -0.03], [14, 94, 24, 0.04], [34, 74, 21, 0.11]];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={capsule(-40, -30, 72, 30, -0.75 - 0.2 * spread)} fill={skin} stroke={INK} strokeWidth={5} />
      {fingers.map(([x, l, w, a], i) => <path key={i} d={capsule(x, -88, l * (1 - 0.45 * curl), w, a * (0.6 + spread))} fill={i === 3 ? shade : skin} stroke={INK} strokeWidth={5} />)}
      <path d="M-50,0 C-56,-40 -50,-80 -42,-100 L46,-104 C54,-80 58,-40 50,0 Z" fill={skin} stroke={INK} strokeWidth={5} />
      <path d="M18,-100 C40,-70 46,-30 46,0 L50,0 C58,-40 54,-80 46,-104 Z" fill={shade} />
      {[-30, -8, 14, 34].map((x, i) => <path key={i} d={`M${x - 8},-92 q8,-6 16,0`} fill="none" stroke={knuck} strokeWidth={3} />)}
    </g>
  );
};
/** a sleeve from the wrist (0,0) to a point off-frame (ex, ey) in the hand's frame */
const Sleeve: React.FC<{ L: RGB; ex: number; ey: number; w0?: number; w1?: number }> = ({ L, ex, ey, w0 = 62, w1 = 150 }) => {
  const l = Math.hypot(ex, ey) || 1, nx = -ey / l, ny = ex / l;
  const p = (s: number, w: number) => `${s * ex + nx * w},${s * ey + ny * w}`;
  return (
    <g strokeLinejoin="round">
      <path d={`M${p(0, w0)} L${p(1, w1)} L${p(1, -w1)} L${p(0, -w0)} Z`} fill={lit(THOBE, L)} stroke={INK} strokeWidth={5} />
      <path d={`M${p(0.02, w0 + 4)} L${p(0.02, -w0 - 4)}`} stroke={lit(CUFF, L)} strokeWidth={12} />
      <path d={`M${p(0.15, w0 * 0.5)} L${p(1, w1 * 0.4)}`} stroke={lit(THOBE, L, 0.75)} strokeWidth={10} opacity={0.6} />
    </g>
  );
};
/** an arm: a sleeve from off-frame to the wrist and the hand, placed at (x, y), turned by a (radians), scaled */
const Arm: React.FC<{ L: RGB; x: number; y: number; a?: number; s?: number; mirror?: boolean; ex: number; ey: number; spread?: number; curl?: number }> = ({ L, x, y, a = 0, s = 1, mirror, ex, ey, spread, curl }) => (
  <g transform={`translate(${x},${y}) rotate(${(a * 180) / Math.PI}) scale(${mirror ? -s : s},${s})`}>
    <Sleeve L={L} ex={(mirror ? -1 : 1) * ex / s} ey={ey / s} />
    <Hand L={L} spread={spread} curl={curl} />
  </g>
);
/** his chest and scarf at the bottom when he looks down (h = how many px show) */
const Chest: React.FC<{ L: RGB; h: number; dx: number }> = ({ L, h, dx }) => {
  if (h < 4) return null; const y0 = H - h;
  return (
    <g strokeLinejoin="round">
      <path d={`M${-60 + dx},${H + 20} C${40 + dx},${y0 + h * 0.25} ${300 + dx},${y0} ${540 + dx},${y0} C${780 + dx},${y0} ${1040 + dx},${y0 + h * 0.25} ${1140 + dx},${H + 20} Z`} fill={lit(THOBE, L)} stroke={INK} strokeWidth={6} />
      <path d={`M${540 + dx},${y0 + 6} L${540 + dx},${H}`} stroke={lit(THOBE, L, 0.7)} strokeWidth={8} />
      {[0.25, 0.5, 0.75].map((k) => <circle key={k} cx={556 + dx} cy={y0 + h * k} r={6} fill={lit(CUFF, L)} />)}
      <path d={`M${210 + dx},${y0 + h * 0.12} C${260 + dx},${y0 + h * 0.4} ${280 + dx},${y0 + h * 0.8} ${300 + dx},${H + 10} L${170 + dx},${H + 10} C${160 + dx},${y0 + h * 0.6} ${150 + dx},${y0 + h * 0.3} ${210 + dx},${y0 + h * 0.12} Z`} fill={lit(SCARF, L)} stroke={INK} strokeWidth={5} />
    </g>
  );
};
/** the mushaf, open (close = 0) or closed (1): plain ruled pages, a dark green cover with a gold frame */
const Mushaf: React.FC<{ L: RGB; close: number }> = ({ L, close }) => {
  const sx = 540, c = Math.cos(Math.PI * close), page = lit("#efe4c8", L), cover = lit("#1f4a3a", L), gold = lit("#c8a050", L), line = lit("#8a7a62", L, 1);
  const P = (x: number, y: number) => `${sx + (x - sx) * c},${y}`;
  const right = "540,1340 830,1322 852,1600 540,1630", rightCover = "540,1332 842,1312 866,1612 540,1644";
  const lines = (x0: number, x1: number, flip: boolean) => Array.from({ length: 10 }, (_, i) => { const y = 1372 + i * 24, a = x0 + (flip ? 0 : 0), b = x1;
    return <path key={i} d={`M${a},${y + (flip ? 0 : -i * 0.4)} L${b},${y - (flip ? 0 : 4)}`} stroke={line} strokeWidth={2.2} strokeDasharray={i % 3 === 1 ? "60 10 90 8" : "120 10"} opacity={0.55} />; });
  return (
    <g strokeLinejoin="round">
      <polygon points={rightCover} fill={cover} stroke={INK} strokeWidth={5} />
      {close < 1 ? <><polygon points={right} fill={page} stroke={INK} strokeWidth={4} />{lines(570, 820, false)}<path d="M540,1340 L540,1630" stroke={lit("#6a5a44", L)} strokeWidth={5} /></> : null}
      {c > 0 ? <g><polygon points={`${P(540, 1332)} ${P(238, 1312)} ${P(214, 1612)} ${P(540, 1644)}`} fill={cover} stroke={INK} strokeWidth={5} />
        <polygon points={`${P(540, 1340)} ${P(250, 1322)} ${P(228, 1600)} ${P(540, 1630)}`} fill={page} stroke={INK} strokeWidth={4} />
        <g transform={`translate(${sx},0) scale(${c},1) translate(${-sx},0)`}>{lines(260, 510, true)}</g></g>
        : <g><polygon points={`${P(540, 1332)} ${P(238, 1312)} ${P(214, 1612)} ${P(540, 1644)}`} fill={cover} stroke={INK} strokeWidth={5} />
          <polygon points={`${P(540, 1352)} ${P(262, 1334)} ${P(244, 1592)} ${P(540, 1622)}`} fill="none" stroke={gold} strokeWidth={4} />
          <circle cx={sx + (690 - sx) * -c} cy={1478} r={34 * -c + 0.01} fill="none" stroke={gold} strokeWidth={4} /></g>}
    </g>
  );
};
const MSGS = ["look what he's wearing now lol", "he thinks he's better than us", "bro's gone extreme. don't invite him"];
const Phone: React.FC<{ L: RGB; t: number; flip: number }> = ({ L, t, flip }) => {
  const buzz = EV.buzz as number[], n = buzz.filter((b) => t >= b).length, shake = buzz.reduce((s, b) => s + (t >= b && t < b + 0.28 ? 5 * Math.sin((t - b) * 160) : 0), 0);
  const fy = Math.cos(Math.PI * flip), front = fy > 0;
  return (
    <g transform={`translate(${shake},${flip * 260}) translate(540,1330) scale(1,${Math.abs(fy) + 0.001}) rotate(-5) translate(-540,-1330)`}>
      <rect x={375} y={1000} width={330} height={660} rx={44} fill={front ? "#0e0f14" : lit("#2a2c34", L)} stroke={INK} strokeWidth={6} />
      {front ? <>
        <rect x={389} y={1014} width={302} height={632} rx={34} fill="#0d1426" />
        <text x={540} y={1070} textAnchor="middle" fontFamily={FONT.caption} fontWeight={700} fontSize={24} fill="#dfe6f5">the boys</text>
        <path d="M389,1090 L691,1090" stroke="#2a3346" strokeWidth={2} />
        {MSGS.slice(0, n).map((m, i) => { const k = smooth(clamp01((t - buzz[i]) / 0.2)), words = m.split(" "), rows: string[] = []; let cur = "";
          for (const w0 of words) { if ((cur + " " + w0).trim().length > 19) { rows.push(cur.trim()); cur = w0; } else cur += " " + w0; } rows.push(cur.trim());
          const y = 1110 + i * 150, h = 30 + rows.length * 30;
          return <g key={i} opacity={k} transform={`translate(0,${(1 - k) * 14})`}>
            <rect x={402} y={y} width={262} height={h} rx={18} fill="#26324a" />
            {rows.map((r0, j) => <text key={j} x={418} y={y + 36 + j * 30} fontFamily={FONT.caption} fontWeight={500} fontSize={22} fill="#eef2fa">{r0}</text>)}
          </g>; })}
      </> : <circle cx={460} cy={1080} r={22} fill={lit("#15161c", L)} stroke={INK} strokeWidth={3} />}
    </g>
  );
};

export const Hands: React.FC<{ f: number }> = ({ f }) => {
  const sh = shotOf(f), t = f / FPS, kind = sh.kind, L = LIGHT[kind] ?? [0.85, 0.82, 0.8], pv = povAt(f);
  const ph = pv.dist / 0.72, bx = pv.walk * 16 * Math.sin(Math.PI * ph), by = pv.walk * 12 * Math.cos(2 * Math.PI * ph);
  const chestH = Math.max(0, Math.min(1, (-pv.pitch - 16) / 28)) * 430;
  const out: React.ReactNode[] = [];
  if (kind === "mushaf" || kind === "ridicule" || kind === "phone") out.push(<Chest key="chest" L={L} h={chestH} dx={bx * 0.5} />);
  if (kind === "mushaf") {
    const [c0, c1] = EV.closeBook as number[], close = smooth(win(t, c0, c1)), down = Math.max(0, (pv.pitch + 40) / 37) * 900;
    out.push(<g key="m" transform={`translate(${bx},${by + down})`}>
      <Arm L={L} x={262 + 30 * close} y={1560} a={0.55} s={1.1} ex={-260} ey={480} spread={0.1} curl={0.7} />
      <Arm L={L} x={826} y={1540} a={-0.55} s={1.1} mirror ex={260} ey={480} spread={0.1} curl={0.7} />
      <Mushaf L={L} close={close} />
      <path d={capsule(268 + 160 * close, 1470, 70, 30, 1.2)} fill={lit(SKIN, L)} stroke={INK} strokeWidth={5} />
      <path d={capsule(818, 1452, 70, 30, -1.2)} fill={lit(SKIN, L)} stroke={INK} strokeWidth={5} />
    </g>);
  }
  if (kind === "phone") {
    const [a, b] = EV.faceDown as number[], flip = smooth(win(t, a, b));
    out.push(<g key="p" transform={`translate(${bx * 0.3},${by * 0.3})`}>
      <radialGradient id="scr" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(150,180,255,0.22)" /><stop offset="100%" stopColor="rgba(150,180,255,0)" /></radialGradient>
      {flip < 0.5 ? <ellipse cx={540} cy={1320} rx={520} ry={560} fill="url(#scr)" /> : null}
      <Arm L={L} x={600 + flip * 20} y={1700 + flip * 300} a={-0.1} s={1.15} ex={120} ey={420} spread={0} curl={0.85} />
      <Phone L={L} t={t} flip={flip} />
      <path d={capsule(712, 1420 + flip * 260, 76, 30, -0.35)} fill={lit(SKIN, L)} stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <path key={i} d={capsule(392, 1300 + i * 58 + flip * 260, 34, 26, -1.6)} fill={lit(SKIN, L, 0.85)} stroke={INK} strokeWidth={5} />)}
    </g>);
  }
  if (kind === "homeDoor") {
    const [a, b] = EV.pushDoor as number[], inK = smooth(win(t, a - 0.3, a)), push = smooth(win(t, a, b)), outK = smooth(win(t, b, b + 0.45)), v = inK * (1 - outK);
    if (v > 0) out.push(<g key="d" transform={`translate(${bx},${by + (1 - v) * 900})`}><Arm L={L} x={640 - 30 * push} y={1150 - 80 * push} a={-0.12} s={1.25 - 0.25 * push} ex={420} ey={900} spread={0.55} /></g>);
  }
  if (kind === "windRain") {
    const sweep = (a: number, mir: boolean) => { const k = win(t, a, a + 0.85), v = Math.sin(Math.PI * k); if (v <= 0) return null; const s = smooth(k);
      const x = mir ? 480 - 420 * s : 600 + 420 * s, y = 1120 - 140 * s;
      return <g key={a} transform={`translate(${bx},${by + (1 - v) * 700})`}><Arm L={L} x={x} y={y} a={(mir ? -1 : 1) * (0.25 + 0.6 * s)} s={1.2} mirror={mir} ex={mir ? -300 : 300} ey={900} spread={0.7} /></g>; };
    out.push(sweep(21.15, false), sweep(22.35, true));
  }
  if (kind === "takbir") {
    const [a, b] = EV.takbir as number[], k = smooth(win(t, a, b));
    if (k > 0) out.push(<g key="tk" transform={`translate(${bx * 0.3},${by * 0.3})`}>
      <Arm L={L} x={lerp(-80, 150, k)} y={lerp(2100, 930, k)} a={0.12} s={1.45} mirror ex={-260} ey={1100} spread={0.25} />
      <Arm L={L} x={lerp(1160, 930, k)} y={lerp(2100, 930, k)} a={-0.12} s={1.45} ex={260} ey={1100} spread={0.25} />
    </g>);
  }
  if (kind === "treeTouch") {
    const [a, b] = EV.touch as number[], v = smooth(win(t, a - 0.6, a)) * (1 - smooth(win(t, b, b + 0.6)));
    if (v > 0) out.push(<g key="tt" transform={`translate(${bx},${by + (1 - v) * 900})`}><Arm L={L} x={470} y={1020} a={-0.18} s={1.1} mirror ex={-360} ey={950} spread={0.6} /></g>);
  }
  if (!out.length) return null;
  return <AbsoluteFill style={{ pointerEvents: "none" }}><svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{out}</svg></AbsoluteFill>;
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
