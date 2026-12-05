// Video 012's own Traveller drawings (same proportions, ink and shading as every other pose; blank face):
//   driver      sitting at the wheel, side view facing screen right; grip 0 (relaxed, hands at quarter to three, leaning
//               back) .. 1 (tight, hands high on the rim, shoulders forward, head pushed forward); breath 0..1 lifts the
//               chest. His hips sit 0.503 m above the card's soles (as travellerChair); the wheel's centre is 241 u above
//               and 240 u ahead of his hip (sets/peace.ts CAR.SEAT / CAR.WHEEL)
//   handsWheel  the close-up: the steering wheel seen from the driver's seat, his two hands on it (grip as above; tight =
//               pale knuckles and a slight tremble), the thobe's sleeves coming in from below. The wheel's centre is at
//               (300, 560) with a 220 u rim radius
import type { Pen } from "../../draw/toon";
import { INK, mul, thickAngle } from "../../draw/toon";
import { withLook, THOBE, SH_CLOTH, SKIN_T, OW, type P2 } from "../../characters/traveller";
import { profileHead, cap, unionFill, sleeve, neck, drapeShawl, cw } from "../../characters/travellerPoses";
import { LOOKS, type Card } from "../../characters/people";

const k3 = (x: number) => Math.round(x * 1000) / 1000;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lp = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
export const WHEEL_C: P2 = [512, 501];

export const driver = (look: string, grip: number, breath = 0, light = -2.1, shawlNear = false): Card => {
  const g0 = k3(grip), b0 = k3(breath);
  return {
    key: `driver|${look}|${g0}|${b0}|${light}|${shawlNear}`,
    draw: (p: Pen) => withLook(LOOKS[look], () => {
      const hip: P2 = [272, 742], knee: P2 = [468, 690], ankle: P2 = [540, 900];
      const sh: P2 = [lerp(284, 306, g0), lerp(548, 552, g0) - 6 * b0], hc = lerp(400, 410, g0) - 5 * b0, hx = lerp(304, 330, g0);
      // the grip: tight = high on the rim (ten to two), relaxed = quarter to three, a little lower
      const W_N = lp([WHEEL_C[0] + 2, WHEEL_C[1] + 6], [WHEEL_C[0] + 18, WHEEL_C[1] - 46], g0), W_F = lp([WHEEL_C[0] - 6, WHEEL_C[1] + 2], [WHEEL_C[0] + 10, WHEEL_C[1] - 52], g0);
      const E_N = lp([392, 650], [404, 590], g0), E_F = lp([380, 646], [394, 586], g0);
      sleeve(p, [sh[0] - 8, sh[1] + 12], E_F, W_F); p.dot(W_F[0], W_F[1] + 4, 12);
      neck(p, [sh[0] + 6, sh[1] + 4], [hx - 8, hc + 50], light);
      const shawl = drapeShawl(sh[0] + 8, sh[1] - 4, 170, light);
      if (!shawlNear) { shawl.panel(p); shawl.cap(p); }
      unionFill(p, [cap(hip, sh, 64, 52), cap(hip, knee, 54, 42), cap(knee, ankle, 38, 28)], THOBE, mul(THOBE, SH_CLOTH), light);
      if (shawlNear) { shawl.panel(p); shawl.cap(p); }
      profileHead(p, hx, hc, lerp(-0.1, 0.12, g0), light, 1);
      sleeve(p, [sh[0] + 2, sh[1] + 14], E_N, W_N); p.dot(W_N[0], W_N[1] + 4, 12.5);
    }),
  };
};

const ring = (cx: number, cy: number, r: number, n = 72): P2[] => Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)] as P2);
/** a hand closed round the rim at angle a (canvas radians), seen from the driver's seat: the back of the hand, four
 *  curled fingers wrapping over the rim (paler knuckles when he grips hard), the thumb along the inside */
const fist = (p: Pen, cx: number, cy: number, r: number, a: number, tight: number, light: number, tremble: number) => {
  const x = cx + r * Math.cos(a) + tremble, y = cy + r * Math.sin(a) + tremble * 0.6;
  const skin = SKIN_T, shadow = mul(SKIN_T, [0.84, 0.74, 0.72]), pale = mul(SKIN_T, [1.14, 1.1, 1.08]), thick = thickAngle(light);
  const ux = Math.cos(a), uy = Math.sin(a), tx = -uy, ty = ux;     // radial (out) and along the rim
  const P = (s: number, rr: number): P2 => [x + tx * s + ux * rr, y + ty * s + uy * rr];
  // the back of the hand: a rounded shape lying across the rim, wrist toward the centre-bottom
  const back: P2[] = cw(Array.from({ length: 24 }, (_, i) => { const th = (i / 24) * Math.PI * 2; return P(40 * Math.cos(th), 30 * Math.sin(th) - 6); }));
  p.gradFill(back, skin, shadow, light); p.inkRing(back, OW * 0.7, thick);
  // four fingers curling over the rim (outside), knuckles in a row
  for (let k = 0; k < 4; k++) { const s0 = -27 + k * 18; const fpts: P2[] = cw([P(s0 - 8, 14), P(s0 + 8, 14), P(s0 + 8, 40), P(s0 - 8, 40)]);
    p.gradFill(fpts, skin, shadow, light); p.inkRing(fpts, OW * 0.45, thick);
    const kn = P(s0, 16); p.ell(kn[0], kn[1], 8, 6, tight > 0.5 ? pale : mul(skin, [1.04, 1.02, 1.0]), 0, 0, 360, a); }
  // the thumb along the inner side of the rim
  const th: P2[] = cw([P(-34, -16), P(-10, -30), P(-4, -22), P(-28, -8)]); p.gradFill(th, skin, shadow, light); p.inkRing(th, OW * 0.45, thick);
};
export const handsWheel = (look: string, grip: number, t = 0, light = -2.1): Card => {
  const g0 = k3(grip), tq = Math.round(t * 30) / 30;
  return {
    key: `handsWheel|${look}|${g0}|${tq}|${light}`,
    draw: (p: Pen) => withLook(LOOKS[look], () => {
      const cx = 300, cy = 560, R = 220, rim = "#1d2028";
      // spokes and the boss (under the rim), a faint stitched ring on the rim
      for (const a of [0, Math.PI, Math.PI / 2]) { const pts: P2[] = cw([[cx + 40 * Math.cos(a + 0.5), cy + 40 * Math.sin(a + 0.5)], [cx + R * Math.cos(a + 0.12), cy + R * Math.sin(a + 0.12)], [cx + R * Math.cos(a - 0.12), cy + R * Math.sin(a - 0.12)], [cx + 40 * Math.cos(a - 0.5), cy + 40 * Math.sin(a - 0.5)]] as P2[]);
        p.poly(pts, "#2a2e38", OW * 0.6); }
      p.ell(cx, cy, 74, 66, "#262a34", OW * 0.7); p.ell(cx - 10, cy - 12, 30, 16, "#3a3f4c", 0);
      p.stroke(ring(cx, cy, R), 48, INK); p.stroke(ring(cx, cy, R), 36, rim); p.stroke(ring(cx, cy, R - 6, 96).slice(52, 92), 3, "#4a4e5a");
      // the hands: tight at ten to two (high), relaxed lower at quarter to three; then the sleeves into them from below
      const tr = g0 > 0.5 ? 1.6 * Math.sin(tq * 47) * (g0 - 0.5) * 2 : 0;
      const aL = lerp(Math.PI + 0.12, Math.PI + 0.62, g0), aR = lerp(-0.12, -0.62, g0);
      // the forearms in their sleeves: from the bottom corners (his elbows, out of frame) in to the wrists, under the hands
      const sleeveTo = (a: number, side: number) => { const x = cx + (R - 26) * Math.cos(a), y = cy + (R - 26) * Math.sin(a) + 12;
        const ex = cx + side * 250, ey = 1000, nx = -(ey - y), ny = ex - x, nl = Math.hypot(nx, ny), w0 = 30, w1 = 58;
        const cuff: P2[] = cw([[x + (nx / nl) * w0, y + (ny / nl) * w0], [x - (nx / nl) * w0, y - (ny / nl) * w0], [ex - (nx / nl) * w1, ey - (ny / nl) * w1], [ex + (nx / nl) * w1, ey + (ny / nl) * w1]] as P2[]);
        p.gradFill(cuff, THOBE, mul(THOBE, SH_CLOTH), light); p.inkRing(cuff, OW * 0.8, thickAngle(light));
        p.stroke([[x + (nx / nl) * w0 * 0.9, y + (ny / nl) * w0 * 0.9], [x - (nx / nl) * w0 * 0.9, y - (ny / nl) * w0 * 0.9]], 6, mul(THOBE, [0.7, 0.7, 0.76])); };
      sleeveTo(aL, -1); sleeveTo(aR, 1);
      fist(p, cx, cy, R, aL, g0, light, tr); fist(p, cx, cy, R, aR, g0, light, -tr);
    }),
  };
};
