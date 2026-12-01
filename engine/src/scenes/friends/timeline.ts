// Video 011 "Close Friends": Az-Zukhruf 43:67-71 (a TikTok sound added in TikTok, not in our file) over "two kinds of
// friends": a group laughing under a streetlight at blue hour turns their backs and scatters; one friend comes back to
// the Traveller; they walk the lamp-lit road, sit on a bench under the stars, pray side by side, step out into a
// sunrise, then snow, a lit train, tea in golden cups, and a snowy road under the stars. Calm, slow, always moving; a
// new shot every 2-4 s. Faceless; men only; nothing depicts Jannah or any being - only light. The camera never looks
// steeper than 45 degrees down on a person. Timing: videos/011-close-friends/timing.json; shots: shots.json.
import * as THREE from "three";
import { Cam, V3, clamp01, smooth, applyCam } from "../../camera/ease";
import { light2D } from "../../render/card";
import type { Pen } from "../../draw/toon";
import { withLook } from "../../characters/traveller";
import { travellerChair, type ArmPose } from "../../characters/travellerPoses";
import { walker, back, ruku, sujood, sit, LOOKS, type Card, type SitArms } from "../../characters/people";
import { cam, handheld } from "../toolkit/timeline";
import type { Accent } from "../../film/film";
import { SET_OFFSET, Frame, TravellerCard, FrameFx } from "../../story/story";
import { FRIENDS_AREAS, ROAD, FIELD, SUNRISE, SNOW, ROOM } from "../../sets/friends";
import TIMING from "../../../../videos/011-close-friends/timing.json";
import STORY from "../../../../videos/011-close-friends/shots.json";

export const FPS = TIMING.fps;
export const F = (s: number) => Math.round(s * FPS);
export const FRAMES = Math.round(TIMING.length * FPS);
export const CARD_FROM = F(TIMING.cardFrom);
export const EV = STORY.events;
export type PShot = { kind: string; world: string; from: number; to: number };
export const SHOTS: PShot[] = STORY.shots.map((s, i, a) => ({ kind: s.kind, world: s.world, from: F(s.at), to: i + 1 < a.length ? F(a[i + 1].at) : FRAMES }));
export const shotOf = (f: number): PShot => { let s = SHOTS[0]; for (const x of SHOTS) if (f >= x.from) s = x; return s; };
export const TRANSITIONS = (EV.transitions as [number, string][]).map(([t, k]) => ({ f: F(t), kind: k }));
export const CHARACTER_SHOTS = new Set(["roofGlide", "groupOrbit", "lampLow", "turnBacks", "walkOff", "handShoulder", "roadWalk", "benchWide", "benchClose", "masjidRow", "masjidSujud",
  "doorOut", "sunTrees", "craneUp", "sunWalk", "teaPour", "teaGather", "pullBack"]);

const q = (v: number, n: number) => Math.round(v * n) / n;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** a slow, smooth move: a gentle ease with a little constant drift so it never stops */
const ease = (u: number) => smooth(u) * 0.75 + clamp01(u) * 0.25;
const glideCam = (p0: V3, l0: V3, p1: V3, l1: V3, u: number, fov0: number, fov1 = fov0): Cam => { const k = ease(u); return cam(lerp3(p0, p1, k), lerp3(l0, l1, k), lerp(fov0, fov1, k)); };
export const W = (w: string, p: V3): V3 => add(add(p, SET_OFFSET.friends), FRIENDS_AREAS[w]);
const camRight = (c: Cam) => { const f = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(); return new THREE.Vector3(-f.z, 0, f.x); };
const LIGHT: Record<string, V3> = { lamp: [0.4, 0.8, -0.3], field: [-0.8, 0.6, 0.2], lantern: [0.1, 0.9, -0.2], sun: [0, 0.25, -1], snow: [-0.5, 0.4, -1], room: [0.3, 0.8, 0.3], stars: [0.2, 0.7, -0.6] };
const lightOf = (k: string, c: Cam, mirror = false) => q(light2D(new THREE.Vector3(...LIGHT[k]).normalize(), camRight(c), mirror), 30);
const mirrorFor = (c: Cam, dx: number, dz: number) => { const r = camRight(c); return dx * r.x + dz * r.z < 0; };
type PutO = { mirror?: boolean; scale?: number; yaw?: number; blob?: string | null; roll?: number };
const STRIDE = 0.36;
const walkC = (look: string, dist: number, L: number, mirror: boolean, extra: Parameters<typeof walker>[1] = {}) =>
  walker(look, { phase: q(0.25 + dist / (2 * STRIDE), 240), k: 1, stride: Math.round(STRIDE / 0.00216), light: L, shawlNear: mirror, swing: 0.55, ...extra });

// the cast: the Traveller, his friend ("pal"), four young men (beardless) in dark evening colours; silhouettes at sunrise
LOOKS.pal = { skin: "#a8744f", thobe: "#d9d0bf", shawl: "#2f5d73", kufi: "#ffffff", beard: "#1a1416" };
LOOKS.y1 = { skin: "#b98a62", thobe: "#2c3440", shawl: null, kufi: "#1a1416", beard: "#1a1416", beardless: true };
LOOKS.y2 = { skin: "#8d5b3c", thobe: "#5a3a3a", shawl: null, kufi: "#141012", beard: "#1a1416", beardless: true };
LOOKS.y3 = { skin: "#c49a74", thobe: "#3a4a3e", shawl: "#20242a", kufi: "#2a2020", beard: "#1a1416", beardless: true };
LOOKS.y4 = { skin: "#a0704c", thobe: "#62626c", shawl: null, kufi: "#141012", beard: "#1a1416", beardless: true };
LOOKS.travSil = { skin: "#2a1a1c", thobe: "#22161a", shawl: "#5a2010", kufi: "#3a2c2c", sandal: "#140c0e", beard: "#100a0c", strand: "#100a0c" };
LOOKS.palSil = { skin: "#261a1c", thobe: "#2a2024", shawl: "#18242c", kufi: "#3a3030", sandal: "#140c0e", beard: "#100a0c", strand: "#100a0c" };
const T = "traveller";

// ---------------- the group under the lamp (road area) ----------------
const GC: V3 = [1.9, 0, 0.9];
/** each young man: where he stands, which way he walks off (direction), his look; the Traveller and his friend too */
const GROUP: { look: string; p: V3; out: [number, number]; phone?: number; laugh: number }[] = [
  { look: "y1", p: [0.95, 0, 0.45], out: [-1, 0.25], phone: 1, laugh: 0.0 },
  { look: "y2", p: [1.55, 0, -0.2], out: [-0.25, -1], laugh: 1.3 },
  { look: "y3", p: [2.55, 0, -0.15], out: [0.55, -1], phone: 1, laugh: 2.1 },
  { look: "y4", p: [2.95, 0, 0.95], out: [1, 0.15], laugh: 0.7 },
  { look: "pal", p: [2.35, 0, 1.75], out: [-0.95, 0.55], laugh: 1.8 },
];
const TRAV_G: V3 = [1.2, 0, 1.55];
/** the lamp over the group: on, then flickering out */
const lamp0At = (t: number) => {
  const [a, b] = EV.lampFlicker as [number, number]; if (t < a) return 1; if (t >= b) return 0;
  const u = (t - a) / (b - a), fl = [1, 0.2, 0.9, 0.1, 0.7, 0.05, 0.5, 0.0, 0.3, 0.0][Math.min(9, Math.floor(u * 10))];
  return fl * (1 - 0.5 * u);
};
const norm2 = (d: [number, number]): [number, number] => { const n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; };
/** a little laughing: head back, shoulders bobbing (as a small roll and lift of the card) */
const laughK = (t: number, ph: number) => Math.max(0, Math.sin(t * 1.7 + ph)) ** 2;

// ---------------- arm poses ----------------
const QIYAM_N: ArmPose = { E: [326, 470], W: [372, 446], hand: "dot" }, QIYAM_F: ArmPose = { E: [318, 474], W: [362, 452], hand: "dot" };
const DOWN_N: ArmPose = { E: [318, 470], W: [322, 600], hand: "open", ang: 1.45 }, DOWN_F: ArmPose = { E: [306, 470], W: [306, 600], hand: "open", ang: 1.5 };
const SHOULDER: ArmPose = { E: [392, 392], W: [474, 352], hand: "open", ang: 0.15 };
const mixArm = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({ E: [lerp(a.E[0], b.E[0], k), lerp(a.E[1], b.E[1], k)], W: [lerp(a.W[0], b.W[0], k), lerp(a.W[1], b.W[1], k)], hand: "open", ang: lerp(a.ang ?? 0, b.ang ?? 0, k) });

type Shot = { state: string; cam: Cam; focus: V3; cInf: number; trav: TravellerCard | null; others?: TravellerCard[] };

export const shotAt0 = (f: number): Shot & { world: string; kind: string } => {
  const sh = shotOf(f), t = f / FPS, a = sh.from, b = sh.to, u = clamp01((f - a) / Math.max(1, b - a)), tl = (f - a) / FPS, w = sh.world;
  const r = (s: Shot) => ({ ...s, world: w, kind: sh.kind });
  const put = (c: Card, p: V3, o: PutO = {}): TravellerCard => ({ pos: W(w, p), key: c.key, draw: c.draw as (p: Pen) => void, mirror: o.mirror, scale: o.scale, yaw: o.yaw, blob: o.blob, roll: o.roll });
  /** someone standing (walking `walking` metres so far, or still), facing dir */
  const man = (look: string, c: Cam, p: V3, walking: number | null, dir: [number, number], lk: string, extra: Parameters<typeof walker>[1] = {}, o: PutO = {}) => {
    const mir = mirrorFor(c, dir[0], dir[1]), L = lightOf(lk, c, mir);
    return put(walking === null ? walker(look, { light: L, shawlNear: mir, ...extra }) : walkC(look, walking, L, mir, extra), p, { mirror: mir, ...o });
  };
  /** seen from behind, walking away (a small bob and sway: far enough away that the card reads as walking) */
  const away = (look: string, c: Cam, p: V3, dist: number, lk: string, ph = 0) => {
    const s0 = Math.sin(((dist / STRIDE) * 0.5 + ph) * Math.PI * 2);
    return put(back(look, lightOf(lk, c)), [p[0], p[1] + 0.012 * Math.abs(s0), p[2]], { roll: 0.018 * s0 });
  };
  /** the group (road): laughing, phones out; then turned away; then walking off */
  const group = (c: Cam, phase: "laugh" | "turn" | "off", lk = "lamp"): TravellerCard[] => GROUP.map((g, i) => {
    const toC = norm2([GC[0] - g.p[0], GC[2] - g.p[2]]), out = norm2(g.out);
    if (phase === "laugh") { const k = laughK(t, g.laugh);
      return man(g.look, c, [g.p[0], 0.008 * k, g.p[2]], null, toC, lk, { headRot: -0.22 * k + (g.phone ? 0.25 * (1 - k) : 0), phone: g.phone && k < 0.5 ? 1 : 0 }, { roll: 0.025 * k * Math.sin(t * 9 + i) }); }
    const turnAt = (EV.turn as number[])[0] + 0.2 * i, turned = t >= turnAt;
    if (phase === "turn" || t < turnAt + 0.6) return man(g.look, c, g.p, null, turned ? out : toC, lk, { headRot: 0.2 });
    const d = Math.max(0, t - turnAt - 0.6) * 1.15;
    return man(g.look, c, [g.p[0] + out[0] * d, 0, g.p[2] + out[1] * d], d, out, lk);
  });
  switch (sh.kind) {
    // ======================= 43:67 close friends, enemies (blue hour, the streetlight) =======================
    case "roofGlide": { const c = glideCam([9, 17, 42], [1.5, 0.5, -4], [5.6, 6.2, 14], [1.9, 1.1, 0.6], u, 46, 42);
      const others = group(c, "laugh"); others.push(man(T, c, TRAV_G, null, norm2([GC[0] - TRAV_G[0], GC[2] - TRAV_G[2]]), "lamp", { headRot: -0.1 }));
      return r({ state: `road:1:0.35`, cam: c, focus: [1.9, 1.0, 0.8], cInf: 3, trav: null, others }); }
    case "groupOrbit": { const ang = (lerp(52, 128, ease(u)) * Math.PI) / 180, R0 = 4.4, c = cam([GC[0] + R0 * Math.sin(ang), 1.5 + 0.15 * u, GC[2] + R0 * Math.cos(ang)], [GC[0], 1.2, GC[2]], 46);
      const others = group(c, "laugh"); others.push(man(T, c, TRAV_G, null, norm2([GC[0] - TRAV_G[0], GC[2] - TRAV_G[2]]), "lamp", { headRot: -0.08 * laughK(t, 0.4) }));
      return r({ state: "road:1:0.38", cam: c, focus: [GC[0], 1.2, GC[2]], cInf: 7, trav: null, others }); }
    case "lampLow": { const c = glideCam([5.4, 0.32, -2.1], [2.2, 2.2, 1.0], [5.05, 0.4, -0.7], [2.0, 2.0, 1.1], u, 46, 44);
      const others = group(c, "laugh"); others.push(man(T, c, TRAV_G, null, norm2([GC[0] - TRAV_G[0], GC[2] - TRAV_G[2]]), "lamp"));
      return r({ state: "road:1:0.42", cam: c, focus: [GC[0], 1.4, GC[2]], cInf: 8, trav: null, others }); }
    case "turnBacks": { const c = glideCam([-2.8, 1.0, 3.2], [2.3, 1.5, 0.4], [-2.3, 1.15, 2.4], [2.3, 1.55, 0.5], u, 40);
      const others = group(c, "turn"); others.push(man(T, c, TRAV_G, null, norm2([GC[0] - TRAV_G[0], GC[2] - TRAV_G[2]]), "lamp", { headRot: 0.15 * smooth(u * 2) }));
      return r({ state: "road:1:0.48", cam: c, focus: [GC[0], 1.3, GC[2]], cInf: 6, trav: null, others }); }
    case "walkOff": { const c = glideCam([-0.6, 1.9, 8.6], [1.8, 0.9, 0.2], [-0.4, 5.2, 9.4], [1.7, 0.7, -0.2], u, 44, 48);
      const others = group(c, "off"); others.push(man(T, c, TRAV_G, null, [0, -1], "lamp", { headRot: 0.35 * smooth(u * 1.5), armN: DOWN_N, armF: DOWN_F }));
      return r({ state: `road:${q(lamp0At(t), 30)}:0.55`, cam: c, focus: [TRAV_G[0], 1.0, TRAV_G[2]], cInf: 3, trav: null, others }); }
    // ======================= "except the righteous": one friend comes back =======================
    case "handShoulder": { const c = glideCam([4.7, 1.38, 0.7], [1.2, 1.3, 1.6], [4.25, 1.36, 1.15], [1.2, 1.35, 1.55], u, 38);
      const [h0, h1] = EV.hand as [number, number], arrive = h0 - 0.15, k = smooth((t - h0) / (h1 - h0));
      const fromP: V3 = [0.4, 0, 5.0], toP: V3 = [1.48, 0, TRAV_G[2] + 0.4], wu = smooth(clamp01((t - sh.from / FPS) / (arrive - sh.from / FPS)));
      const fp = lerp3(fromP, toP, wu), fd = Math.hypot(toP[0] - fromP[0], toP[2] - fromP[2]) * wu;
      const pal = t < arrive ? man("pal", c, fp, fd, norm2([toP[0] - fromP[0], toP[2] - fromP[2]]), "lamp") : man("pal", c, toP, null, [0, -1], "lamp", { armN: mixArm(DOWN_N, SHOULDER, k), headRot: 0.05 });
      const me = man(T, c, TRAV_G, null, [0, -1], "lamp", { headRot: 0.35 - 0.4 * smooth((t - h1) / 0.6), armN: DOWN_N, armF: DOWN_F });
      return r({ state: "road:0:0.6", cam: c, focus: [1.3, 1.4, 1.6], cInf: 8, trav: me, others: [pal] }); }
    case "roadWalk": { const z0 = -1.5 - 1.2 * tl, c = glideCam([2.2, 3.2, z0 + 10.5], [0.9, 1.5, z0 - 30], [1.9, 2.4, z0 + 8.2], [0.9, 1.6, z0 - 30], u, 40, 38);
      return r({ state: "road:0:0.62", cam: c, focus: [1.0, 1.2, z0], cInf: 3, trav: away(T, c, [0.75, 0, z0], 1.2 * tl, "lamp"), others: [away("pal", c, [1.35, 0, z0 + 0.05], 1.2 * tl, "lamp", 0.5)] }); }
    // ======================= 43:68 no fear, nor grief: the bench under the stars =======================
    case "benchWide": { const c = glideCam([6.2, 2.6, 8.2], [-0.4, 1.6, -3], [4.8, 2.2, 6.8], [-0.4, 1.4, -3], u, 40);
      return r({ state: "field", cam: c, focus: [0, 0.8, 0], cInf: 3, trav: seated(T, c, [-0.38, 0, 0.02], put), others: [seated("pal", c, [0.4, 0, 0.02], put)] }); }
    case "benchClose": { const c = glideCam([3.4, 0.95, -1.15], [0, 0.82, 0.05], [2.55, 0.92, -0.85], [0, 0.85, 0.05], u, 38);
      return r({ state: "field", cam: c, focus: [0.2, 0.85, 0.02], cInf: 9, trav: seated(T, c, [-0.38, 0, 0.02], put), others: [seated("pal", c, [0.4, 0, 0.02], put)] }); }
    // ======================= 43:69 believed and were Muslims: side by side in the masjid =======================
    case "masjidRow": { const c = glideCam([4.1, 1.3, -0.9], [0, 0.95, -6], [4.0, 1.2, -3.2], [0, 0.9, -6], u, 38);
      const down = t >= (EV.qiyamToRuku as number);
      const pose = (look: string, p: V3) => { const mir = mirrorFor(c, 0, -1), L = lightOf("lantern", c, mir);
        return down ? put(ruku(look, L, mir), p, { mirror: mir }) : put(walker(look, { light: L, shawlNear: mir, armN: QIYAM_N, armF: QIYAM_F, headRot: 0.3 }), p, { mirror: mir }); };
      return r({ state: "masjid", cam: c, focus: [0, 1.0, -6], cInf: 7, trav: pose(T, [-0.45, 0, -6]), others: [pose("pal", [0.45, 0, -6])] }); }
    case "masjidSujud": { const c = glideCam([3.6, 0.95, -4.3], [0, 0.06, -6.0], [3.0, 0.86, -4.75], [0, 0.06, -6.0], u, 40);
      const mir = mirrorFor(c, 0, -1), L = lightOf("lantern", c, mir);
      return r({ state: "masjid", cam: c, focus: [0, 0.35, -6], cInf: 9, trav: put(sujood(T, L, mir), [-0.45, 0, -6], { mirror: mir }), others: [put(sujood("pal", L, mir), [0.45, 0, -6], { mirror: mir })] }); }
    // ======================= 43:70 enter: the sunrise (only light) =======================
    case "doorOut": { const c = glideCam([-0.45, 0.95, 2.4], [0.3, 1.9, -30], [-0.25, 1.15, 1.8], [0.3, 2.3, -30], u, 44);
      const z = SUNRISE.DOOR_Z - 5.4 - 1.0 * tl;
      return r({ state: `sunrise:${q(0.2 + 0.1 * u, 60)}`, cam: c, focus: [0.3, 1.2, z], cInf: 6, trav: man("travSil", c, [0.0, 0, z], 1.0 * tl, [0, -1], "sun"), others: [man("palSil", c, [0.62, 0, z + 0.15], 1.0 * tl, [0, -1], "sun")] }); }
    case "sunTrees": { const z = -10.5 - 0.9 * tl, c = glideCam([-6.2, 1.4, -1.2], [0.2, 1.7, z - 2], [1.8, 1.65, -2.3], [0.4, 1.9, z - 2], u, 40);
      return r({ state: `sunrise:${q(0.32 + 0.1 * u, 60)}`, cam: c, focus: [0.3, 1.2, z], cInf: 6, trav: man("travSil", c, [0.0, 0, z], 0.9 * tl, [0, -1], "sun"), others: [man("palSil", c, [0.6, 0, z + 0.1], 0.9 * tl, [0, -1], "sun")] }); }
    case "craneUp": { const z = -14.5 - 0.7 * tl, k = ease(u), c = cam([lerp(0.9, 0.4, k), lerp(1.2, 15, k), lerp(-8.6, -5.5, k)], [lerp(0.3, 0, k), lerp(1.5, 26, k * k), lerp(z - 6, -260, k)], lerp(42, 50, k));
      return r({ state: `sunrise:${q(0.45 + 0.35 * u, 60)}`, cam: c, focus: [0.3, 1.2, z], cInf: 4, trav: away("travSil", c, [0.0, 0, z], 0.7 * tl, "sun"), others: [away("palSil", c, [0.6, 0, z + 0.05], 0.7 * tl, "sun", 0.5)] }); }
    case "sunWalk": { const z = -19.5 - 0.85 * tl, c = glideCam([2.4, 0.26, z + 3.2], [0.2, 1.9, z - 8], [1.9, 0.3, z + 2.2], [0.2, 2.0, z - 8], u, 42);
      return r({ state: `sunrise:${q(0.8 + 0.2 * u, 60)}`, cam: c, focus: [0.3, 1.3, z], cInf: 7, trav: man("travSil", c, [0.0, 0, z], 0.85 * tl, [0, -1], "sun"), others: [man("palSil", c, [0.6, 0, z + 0.1], 0.85 * tl, [0, -1], "sun")] }); }
    // ======================= 43:71 golden trays and cups; whatever the souls desire =======================
    case "snowForest": { const c = glideCam([5, 2.0, 24], [-10, 6.5, -60], [2.5, 2.6, 17], [-12, 7.5, -60], u, 46);
      return r({ state: `snow:-200:${q(0.4 + 0.6 * u, 60)}`, cam: c, focus: [-6, 3, -20], cInf: 2, trav: null }); }
    case "trainDolly": { const cx = -14 + 7.2 * tl, head = cx - 4 + 10 * tl, c = cam([cx, 2.1, SNOW.RAIL_Z + 11.5], [cx + 9, 2.4, SNOW.RAIL_Z + 2.2], 44);
      return r({ state: `snow:${q(head, 60)}:0.8`, cam: c, focus: [cx + 6, 2.4, SNOW.RAIL_Z + 2.2], cInf: 3, trav: null }); }
    case "teaPour": { const C0 = ROOM.CUP0, c = glideCam([0.62, 0.62, 0.72], [C0[0], 0.37, C0[2]], [0.52, 0.56, 0.58], [C0[0], 0.37, C0[2]], u, 40);
      const [p0, p1] = EV.pour as [number, number];
      return r({ state: `room:${q(clamp01((t - p0) / (p1 - p0)), 60)}`, cam: c, focus: [C0[0], 0.37, C0[2]], cInf: 10, trav: null, others: circle(c, put, t) }); }
    case "teaGather": { const ang = (lerp(268, 302, ease(u)) * Math.PI) / 180, c = cam([2.7 * Math.sin(ang), 1.35, 2.7 * Math.cos(ang)], [0, 0.55, 0], 44);
      return r({ state: "room:1", cam: c, focus: [0, 0.6, 0], cInf: 7, trav: null, others: circle(c, put, t) }); }
    // ======================= "abide therein eternally": the snowy road under the stars =======================
    case "pullBack": { const z = 1.5 - 0.9 * tl, k = ease(clamp01((f - a) / (CARD_FROM + 20 - a)));
      const c = cam([lerp(0.5, 0.3, k), lerp(1.7, 8.5, k), lerp(z + 5.5, 34, k)], [0, lerp(1.2, 9, k * k), lerp(z - 6, -120, k)], lerp(40, 50, k));
      return r({ state: `night:${q(z, 20)}`, cam: c, focus: [0, 1.0, z], cInf: 3, trav: away(T, c, [-0.32, 0, z], 0.9 * tl, "stars"), others: [away("pal", c, [0.32, 0, z + 0.04], 0.9 * tl, "stars", 0.5)] }); }
  }
  throw new Error("no shot " + sh.kind);
};
/** sitting on the bench (facing -z), resting */
function seated(look: string, c: Cam, p: V3, put: (c: Card, p: V3, o?: PutO) => TravellerCard) {
  const mir = mirrorFor(c, 0, -1), L = lightOf("field", c, mir);
  return put({ key: `bench|${look}|${L}|${mir}`, draw: (pp) => withLook(LOOKS[look], () => travellerChair(pp, { light: L, arms: "rest", chair: false, shawlNear: mir })) }, p, { mirror: mir });
}
/** the friends round the low table (room): sitting cross-legged, facing the table */
const SEATS: { look: string; ang: number; arms: SitArms }[] = [{ look: T, ang: 40, arms: "cup" }, { look: "pal", ang: 110, arms: "receive" }, { look: "w3", ang: 180, arms: "laugh" }, { look: "w1", ang: 250, arms: "listen" }, { look: "w6", ang: 320, arms: "cup" }];
function circle(c: Cam, put: (c: Card, p: V3, o?: PutO) => TravellerCard, t: number) {
  return SEATS.map((s, i) => { const a = (s.ang * Math.PI) / 180, p: V3 = [1.0 * Math.sin(a), 0, 1.0 * Math.cos(a)], dir: [number, number] = [-Math.sin(a), -Math.cos(a)];
    const mir = mirrorFor(c, dir[0], dir[1]), L = lightOf("room", c, mir);
    return put(sit(s.look, s.arms, t + i * 0.7, L, mir), p, { mirror: mir }); });
}

export type FrameInfo = { frame: Frame; shot: PShot };
/** a very light handheld float (calm: barely there) */
export const shotAt = (f: number): FrameInfo => {
  const s = shotAt0(f), sh = shotOf(f), hh = handheld(f, 0.5);
  // the look point at most 8 m ahead (same direction): the collision check casts a ray from it back to the camera, and a
  // far look point behind trees would yank the camera forward
  const d = [s.cam.look[0] - s.cam.pos[0], s.cam.look[1] - s.cam.pos[1], s.cam.look[2] - s.cam.pos[2]], n = Math.hypot(d[0], d[1], d[2]), kk = Math.min(1, 8 / n);
  const look: V3 = [s.cam.pos[0] + d[0] * kk, s.cam.pos[1] + d[1] * kk, s.cam.pos[2] + d[2] * kk];
  const c = { ...s.cam, pos: add(W(s.world, s.cam.pos), hh.pos), look: add(W(s.world, look), [hh.look[0] * kk, hh.look[1] * kk, hh.look[2] * kk]) };
  return { frame: { set: "friends", state: s.state, t: f / FPS, plan: { cam: c, focus: W(s.world, s.focus), cInf: s.cInf, nearScale: 1.6 }, traveller: s.trav, others: s.others }, shot: sh };
};
export const accentAt = (_f: number): Accent => ({ punch: 0, shake: 0, flash: 0, warm: false });
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200), v = new THREE.Vector3();
export const project = (f: number, p: V3) => { applyCam(pcam, shotAt(f).frame.plan.cam); pcam.updateProjectionMatrix(); v.set(...p).project(pcam); return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, behind: v.z > 1 }; };
/** a gentle lift for the darkest night shots, per shot */
const LIFT: Record<string, number> = {};
/** the film look: soft grain, gentle lens breathing; soft blur on dissolves and sky fades, a short blur on match cuts */
export const fxAt = (f: number): FrameFx => {
  const t = f / FPS; let bx = 0, by = 0, flash = 0;
  for (const tr of TRANSITIONS) { const d = Math.abs(f - tr.f);
    if ((tr.kind === "dissolve" || tr.kind === "sky") && d < 12) { const k = 1 - d / 12; bx = Math.max(bx, 5 * k); by = Math.max(by, 5 * k); }
    if (tr.kind === "leak" && d < 14) { const k = 1 - d / 14; bx = Math.max(bx, 3 * k); by = Math.max(by, 3 * k); flash = Math.max(flash, 0.12 * k); }
    if (tr.kind === "match" && d < 4) { const k = 1 - d / 4; bx = Math.max(bx, 14 * k); } }
  const k = shotOf(f).kind, breathe = 1.006 + 0.004 * Math.sin(t * 0.5);
  return { blurX: bx, blurY: by, ca: 0.6, glitch: 0, flash, vignette: 0.9, grain: true, zoom: { scale: breathe, x: 540, y: 900, blur: 0 }, css: `contrast(1.04) saturate(1.06) brightness(${LIFT[k] ?? 1})` };
};
export const pitchAt = (f: number) => { const c = shotAt(f).frame.plan.cam, dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2]; return (-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI; };
void ROAD; void FIELD;
