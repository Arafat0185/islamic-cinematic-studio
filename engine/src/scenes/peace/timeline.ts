// Video 012 "Leave It To Time": the drive home. An Arabic voice (a TikTok sound added in TikTok, not in our file) over a
// night drive in the rain: the Traveller alone at the wheel; flashes of the things he tried to fix (an argument at a
// café, a cracked phone, a broken watch, unpaid bills) match-cut back to his hands gripping the wheel; his grip loosens,
// the wipers clear the glass; a lay-by above the city; the city shrinking in the mirror; a time-lapse sky and a tree
// losing and growing its leaves; the things made whole again; an empty road as the sky lightens. Then Sheikh Yasser
// Al-Dossari's recitation of Ash-Sharh 94:5-8 (in our file): dawn over the motorway, gold on the wet windscreen, a small
// masjid at sunrise, his feet on the wet ground, the doorway, a crane up into the light. Always moving; a new shot every
// 2.5-4 s (the flashes are quicker). Faceless; men only. The camera never looks steeper than 45 degrees down on a person.
// Timing: videos/012-leave-it-to-time/timing.json; shots: shots.json.
import * as THREE from "three";
import { Cam, V3, clamp01, smooth, applyCam } from "../../camera/ease";
import { light2D } from "../../render/card";
import type { Pen } from "../../draw/toon";
import { withLook } from "../../characters/traveller";
import { travellerChair } from "../../characters/travellerPoses";
import { walker, back, front, reachArm, LOOKS, type Card } from "../../characters/people";
import { cam, handheld } from "../toolkit/timeline";
import type { Accent } from "../../film/film";
import { SET_OFFSET, Frame, TravellerCard, FrameFx } from "../../story/story";
import { PEACE_AREAS, CAR, CAFE, DESK, MASJID } from "../../sets/peace";
import { driver, handsWheel } from "./cards";
import TIMING from "../../../../videos/012-leave-it-to-time/timing.json";
import STORY from "../../../../videos/012-leave-it-to-time/shots.json";

export const FPS = TIMING.fps;
export const F = (s: number) => Math.round(s * FPS);
export const FRAMES = Math.round(TIMING.length * FPS);
export const CARD_FROM = F(TIMING.cardFrom);
export const EV = STORY.events;
export type PShot = { kind: string; world: string; from: number; to: number };
export const SHOTS: PShot[] = STORY.shots.map((s, i, a) => ({ kind: s.kind, world: s.world, from: F(s.at), to: i + 1 < a.length ? F(a[i + 1].at) : FRAMES }));
export const shotOf = (f: number): PShot => { let s = SHOTS[0]; for (const x of SHOTS) if (f >= x.from) s = x; return s; };
export const TRANSITIONS = (EV.transitions as [number, string][]).map(([t, k]) => ({ f: F(t), kind: k }));
export const CHARACTER_SHOTS = new Set(["droneOpen", "backSeat", "cafeArgue", "hands1", "hands2", "hands3", "handsGrip", "breathe", "laybyPull", "bonnet", "rainSoft", "cafeHand",
  "wheelLow", "emptyRoad", "dawnDrone", "goldGlass", "sunDrops", "parkMasjid", "feetWalk", "doorway", "craneUp"]);

const q = (v: number, n: number) => Math.round(v * n) / n;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ease = (u: number) => smooth(u) * 0.75 + clamp01(u) * 0.25;
const glideCam = (p0: V3, l0: V3, p1: V3, l1: V3, u: number, fov0: number, fov1 = fov0): Cam => { const k = ease(u); return cam(lerp3(p0, p1, k), lerp3(l0, l1, k), lerp(fov0, fov1, k)); };
export const W = (w: string, p: V3): V3 => add(add(p, SET_OFFSET.peace), PEACE_AREAS[w]);
/** car-local (his car on the motorway) -> road-area local */
const C = (p: V3): V3 => [CAR.X + p[0], p[1], p[2]];
const camRight = (c: Cam) => { const f = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(); return new THREE.Vector3(-f.z, 0, f.x); };
const LIGHT: Record<string, V3> = { lamp: [0.3, 0.9, -0.2], dawn: [0.1, 0.3, -1], cafe: [0.3, 0.8, 0.3], layby: [-0.5, 0.6, 0.4], masjid: [-0.55, 0.3, -0.5], desk: [0.6, 0.8, -0.2] };
const lightOf = (k: string, c: Cam, mirror = false) => q(light2D(new THREE.Vector3(...LIGHT[k]).normalize(), camRight(c), mirror), 30);
const mirrorFor = (c: Cam, dx: number, dz: number) => { const r = camRight(c); return dx * r.x + dz * r.z < 0; };
type PutO = { mirror?: boolean; scale?: number; yaw?: number; blob?: string | null; roll?: number };
const STRIDE = 0.36;
const walkC = (look: string, dist: number, L: number, mirror: boolean) => walker(look, { phase: q(0.25 + dist / (2 * STRIDE), 240), k: 1, stride: Math.round(STRIDE / 0.00216), light: L, shawlNear: mirror, swing: 0.55 });
LOOKS.frd = { skin: "#9a6a48", thobe: "#2f4a5a", shawl: "#c8a060", kufi: "#f2eee3", beard: "#1a1416" };
const T = "traveller";

// ---------------- curves over the film ----------------
const curve = (pts: number[][], t: number) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return pts[pts.length - 1][1]; };
export const rainAt = (t: number) => curve(EV.rain as number[][], t);
export const dawnAt = (t: number) => curve(EV.dawn as number[][], t);
/** his speed (m/s): 25 on the motorway, slowing on the empty road, an easy 16 at dawn */
const speedAt = (t: number) => { const [a, b] = EV.slow as number[]; if (t < a) return 25; if (t < b) return lerp(25, 9, smooth((t - a) / (b - a))); return lerp(9, 16, smooth((t - b) / 3)); };
const DIST: number[] = (() => { const d = [0]; for (let f = 1; f <= FRAMES; f++) d.push(d[f - 1] + speedAt((f - 0.5) / FPS) / FPS); return d; })();
export const distAt = (f: number) => DIST[Math.max(0, Math.min(FRAMES, f))];
export const gripAt = (t: number) => { const [a, b] = EV.loosen as number[]; return 1 - smooth((t - a) / (b - a)); };
const breathAt = (t: number) => Math.exp(-(((t - (EV.breath as number)) / 0.6) ** 2));
const roadState = (f: number, o: Partial<Record<"wipT" | "ind" | "wheel" | "mir" | "clear" | "tr" | "glass" | "cab", number>> = {}) => {
  const t = f / FPS, rain = rainAt(t), dawn = dawnAt(t);
  const tr = o.tr ?? (t > 37.4 ? Math.max(0, 1 - (t - 37.4) / 1.5) : 1);
  return `road|s=${q(distAt(f), 100)}|t0=${q(t, 100)}|rain=${q(rain, 50)}|glass=${q(o.glass ?? Math.max(rain, t > 41 ? 0.7 : 0), 50)}|dawn=${q(dawn, 100)}|tr=${q(tr, 20)}|wipT=${q(o.wipT ?? -1, 100)}|ind=${o.ind ?? 0}|wheel=${o.wheel ?? 1}|mir=${q(o.mir ?? 0, 60)}|clear=${q(o.clear ?? 0, 30)}|cab=${q(o.cab ?? 0.7, 20)}`;
};

type Shot = { state: string; cam: Cam; focus: V3; cInf: number; trav: TravellerCard | null; others?: TravellerCard[] };

export const shotAt0 = (f: number): Shot & { world: string; kind: string } => {
  const sh = shotOf(f), t = f / FPS, a = sh.from, b = sh.to, u = clamp01((f - a) / Math.max(1, b - a)), tl = (f - a) / FPS, w = sh.world;
  const r = (s: Shot) => ({ ...s, world: w, kind: sh.kind });
  const put = (c: Card, p: V3, o: PutO = {}): TravellerCard => ({ pos: W(w, p), key: c.key, draw: c.draw as (p: Pen) => void, mirror: o.mirror, scale: o.scale, yaw: o.yaw, blob: o.blob, roll: o.roll });
  /** him at the wheel of his car (side view), facing -z (or `fwd`) */
  const atWheel = (c: Cam, lk: string, seat: V3 = C(CAR.SEAT), fwd: [number, number] = [0, -1]) => { const mir = mirrorFor(c, fwd[0], fwd[1]), L = lightOf(lk, c, mir);
    return put(driver(T, gripAt(t), breathAt(t), L, mir), seat, { mirror: mir, blob: null }); };
  const hands = (c: Cam, lk = "lamp") => put(handsWheel(T, gripAt(t), t, lightOf(lk, c)), C([CAR.WHEEL[0], CAR.WHEEL[1] - 0.34, CAR.WHEEL[2] + 0.02]), { scale: 0.379, blob: null });
  const HEADTOP = CAR.HIP + 0.98;
  switch (sh.kind) {
    // ======================= "I believe a person finds more peace in life": driving alone at night =======================
    case "droneOpen": { const c = glideCam(C([16, 26, 46]), C([0, 0, -34]), C([5.2, 6.5, 13]), C([0, 1.0, -7]), u, 44, 42);
      return r({ state: roadState(f), cam: c, focus: C([0, 1, 0]), cInf: 2, trav: atWheel(c, "lamp") }); }
    case "backSeat": { const c = glideCam(C([0.14, 1.24, 1.06]), C([0.36, 1.08, -6]), C([0.2, 1.23, 0.8]), C([0.36, 1.1, -6]), u, 62, 56);
      const mir = false, L = lightOf("lamp", c, mir);
      return r({ state: roadState(f, { cab: 1.6 }), cam: c, focus: C([0.4, 1.3, 0.1]), cInf: 7, trav: put(back(T, L), C([0.4, HEADTOP - 1.88, 0.1]), { blob: null }) }); }
    // ======================= "when they realise they can't fix everything": flashes, match-cut to his hands =======================
    case "cafeArgue": { const c = glideCam([1.7, 1.28, 2.3], [0, 1.0, 0], [1.35, 1.22, 1.85], [0, 1.0, 0], u, 40);
      const mT = mirrorFor(c, 1, 0), mF = mirrorFor(c, -1, 0);
      const me = put({ key: `cafeT|${lightOf("cafe", c, mT)}|${mT}`, draw: (p) => withLook(LOOKS[T], () => travellerChair(p, { light: lightOf("cafe", c, mT), arms: "type", tilt: -0.7, chair: true, shawlNear: mT })) }, [-0.62, 0, 0], { mirror: mT });
      const wv = q(t * 2.4, 12), fr = put({ key: `cafeF|${wv}|${lightOf("cafe", c, mF)}|${mF}`, draw: (p) => withLook(LOOKS.frd, () => travellerChair(p, { light: lightOf("cafe", c, mF), arms: "wave", wave: wv, tilt: 0.2, chair: true, shawlNear: mF })) }, [0.62, 0, 0], { mirror: mF });
      return r({ state: "cafe", cam: c, focus: [0, 1.0, 0], cInf: 9, trav: me, others: [fr] }); }
    case "hands1": case "hands2": case "hands3": case "handsGrip": {
      const P: Record<string, [V3, V3, V3, V3, number]> = {
        hands1: [[0.4, 1.44, 0.24], [0.4, 1.0, -0.42], [0.4, 1.42, 0.16], [0.4, 1.0, -0.42], 58],
        hands2: [[0.02, 1.38, 0.14], [0.42, 1.0, -0.42], [0.08, 1.36, 0.06], [0.42, 1.0, -0.42], 54],
        hands3: [[0.66, 1.36, 0.08], [0.47, 1.05, -0.42], [0.62, 1.35, 0.02], [0.47, 1.05, -0.42], 48],
        handsGrip: [[0.4, 1.4, 0.16], [0.4, 1.0, -0.42], [0.4, 1.45, 0.3], [0.4, 1.0, -0.42], 58] };
      const [p0, l0, p1, l1, fov] = P[sh.kind], c = glideCam(C(p0), C(l0), C(p1), C(l1), u, fov);
      return r({ state: roadState(f, { wheel: 0, cab: 2.2 }), cam: c, focus: C(CAR.WHEEL), cInf: 12, trav: hands(c) }); }
    case "phoneCrack": { const P0 = DESK.PHONE, top = DESK.TOP, c = glideCam([P0[0] + 0.22, top + 0.3, P0[2] + 0.36], [P0[0], top, P0[2]], [P0[0] + 0.12, top + 0.25, P0[2] + 0.27], [P0[0], top, P0[2]], u, 36);
      return r({ state: "desk|whole=0", cam: c, focus: [P0[0], top, P0[2]], cInf: 14, trav: null }); }
    case "watchBroken": case "watchTick": { const P0 = DESK.WATCH, top = DESK.TOP, wh = sh.kind === "watchTick";
      const c = glideCam([P0[0] + 0.18, top + 0.2, P0[2] + 0.24], [P0[0], top + 0.01, P0[2]], [P0[0] + 0.06, top + 0.17, P0[2] + 0.22], [P0[0], top + 0.01, P0[2]], u, 32);
      return r({ state: `desk|whole=${wh ? 1 : 0}`, cam: c, focus: [P0[0], top, P0[2]], cInf: 16, trav: null }); }
    case "billsStack": { const P0 = DESK.BILLS, top = DESK.TOP, c = glideCam([P0[0] + 0.1, top + 0.45, P0[2] + 0.42], [P0[0], top, P0[2]], [P0[0] + 0.02, top + 0.38, P0[2] + 0.3], [P0[0], top, P0[2]], u, 38);
      return r({ state: "desk|whole=0", cam: c, focus: [P0[0], top, P0[2]], cInf: 12, trav: null }); }
    // ======================= "not everything needs fixing": he breathes out; the wipers clear the glass =======================
    case "breathe": { const c = glideCam(C([2.5, 1.36, 0.55]), C([0.4, 1.12, -0.1]), C([2.35, 1.3, -0.35]), C([0.4, 1.1, -0.2]), u, 38);
      return r({ state: roadState(f, { cab: 1.4 }), cam: c, focus: C([0.4, 1.15, -0.1]), cInf: 9, trav: atWheel(c, "lamp") }); }
    case "wipers": { const [w0] = EV.wipe as number[], c = glideCam(C([0.4, 1.37, 0.1]), C([0.1, 1.15, -20]), C([0.4, 1.36, -0.04]), C([0.0, 1.2, -20]), u, 46);
      return r({ state: roadState(f, { wipT: t - w0, clear: smooth((t - w0) / 1.7), cab: 1.0 }), cam: c, focus: C([0, 1.2, -20]), cInf: 3, trav: null }); }
    // ======================= "Some things require acceptance": the lay-by above the city =======================
    case "laybyPull": { const k = laybyK(t), pc = laybyCar(k), c = glideCam([-9, 4.6, 19], [pc.x * 0.5, 0.4, pc.z - 12], [-4.5, 3.4, 12.5], [pc.x * 0.5, 0.4, pc.z - 12], u, 44, 42);
      const seat = carToLocal(pc, CAR.SEAT), fwd: [number, number] = [-Math.sin(pc.hd), -Math.cos(pc.hd)];
      return r({ state: `layby|car=${q(pc.x, 100)},${q(pc.z, 100)},${q(pc.hd, 1000)}|roll=${q(pc.dist, 100)}|ind=${t < (EV.indicator as number[])[1] ? 1 : 0}|lights=1`, cam: c, focus: [pc.x, 1, pc.z], cInf: 2, trav: atWheel(c, "layby", seat, fwd) }); }
    case "bonnet": { const me: V3 = [-0.12, 0.52, -1.95], ang = (lerp(32, 58, ease(u)) * Math.PI) / 180, R0 = lerp(3.4, 3.0, u);
      const c = cam([me[0] + R0 * Math.sin(ang), 1.55, me[2] + R0 * Math.cos(ang)], [me[0] - 1.2, 0.9, me[2] - 7], 42);
      const mir = mirrorFor(c, 0, -1), L = lightOf("layby", c, mir);
      const card = put({ key: `bonnet|${L}|${mir}`, draw: (p) => withLook(LOOKS[T], () => travellerChair(p, { light: L, arms: "rest", chair: false, shawlNear: mir })) }, me, { mirror: mir, blob: null });
      return r({ state: `layby|car=0,0,0|lights=0`, cam: c, focus: [me[0], 1.1, me[2]], cInf: 6, trav: card }); }
    // ======================= "Some things require distance": the city shrinking in the mirror; the drone pulls back =======================
    case "mirror": { const c = glideCam(C([0.26, 1.39, 0.06]), C(CAR.MIRROR), C([0.2, 1.395, -0.04]), C(CAR.MIRROR), u, 26, 24);
      return r({ state: roadState(f, { mir: ease(u), cab: 1.2 }), cam: c, focus: C(CAR.MIRROR), cInf: 10, trav: null }); }
    case "dronePull": { const k = ease(u), c = cam(C([lerp(2.2, 7, k), lerp(4.2, 30, k), lerp(10, 64, k)]), C([0, lerp(0.6, 0, k), lerp(-4, -46, k)]), lerp(42, 48, k));
      return r({ state: roadState(f), cam: c, focus: C([0, 1, 0]), cInf: 2, trav: atWheel(c, "lamp") }); }
    // ======================= "leave them to time": the turning sky; the tree's seasons =======================
    case "skyLapse": { const c = glideCam([13, 1.2, 17], [-2, 22, -30], [12, 1.3, 15.6], [-4, 23, -30], u, 54);
      return r({ state: `tree|lapse=${q(u, 120)}|leaves=1|autumn=0`, cam: c, focus: [-3, 14, -18], cInf: 2, trav: null }); }
    case "treeLapse": { const c = glideCam([9.5, 2.0, 14.5], [0, 4.6, 0], [7.6, 2.5, 12.2], [0, 4.8, 0], u, 44);
      const shed = smooth(u / 0.45), grow = smooth((u - 0.55) / 0.45), lv = u < 0.5 ? 1 - 0.97 * shed : 0.03 + 0.97 * grow;
      return r({ state: `tree|lapse=${q(1 + u, 120)}|leaves=${q(lv, 120)}|autumn=${q(u < 0.5 ? shed : 0, 60)}|fresh=${q(u < 0.5 ? 0 : 1 - grow * 0.6, 60)}`, cam: c, focus: [0, 4.5, 0], cInf: 3, trav: null }); }
    // ======================= "Because time, SubhanAllah": the rain softening =======================
    case "rainSoft": { const c = glideCam(C([1.95, 0.9, -3.4]), C([0.2, 1.0, 0.3]), C([1.85, 1.0, -1.8]), C([0.2, 1.05, 0.4]), u, 42);
      return r({ state: roadState(f, { cab: 1.4 }), cam: c, focus: C([0.4, 1.1, -0.3]), cInf: 6, trav: atWheel(c, "lamp") }); }
    // ======================= "has a way of healing": the same things, whole =======================
    case "cafeHand": { const c = glideCam([1.45, 1.36, 2.1], [0, 1.15, 0.3], [1.05, 1.3, 1.65], [0, 1.15, 0.3], u, 40);
      const mT = mirrorFor(c, 1, 0), mF = mirrorFor(c, -1, 0), sk = q(t * 2.2, 24);
      const me = put(walker(T, { light: lightOf("cafe", c, mT), shawlNear: mT, armN: reachArm(sk, 0), headRot: 0.05 }), [-0.33, 0, 0.3], { mirror: mT });
      const fr = put(walker("frd", { light: lightOf("cafe", c, mF), shawlNear: mF, armN: reachArm(sk, 0), headRot: 0.05 }), [0.33, 0, 0.3], { mirror: mF });
      return r({ state: "cafe", cam: c, focus: [0, 1.2, 0.3], cInf: 8, trav: me, others: [fr] }); }
    // ======================= "The very things you tried...": the empty road; the sky lightening =======================
    case "wheelLow": { const c = glideCam(C([1.55, 0.32, 2.9]), C([0.55, 0.55, -4]), C([1.5, 0.36, 2.1]), C([0.5, 0.6, -4]), u, 46);
      return r({ state: roadState(f), cam: c, focus: C([0.86, 0.4, -1.45]), cInf: 5, trav: atWheel(c, "lamp") }); }
    case "emptyRoad": { const c = glideCam(C([3.2, 2.5, 15]), C([0, 1.2, -30]), C([2.1, 2.0, 10.5]), C([0, 1.3, -30]), u, 44);
      return r({ state: roadState(f, { tr: 0 }), cam: c, focus: C([0, 1, 0]), cInf: 3, trav: atWheel(c, "lamp") }); }
    // ======================= 94:5-6 "with hardship will be ease": dawn breaks =======================
    case "dawnDrone": { const c = glideCam(C([-9, 23, 32]), C([0, 0, -44]), C([-4, 13, 18]), C([0, 0.5, -30]), u, 46, 44);
      return r({ state: roadState(f, { tr: 0.15 }), cam: c, focus: C([0, 1, 0]), cInf: 2, trav: atWheel(c, "dawn") }); }
    case "goldGlass": { const c = glideCam(C([-0.12, 1.3, 0.3]), C([0.15, 1.2, -8]), C([0.0, 1.28, 0.06]), C([0.2, 1.22, -8]), u, 50);
      return r({ state: roadState(f, { tr: 0.15, glass: 0.75, cab: 1.4 }), cam: c, focus: C([0, 1.2, -0.65]), cInf: 6, trav: atWheel(c, "dawn") }); }
    case "sunDrops": { const c = glideCam(C([-0.9, 1.62, -2.6]), C([0.2, 1.22, -0.5]), C([-0.55, 1.58, -2.4]), C([0.28, 1.22, -0.45]), u, 34);
      const L = lightOf("dawn", c);
      return r({ state: roadState(f, { tr: 0.15, glass: 0.75 }), cam: c, focus: C([0, 1.27, -0.64]), cInf: 9, trav: put(front(T, "down", L), C([0.4, HEADTOP - 1.88, 0.08]), { blob: null }) }); }
    // ======================= 94:7 "when you have finished, then stand up": the masjid at sunrise =======================
    case "parkMasjid": { const P0 = MASJID.PARK, k = clamp01((t - (sh.from / FPS)) / ((EV.parked as number) - sh.from / FPS)), z = P0[2] + 8 * (1 - k) ** 2;
      const [d0, d1] = EV.doorOpen as number[], door = smooth((t - d0) / (d1 - d0)), out = t >= (EV.stepOut as number);
      const c = glideCam([9.6, 1.7, 3.2], [3.2, 1.1, -5], [8.2, 1.6, 1.6], [3.0, 1.1, -5.6], u, 42);
      const me = out ? (() => { const mir = mirrorFor(c, -0.25, -0.97), L = lightOf("masjid", c, mir), d = Math.max(0, t - (EV.stepOut as number) - 0.3) * 1.1;
        const p: V3 = [P0[0] + 1.45 - 0.25 * d, 0, P0[2] - 0.5 - 0.97 * d]; return put(d > 0 ? walkC(T, d, L, mir) : walker(T, { light: L, shawlNear: mir }), p, { mirror: mir }); })()
        : atWheel(c, "masjid", [P0[0] + CAR.SEAT[0], CAR.SEAT[1], z + CAR.SEAT[2]]);
      return r({ state: `masjid|car=${P0[0]},${q(z, 100)},0|door=${q(door, 30)}|roll=${q(-(z - P0[2]), 100)}|lights=0.5`, cam: c, focus: [P0[0], 1.0, P0[2]], cInf: 4, trav: me }); }
    case "feetWalk": { const dir: [number, number] = [-0.25, -0.97], d = 0.6 + 1.15 * tl, P0: V3 = [MASJID.PARK[0] + 1.45 - 0.25 * d, 0, MASJID.PARK[2] - 0.5 - 0.97 * d];
      const pr: [number, number] = [-dir[1], dir[0]], c = cam([P0[0] - dir[0] * 2.2 + pr[0] * 1.3, 0.42, P0[2] - dir[1] * 2.2 + pr[1] * 1.3], [P0[0] + dir[0] * 0.8, 0.45, P0[2] + dir[1] * 0.8], 44);
      const mir = mirrorFor(c, dir[0], dir[1]), L = lightOf("masjid", c, mir);
      return r({ state: `masjid|car=${MASJID.PARK[0]},${MASJID.PARK[2]},0|door=1|lights=0.4`, cam: c, focus: [P0[0], 0.2, P0[2]], cInf: 10, trav: put(walkC(T, d, L, mir), P0, { mirror: mir }) }); }
    // ======================= 94:8 "to your Lord direct your longing": the doorway; the crane up =======================
    case "doorway": case "craneUp": { const me: V3 = [0, 0, MASJID.DOOR[2] + 0.18];
      const c = sh.kind === "doorway" ? glideCam([0.95, 1.12, -5.0], [0, 1.35, me[2]], [0.6, 1.2, -6.3], [0, 1.4, me[2]], u, 40)
        : (() => { const k = ease(clamp01((f - a) / (CARD_FROM + 20 - a))); return cam([lerp(0.6, 0.0, k), lerp(1.2, 15, k), lerp(-6.3, -1.0, k)], [lerp(0, -18, k * k), lerp(1.4, 16, k), lerp(me[2], -60, k)], lerp(40, 50, k)); })();
      const L = lightOf("masjid", c);
      return r({ state: `masjid|car=${MASJID.PARK[0]},${MASJID.PARK[2]},0|door=1|lights=0.3`, cam: c, focus: [0, 1.3, me[2]], cInf: 5, trav: put(front(T, "down", L, 0.004 * Math.sin(t * 1.3)), me) }); }
  }
  throw new Error("no shot " + sh.kind);
};

// ---------------- the lay-by: the car turns in off the road (left, with its indicator) and stops facing the city ----------------
const laybyK = (t: number) => { const a = shotOf(F(t)).from / FPS, b = EV.stop as number; const u = clamp01((t - a) / (b - a)); return 1 - (1 - u) ** 2.2; };
const bez = (p: number[][], k: number) => { const m = 1 - k; return [0, 1].map((i) => m * m * m * p[0][i] + 3 * m * m * k * p[1][i] + 3 * m * k * k * p[2][i] + k * k * k * p[3][i]); };
const PATH = [[-34, 8.5], [-6, 8.5], [0, 6], [0, 0]];
const laybyCar = (k: number) => { const [x, z] = bez(PATH, k), [x2, z2] = bez(PATH, Math.min(1, k + 0.002)), [x0, z0] = bez(PATH, Math.max(0, k - 0.002));
  const dx = x2 - x0, dz = z2 - z0, hd = Math.atan2(-dx, -dz);
  let dist = 0; for (let i = 1; i <= 40; i++) { const [xa, za] = bez(PATH, (k * (i - 1)) / 40), [xb, zb] = bez(PATH, (k * i) / 40); dist += Math.hypot(xb - xa, zb - za); }
  return { x, z, hd, dist }; };
const carToLocal = (pc: { x: number; z: number; hd: number }, p: V3): V3 => { const c = Math.cos(pc.hd), s = Math.sin(pc.hd); return [pc.x + p[0] * c + p[2] * s, p[1], pc.z - p[0] * s + p[2] * c]; };

export type FrameInfo = { frame: Frame; shot: PShot };
export const shotAt = (f: number): FrameInfo => {
  const s = shotAt0(f), sh = shotOf(f), inside = ["backSeat", "hands1", "hands2", "hands3", "handsGrip", "wipers", "mirror", "goldGlass"].includes(sh.kind), hh = handheld(f, inside ? 0.25 : 0.5);
  const d = [s.cam.look[0] - s.cam.pos[0], s.cam.look[1] - s.cam.pos[1], s.cam.look[2] - s.cam.pos[2]], n = Math.hypot(d[0], d[1], d[2]), kk = Math.min(1, 8 / n);
  const look: V3 = [s.cam.pos[0] + d[0] * kk, s.cam.pos[1] + d[1] * kk, s.cam.pos[2] + d[2] * kk];
  const c = { ...s.cam, pos: add(W(s.world, s.cam.pos), hh.pos), look: add(W(s.world, look), [hh.look[0] * kk, hh.look[1] * kk, hh.look[2] * kk]) };
  return { frame: { set: "peace", state: s.state, t: f / FPS, plan: { cam: c, focus: W(s.world, s.focus), cInf: s.cInf, nearScale: 1.6 }, traveller: s.trav, others: s.others }, shot: sh };
};
export const accentAt = (_f: number): Accent => ({ punch: 0, shake: 0, flash: 0, warm: false });
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200), v = new THREE.Vector3();
export const project = (f: number, p: V3) => { applyCam(pcam, shotAt(f).frame.plan.cam); pcam.updateProjectionMatrix(); v.set(...p).project(pcam); return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, behind: v.z > 1 }; };
/** a gentle lift for the darkest rainy shots */
const LIFT: Record<string, number> = { rainSoft: 1.3, wheelLow: 1.3 };
/** the film look: soft grain, slow lens breathing; blur through the rain dissolves and dissolves, a short blur on match cuts */
export const fxAt = (f: number): FrameFx => {
  const t = f / FPS; let bx = 0, by = 0, flash = 0;
  for (const tr of TRANSITIONS) { const d = Math.abs(f - tr.f);
    if ((tr.kind === "dissolve" || tr.kind === "rain") && d < 12) { const k = 1 - d / 12; bx = Math.max(bx, (tr.kind === "rain" ? 7 : 5) * k); by = Math.max(by, (tr.kind === "rain" ? 7 : 5) * k); }
    if (tr.kind === "streak" && d < 10) { const k = 1 - d / 10; bx = Math.max(bx, 10 * k); by = Math.max(by, 2 * k); flash = Math.max(flash, 0.1 * k); }
    if (tr.kind === "match" && d < 3) { const k = 1 - d / 3; bx = Math.max(bx, 12 * k); } }
  const breathe = 1.006 + 0.004 * Math.sin(t * 0.5);
  return { blurX: bx, blurY: by, ca: 0.7, glitch: 0, flash, vignette: 0.95, grain: true, zoom: { scale: breathe, x: 540, y: 900, blur: 0 }, css: `contrast(1.06) saturate(1.05) brightness(${LIFT[shotOf(f).kind] ?? 1})` };
};
export const pitchAt = (f: number) => { const c = shotAt(f).frame.plan.cam, dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2]; return (-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI; };
void CAFE;
