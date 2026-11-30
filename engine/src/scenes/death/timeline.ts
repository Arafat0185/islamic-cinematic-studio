// Video 010 "Live As You Wish": a man shouting at a burial (part 1), then a recitation of At-Tahrim 66:8 (part 2) -
// a TikTok sound added in TikTok, NOT in our file. Part 1 is in your face: a cold graveyard, a faceless crowd round an
// open grave, handheld shake, crash zooms, whip pans, Dutch angles, a camera inside the grave looking up, hard cuts on
// every shouted line. Part 2 slows everything: a grey lake, a masjid at night, a lamp in the rain. Faceless; men only;
// no being from the unseen; no gore. Never steeper than 45 degrees down on a person (the shroud counts as one).
// Timing: videos/010-live-as-you-wish/timing.json; shots: shots.json.
import * as THREE from "three";
import { Cam, V3, clamp01, smooth, applyCam } from "../../camera/ease";
import { light2D } from "../../render/card";
import type { Pen } from "../../draw/toon";
import { withLook } from "../../characters/traveller";
import { travellerChair, type ArmPose } from "../../characters/travellerPoses";
import { walker, sujood, stoop, LOOKS, type Card } from "../../characters/people";
import { cam } from "../toolkit/timeline";
import type { Accent } from "../../film/film";
import { SET_OFFSET, Frame, TravellerCard, FrameFx, SetId } from "../../story/story";
import { BURIAL_AREAS, HOUSE, LAKE, MASJID, LAMP, GRAVE } from "../../sets/burial";
import { OFFICE } from "../../sets/office";
import { STREET } from "../../sets/street";
import TIMING from "../../../../videos/010-live-as-you-wish/timing.json";
import STORY from "../../../../videos/010-live-as-you-wish/shots.json";

export const FPS = TIMING.fps;
export const F = (s: number) => Math.round(s * FPS);
export const FRAMES = Math.round(TIMING.length * FPS);
export const CARD_FROM = F(TIMING.cardFrom);
export const EV = STORY.events;
export const SILENCE = F(EV.silence);
export type PShot = { kind: string; world: string; from: number; to: number };
export const SHOTS: PShot[] = STORY.shots.map((s, i, a) => ({ kind: s.kind, world: s.world, from: F(s.at), to: i + 1 < a.length ? F(a[i + 1].at) : FRAMES }));
export const shotOf = (f: number): PShot => { let s = SHOTS[0]; for (const x of SHOTS) if (f >= x.from) s = x; return s; };
export const TRANSITIONS = (EV.transitions as [number, string][]).map(([t, k]) => ({ f: F(t), kind: k }));
export const IMPACTS = (EV.impacts as [number, number][]).map(([t, w]) => ({ f: F(t), w }));
export const PART2 = F(41.0);
export const CHARACTER_SHOTS = new Set(["skyCrash", "whipFaces", "fromGrave", "whirl", "lifeYoung", "lifeWork", "lifeOld", "snapGrave", "hitAbove", "hitLower", "hitSoil", "crackGlow",
  "graveDrop", "gardenOpen", "gardenBloom", "coldPit", "fire", "crowd360", "repent", "lakeWide", "lakeClose", "masjidWalk", "masjidSujud", "lampRain"]);

const q = (v: number, n: number) => Math.round(v * n) / n;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** fast, then slow (the speed ramp after each impact) */
const ramp = (u: number, p = 2.6) => 1 - Math.pow(1 - clamp01(u), p);
const SETOF: Record<string, SetId> = { street: "street", office: "office" };
const setOf = (w: string): SetId => SETOF[w] ?? "burial";
const areaOff = (w: string): V3 => SETOF[w] ? [0, 0, 0] : BURIAL_AREAS[w];
export const W = (w: string, p: V3): V3 => add(add(p, SET_OFFSET[setOf(w)]), areaOff(w));
const camRight = (c: Cam) => { const f = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(); return new THREE.Vector3(-f.z, 0, f.x); };
const LIGHT: Record<string, V3> = { sky: [0.3, 1.0, 0.5], fire: [0, -0.4, 0.2], lake: [-0.3, 0.4, -1], lamp: [-0.4, 0.9, -0.5], masjid: [0, 0.9, -0.6], room: [0.2, 0.6, -1] };
const lightOf = (k: string, c: Cam, mirror = false) => q(light2D(new THREE.Vector3(...LIGHT[k]).normalize(), camRight(c), mirror), 30);
const mirrorFor = (c: Cam, dx: number, dz: number) => { const r = camRight(c); return dx * r.x + dz * r.z < 0; };
type PutO = { mirror?: boolean; scale?: number; yaw?: number; blob?: string | null; roll?: number; wide?: boolean };
const T = "traveller";
// winter coats: dark greys, browns, navy; dark knitted caps or plain kufis
const COATS = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];
Object.assign(LOOKS, {
  c1: { skin: "#a8744f", thobe: "#2a2e34", shawl: "#55595e", kufi: "#2a2a2e", beard: "#1a1416" },
  c2: { skin: "#7a4e34", thobe: "#3a3430", shawl: "#22262a", kufi: "#ffffff", beard: "#2a2020" },
  c3: { skin: "#b07a54", thobe: "#22262a", shawl: "#4a4e52", kufi: "#3a3a3e", beard: "#cfcac2", strand: "#9a948c" },
  c4: { skin: "#8d5b3c", thobe: "#4a4a46", shawl: "#2e3236", kufi: "#1e1e22", beard: "#1a1416" },
  c5: { skin: "#c49a74", thobe: "#2e3440", shawl: "#6a6e72", kufi: "#e8e4dc", beard: "#3a2a20" },
  c6: { skin: "#a0704c", thobe: "#3c3a36", shawl: "#1e2226", kufi: "#2a2a2e", beard: "#1a1416" },
  c7: { skin: "#9a6a48", thobe: "#1e2024", shawl: "#4a3a30", kufi: "#ffffff", beard: "#2a2020" },
  c8: { skin: "#b98a62", thobe: "#34383e", shawl: "#26282c", kufi: "#3a3a3e", beard: "#1a1416" },
  tYoung: { beardless: true },
  tOld: { beard: "#d9d4cc", strand: "#aaa39a" },
});

// ---------------- arm poses ----------------
const DOWN_N: ArmPose = { E: [318, 470], W: [322, 600], hand: "open", ang: 1.45 }, DOWN_F: ArmPose = { E: [306, 470], W: [306, 600], hand: "open", ang: 1.5 };
const CLASP: ArmPose = { E: [330, 470], W: [372, 560], hand: "dot" };

/** the crowd round the grave (the grave along x at the origin; the mound behind it at -z) */
const CROWD: [number, number][] = [[-1.65, 0.05], [1.7, -0.1], [-1.25, 1.2], [1.35, 1.15], [-1.9, 1.55], [2.1, 1.3], [-2.1, -1.0], [2.15, -1.1], [-0.9, -2.75], [0.3, -2.9],
  [1.4, -2.7], [-2.7, 0.55], [0.1, 2.35], [-1.15, 2.4], [1.45, 2.3], [2.85, 0.25]];
export const TPOS: V3 = [0.35, 0, 1.65];
/** men right at the rim (seen from inside the grave) */
const RIM: [number, number][] = [[-0.6, 0.82], [0.75, 0.8], [-1.48, 0.1], [1.5, -0.2], [-0.2, 0.95]];

type Shot = { state: string; cam: Cam; focus: V3; cInf: number; trav: TravellerCard | null; others?: TravellerCard[]; head: V3 };
const NOHEAD: V3 = [0, -1000, 0];
const roll = (c: Cam, r: number): Cam => ({ ...c, roll: r });

export const shotAt0 = (f: number): Shot & { world: string; kind: string } => {
  const sh = shotOf(f), t = f / FPS, a = sh.from, b = sh.to, u = clamp01((f - a) / Math.max(1, b - a)), tl = (f - a) / FPS, w = sh.world;
  const r = (s: Shot) => ({ ...s, world: w, kind: sh.kind });
  const put = (c: Card, p: V3, o: PutO = {}): TravellerCard => ({ pos: W(w, p), key: c.key, draw: c.draw as (p: Pen) => void, mirror: o.mirror, scale: o.scale, yaw: o.yaw, blob: o.blob, roll: o.roll, wide: o.wide });
  const him = (c: Cam, p: V3, dir: [number, number], extra: Parameters<typeof walker>[1] = {}, lk = "sky", look = T, o: PutO = {}) => {
    const mir = mirrorFor(c, dir[0], dir[1]), L = lightOf(lk, c, mir);
    return put(walker(look, { light: L, shawlNear: mir, ...extra }), p, { mirror: mir, ...o });
  };
  /** the crowd, everyone facing the grave, heads bowed (skip: indices left out) */
  const near = (c: Cam, x: number, z: number) => Math.hypot(c.pos[0] - x, c.pos[2] - z) < 1.6 && c.pos[1] > -0.5;
  const crowd = (c: Cam, lk = "sky", bow = 0.32, skip: number[] = []) => CROWD.flatMap(([x, z], i) => skip.includes(i) || near(c, x, z) ? [] : [him(c, [x, 0, z], [-x, -z], { headRot: bow + 0.06 * (i % 3), armN: i % 2 ? CLASP : DOWN_N, armF: DOWN_F }, lk, COATS[i % COATS.length])]);
  const rim = (c: Cam) => RIM.map(([x, z], i) => him(c, [x, 0, z], [-x, -z], { headRot: 0.6, armN: DOWN_N, armF: DOWN_F }, "sky", COATS[(i + 3) % COATS.length]));
  const T0 = TPOS, tHim = (c: Cam, lk = "sky", extra: Parameters<typeof walker>[1] = {}) => him(c, T0, [-0.2, -1], { headRot: 0.3, armN: DOWN_N, armF: DOWN_F, ...extra }, lk);
  const graveState = (lower = 0, fill = 0, crack = 0, garden = 0, fire = 0, deep = 0) => `grave:${q(lower, 60)}:${q(fill, 60)}:${q(crack, 30)}:${q(garden, 60)}:${q(fire, 30)}:${deep}`;
  const mid: V3 = [0, 0.2, 0];
  switch (sh.kind) {
    // ======================= PART 1 =======================
    case "skyCrash": { const k = Math.pow(clamp01(u / 0.8), 2.2), k2 = smooth(clamp01((u - 0.72) / 0.28));
      // from high over the graveyard (41 degrees down) crashing down into the crowd, then shoving between two men to the
      // edge of the grave
      const p0: V3 = [3, 30, 36], p1: V3 = [0.9, 1.75, 3.4], p2: V3 = [-0.35, 1.5, 1.15];
      const pos = u < 0.8 ? lerp3(p0, p1, k) : lerp3(p1, p2, k2), look = lerp3([0, 0, 0], [0.1, -0.1, -0.75], u);
      const c = roll(cam(pos, look, lerp(26, 50, k)), 0.06 * Math.sin(t * 2));
      return r({ state: graveState(0), cam: c, focus: mid, cInf: u < 0.6 ? 1 : 4, trav: near(c, T0[0], T0[2]) ? null : tHim(c), others: crowd(c), head: add(T0, [0, 1.8, 0]) }); }
    case "whipFaces": { const k = ramp(u, 1.6), yaw = lerp(-1.1, 1.0, k), pos: V3 = [0.2, 1.6, 3.7];
      const c = roll(cam(pos, [pos[0] + 3 * Math.sin(yaw), 1.45, pos[2] - 3 * Math.cos(yaw)], 44), -0.14);
      return r({ state: graveState(0), cam: c, focus: [pos[0] + 2.5 * Math.sin(yaw), 1.4, pos[2] - 2.5 * Math.cos(yaw)], cInf: 4, trav: null, others: crowd(c, "sky", 0.25), head: NOHEAD }); }
    case "fromGrave": { const k = ramp(u, 3), c = roll(cam([0.1, -1.5, -0.15], [lerp(0.4, -0.3, k), 1.9, 0.35], lerp(70, 62, k)), lerp(0.22, 0.1, k));
      return r({ state: graveState(0), cam: c, focus: [0, 1.6, 0.6], cInf: 3, trav: tHim(c, "sky", { headRot: 0.5 }), others: [...rim(c), ...crowd(c, "sky", 0.5)], head: add(T0, [0, 1.8, 0]) }); }
    case "whirl": { const k = smooth(u), ang = 0.4 + 2 * Math.PI * k, R0 = 4.6;
      const c = roll(cam([R0 * Math.sin(ang), 1.7, R0 * Math.cos(ang)], [0, 0.7, 0], 46), 0.1 * Math.sin(ang));
      return r({ state: graveState(0), cam: c, focus: mid, cInf: 3, trav: tHim(c), others: crowd(c), head: add(T0, [0, 1.8, 0]) }); }
    case "lifeYoung": { const x = 2 + 3.4 * tl, p: V3 = [x, STREET.KERB - 0.02, STREET.WALK_Z], c = roll(cam([x - 1.6 + 0.6 * u, 1.3, 5.2], [x + 0.3, 1.2, 0.9], 40), -0.12);
      const mir = mirrorFor(c, 1, 0), L = lightOf("sky", c, mir);
      return r({ state: "morning", cam: c, focus: add(p, [0, 1.3, 0]), cInf: 4, trav: put(walker("tYoung", { phase: q(0.25 + (3.4 * tl) / 0.72, 240), k: 1, stride: 167, light: L, shawlNear: mir, swing: 1.4 }), p, { mirror: mir }), head: add(p, [0, 1.8, 0]) }); }
    case "lifeWork": { const p = OFFICE.CHAIR, k = ramp(u), c = roll(cam(lerp3([1.75, 1.3, 2.1], [1.15, 1.2, 1.2], k), [0.45, 1.08, -0.8], 42), 0.13);
      const L = lightOf("room", c, false), tq = q(-0.2 + 0.1 * Math.sin(t * 30), 20);
      return r({ state: "noon", cam: c, focus: add(p, [0.25, 1.05, 0]), cInf: 4, trav: put({ key: `type|${tq}|${L}`, draw: (pp) => travellerChair(pp, { light: L, arms: "type", tilt: tq, chair: true }) }, p, { blob: null }), head: add(p, [0.05, 1.25, 0]) }); }
    case "lifeOld": { const p = HOUSE.CHAIR, k = ramp(u), c = roll(cam(lerp3([1.9, 1.25, 0.6], [1.5, 1.15, -0.4], k), [0.7, 0.95, -2.2], 40), -0.08);
      const mir = mirrorFor(c, 1, 0), L = lightOf("room", c, mir);
      return r({ state: "house:old", cam: c, focus: add(p, [0.1, 1.0, 0]), cInf: 4, trav: put({ key: `old|${L}|${mir}`, draw: (pp) => withLook({ ...LOOKS[T], ...LOOKS.tOld }, () => travellerChair(pp, { light: L, arms: "rest", tilt: 0.18, chair: false })) }, [p[0], 0.04, p[2]], { mirror: mir }), head: add(p, [0, 1.25, 0]) }); }
    case "snapGrave": { const k = ramp(u, 3.5), c = roll(cam(lerp3([0.2, 1.75, 2.9], [0.05, 1.1, 1.7], k), [0, -0.45, 0], lerp(52, 34, k)), 0.12);
      return r({ state: graveState(0), cam: c, focus: [0, -0.5, 0], cInf: 3, trav: null, others: crowd(c, "sky", 0.4, [2, 3]), head: NOHEAD }); }
    case "dunyaFall": { const k = smooth(u), c = roll(cam([0.2, 1.7 - 0.6 * k, 3.0], [0, 1.6 - 1.4 * k, -1.5], 50), 0.05 * Math.sin(t));
      return r({ state: `void:${q(tl, 30)}`, cam: c, focus: [0, 0.5, -3], cInf: 2, trav: null, head: NOHEAD }); }
    case "hitAbove": { const k = ramp(u, 3), c = roll(cam(lerp3([3.1, 3.0, 0.9], [2.5, 2.5, 0.65], k), [0, 0.3, 0.3], 48), -0.1);
      return r({ state: graveState(0), cam: c, focus: [0, 0.1, 0.4], cInf: 3, trav: tHim(c, "sky", { headRot: 0.45 }), others: crowd(c, "sky", 0.45, [1, 5, 7, 15]), head: add(T0, [0, 1.8, 0]) }); }
    case "hitLower": { const k = ramp(u, 2.2), c = roll(cam(lerp3([2.1, 0.6, 1.35], [1.75, 0.45, 1.1], k), [0, -0.9, 0], 46), 0.16);
      return r({ state: graveState(0.05 + 0.93 * k), cam: c, focus: [0, -0.5, 0], cInf: 3, trav: tHim(c, "sky", { headRot: 0.5 }), others: crowd(c, "sky", 0.5, [1, 3, 5, 15]), head: add(T0, [0, 1.8, 0]) }); }
    case "hitSoil": { const k = ramp(u), c = roll(cam([-0.75, -1.3, 0.05], [0.7, 0.6, 0.25], 58), -0.2);
      return r({ state: graveState(1, 0.15 + 0.4 * k), cam: c, focus: [0.3, 0.2, 0.2], cInf: 3, trav: tHim(c, "sky", { headRot: 0.5 }), others: [...rim(c), ...crowd(c, "sky", 0.5)], head: add(T0, [0, 1.8, 0]) }); }
    case "crackGlow": { const k = smooth(u), c = roll(cam([-0.95, -0.85 - 0.15 * k, 0.05], [0.4, -1.75, 0.3], 50 - 6 * k), 0.08);
      return r({ state: graveState(1, 0.55, 0.1 + 0.9 * k), cam: c, focus: [0.2, -1.7, 0.3], cInf: 3, trav: null, head: NOHEAD }); }
    case "houseBed": { const B = HOUSE.BED, k = ramp(u, 2), c = roll(cam(lerp3([1.7, 1.45, 1.6], [1.0, 1.25, 0.6], k), [B[0], 0.6, B[2]], 42), -0.1);
      return r({ state: "house:bed", cam: c, focus: [B[0], 0.6, B[2]], cInf: 3, trav: null, head: NOHEAD }); }
    case "houseShoes": { const S0 = HOUSE.SHOES, k = ramp(u), c = roll(cam(lerp3([1.2, 0.35, 1.3], [1.75, 0.22, 0.6], k), [S0[0], 0.05, S0[2]], 40), 0.12);
      return r({ state: "house:shoes", cam: c, focus: [S0[0], 0.05, S0[2]], cInf: 3, trav: null, head: NOHEAD }); }
    case "houseSwing": { const S0 = HOUSE.SWING, k = smooth(u), c = roll(cam([S0[0] + 3.2 - 0.8 * k, 1.1, S0[2] + 4.2 - 0.6 * k], [S0[0], 1.0, S0[2]], 40), -0.06);
      return r({ state: "house:swing", cam: c, focus: [S0[0], 0.8, S0[2]], cInf: 3, trav: null, head: NOHEAD }); }
    case "riches": { const k = ramp(u, 1.8), x = lerp(-4.2, 2.3, k), c = roll(cam([x, 1.05, 0.95], [x + 1.6, 0.8, -0.1], 46), 0.1 * Math.sin(t * 3));
      return r({ state: `riches:${q((x + 0.5 + 3.8) / 7.6 / 1.25, 60)}`, cam: c, focus: [x + 1.2, 0.8, 0], cInf: 3, trav: null, head: NOHEAD }); }
    case "graveDrop": { const k = Math.pow(u, 1.4), c = roll(cam([0.05, lerp(1.3, -6.8, k), 0.0], [0.08, 14, 0.35], lerp(54, 58, k)), 0.4 * k);
      return r({ state: graveState(1, 0, 0, 0, 0, 1), cam: c, focus: [0, 4, 0], cInf: 2, trav: null, head: NOHEAD }); }
    case "gardenOpen": { const k = smooth(u), c = cam([-0.95, -0.75 - 0.05 * k, 0.12], [0.4, -1.45, -0.15], 52 - 4 * k);
      return r({ state: graveState(1, 0, 0, 0.04 + 0.32 * k), cam: c, focus: [0.3, -1.4, -0.1], cInf: 3, trav: null, head: NOHEAD }); }
    case "gardenBloom": { const k = smooth(u), c = cam([lerp(0.95, 0.25, k), -0.65, 0.22], [lerp(-0.5, -0.95, k), -1.3, -0.3], 54);
      return r({ state: graveState(1, 0, 0, 0.36 + 0.64 * k), cam: c, focus: [0, -1.2, -0.3], cInf: 3, trav: null, head: NOHEAD }); }
    case "coldPit": { const k = smooth(u), c = roll(cam([0.95 - 0.25 * k, -0.7 - 0.15 * k, 0.1], [-0.6, -1.55, -0.05], 48 - 6 * k), -0.12);
      return r({ state: graveState(1), cam: c, focus: [-0.3, -1.5, 0], cInf: 3, trav: null, head: NOHEAD }); }
    case "fire": { const k = ramp(u, 2), fk = smooth(clamp01((t - EV.fireRoar[0]) / 0.5)), c = roll(cam(lerp3([-1.0, -0.55, 0.05], [-0.75, -0.95, 0.0], k), [0.6, -1.6, -0.05], 50 - 8 * k), 0.15 - 0.3 * k);
      return r({ state: graveState(1, 0, 0, 0, 0.1 + 0.9 * fk), cam: c, focus: [0.3, -1.5, 0], cInf: 3, trav: null, head: NOHEAD }); }
    case "crowd360": { const ang = lerp(-0.6, 2.9, smooth(u)), R0 = 2.6, c = cam([T0[0] + R0 * Math.sin(ang), 1.55, T0[2] + R0 * Math.cos(ang)], [T0[0], 1.4, T0[2]], 40);
      return r({ state: graveState(0), cam: c, focus: add(T0, [0, 1.4, 0]), cInf: 5, trav: tHim(c), others: crowd(c), head: add(T0, [0, 1.8, 0]) }); }
    case "repent": { const P = (EV.pushes as number[]).map(F), d = 3.2 - 0.75 * P.reduce((s, pf) => s + ramp(clamp01((f - pf) / 7), 2), 0) - (f > SILENCE ? 0.25 * smooth((f - SILENCE) / 22) : 0);
      const n = P.filter((pf) => f >= pf).length;                                    // his side, a little in front
      const c = roll(cam([T0[0] + 0.94 * d, 1.62, T0[2] - 0.33 * d], [T0[0], 1.58, T0[2]], 38), [0, 0.12, -0.16, 0.2][n] * (f > SILENCE ? 0.6 : 1));
      return r({ state: graveState(0), cam: c, focus: add(T0, [0, 1.6, 0]), cInf: 6, trav: tHim(c, "sky", { headRot: 0.15 + 0.12 * n }), others: crowd(c, "sky", 0.32, [3, 4, 5, 12, 13, 14, 15]), head: add(T0, [0, 1.8, 0]) }); }
    // ======================= PART 2 =======================
    case "lakeWide": case "lakeClose": { const p: V3 = [LAKE.ROCK[0], 0.02, LAKE.ROCK[2] - 0.35], k = smooth(u);   // his feet in front of the rock he sits on
      const c = sh.kind === "lakeWide" ? cam(lerp3([1.1, 1.35, 4.8], [0.75, 1.2, 3.1], k), [-0.1, 0.85, -2.5], 40) : cam(lerp3([1.9, 0.95, 1.6], [1.55, 0.9, 0.95], k), [-0.2, 0.8, -0.6], 38);
      const mir = mirrorFor(c, 0, -1), L = lightOf("lake", c, mir), bob = q(0.02 * Math.sin(t * 1.1), 100);
      return r({ state: "lake", cam: c, focus: add(p, [0, 0.6, 0]), cInf: 3, trav: put({ key: `lakeSit|${L}|${mir}|${bob}`, draw: (pp) => withLook(LOOKS[T], () => travellerChair(pp, { light: L, arms: "head", tilt: 0.12 + bob, chair: false })) }, p, { mirror: mir, blob: null }), head: add(p, [0.1, 1.0, 0]) }); }
    case "masjidWalk": { const dz = 1.9 * smooth(u * 1.05), p: V3 = [0.1, 0, 0.6 - dz], k = smooth(u), c = cam([0.55 - 0.2 * k, 1.5, 4.6 - 1.4 * k], [0, 1.3, p[2] - 2.5], 42);
      const mir = mirrorFor(c, 0, -1), L = lightOf("masjid", c, mir);
      return r({ state: "masjid", cam: c, focus: add(p, [0, 1.3, 0]), cInf: 3, trav: put(walker(T, { phase: q(0.25 + dz / 0.72, 240), k: u < 0.97 ? 1 : 0, stride: 167, light: L, shawlNear: mir, swing: 0.6, headRot: 0.3 }), p, { mirror: mir }), head: add(p, [0, 1.8, 0]) }); }
    case "masjidSujud": { const p: V3 = [0.1, 0, -1.3], ang = lerp(1.15, 0.55, smooth(u)), c = cam([p[0] + 2.7 * Math.cos(ang), 0.95, p[2] + 2.7 * Math.sin(ang)], [p[0] + 0.1, 0.4, p[2]], 40);
      const mir = mirrorFor(c, 1, 0), L = lightOf("masjid", c, mir), shake = q(0.012 * Math.sin(t * 19) * (0.6 + 0.4 * Math.sin(t * 2.3)), 300);
      const down = tl > 0.5, card = down ? sujood(T, L, mir) : stoop(T, 0.75, L);
      return r({ state: "masjid", cam: c, focus: add(p, [0, 0.4, 0]), cInf: 4, trav: put(card, [p[0], shake, p[2]], { mirror: mir, roll: down ? shake * 2 : 0 }), head: add(p, [0.4, 0.4, 0]) }); }
    case "lampRain": { const p = LAMP.STAND, k = smooth(u), look0 = smooth(clamp01(u * 2.2)), c = cam(lerp3([1.6, 1.25, 3.4], [2.1, 4.0, 4.4], k), [p[0] - 0.1, 1.45 + 0.6 * k, p[2] - 0.2], 40);
      return r({ state: "lamp", cam: c, focus: add(p, [0, 1.6, 0]), cInf: 3, trav: him(c, p, [0.5, -1], { headRot: -0.42 * look0, armN: DOWN_N, armF: DOWN_F }, "lamp"), head: add(p, [0, 1.8, 0]) }); }
  }
  throw new Error("no shot " + sh.kind);
};
export type FrameInfo = { frame: Frame; head: V3; shot: PShot };

// ---------------- the shake: hard handheld in part 1, kicks on every impact; almost still in part 2 ----------------
export const kick = (f: number) => { let k = 0; for (const im of IMPACTS) if (f >= im.f && f < im.f + 24) k = Math.max(k, (im.w / 3) * Math.exp(-(f - im.f) / 5)); return k; };
const jit = (t: number, s: number) => Math.sin(t * 7.3 + s) * 0.5 + Math.sin(t * 12.9 + 2 * s) * 0.3 + Math.sin(t * 19.7 + 3 * s) * 0.2;
const shakeOf = (f: number) => { const k = shotOf(f).kind, t = f / FPS;
  if (f >= PART2) return { a: 0.08, k: 0 };
  if (f >= SILENCE) return { a: 0.15, k: 0 };
  const base = k === "fire" ? 1.6 : k === "crowd360" ? 0.25 : k.startsWith("garden") ? 0.3 : 1.0;
  return { a: base * (0.85 + 0.15 * Math.sin(t * 0.7)), k: kick(f) }; };
export const shotAt = (f: number): FrameInfo => {
  const s = shotAt0(f), sh = shotOf(f), set = setOf(s.world), t = f / FPS, { a, k } = shakeOf(f), A = 0.018 * a + 0.07 * k;
  const hp: V3 = [A * jit(t, 1), A * jit(t, 2), A * 0.6 * jit(t, 3)], hl: V3 = [A * 1.4 * jit(t, 4), A * 1.4 * jit(t, 5), 0];
  const c = { ...s.cam, pos: add(W(s.world, s.cam.pos), hp), look: add(W(s.world, s.cam.look), hl), roll: (s.cam.roll ?? 0) + 0.02 * a * jit(t, 6) + 0.05 * k * jit(t * 2, 7) };
  return { frame: { set, state: s.state, t, plan: { cam: c, focus: W(s.world, s.focus), cInf: s.cInf, nearScale: 1.7 }, traveller: s.trav, others: s.others }, head: W(s.world, s.head), shot: sh };
};
export const accentAt = (_f: number): Accent => ({ punch: 0, shake: 0, flash: 0, warm: false });
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200), v = new THREE.Vector3();
export const project = (f: number, p: V3) => { applyCam(pcam, shotAt(f).frame.plan.cam); pcam.updateProjectionMatrix(); v.set(...p).project(pcam); return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, behind: v.z > 1 }; };

/** the film look per frame: part 1 cold, desaturated, contrasty, a chromatic-aberration punch and a zoom punch on every
 *  impact, a white flash frame on the biggest, motion blur on whips and the 360, heat haze in the fire; part 2 calmer,
 *  slow dissolves (Overlay) */
const LIFT: Record<string, number> = { snapGrave: 1.45, hitLower: 1.4, skyCrash: 1.15, graveDrop: 1.35, crackGlow: 1.25, coldPit: 1.25, gardenOpen: 1.2, dunyaFall: 1.2, riches: 1.15, lampRain: 1.15, masjidSujud: 1.05 };
export const fxAt = (f: number): FrameFx => {
  const t = f / FPS, kind = shotOf(f).kind, k = f < SILENCE ? kick(f) : 0; let bx = 0, by = 0, flash = 0;
  for (const tr of TRANSITIONS) { const d = Math.abs(f - tr.f);
    if (tr.kind === "whip" && d < 5) bx = Math.max(bx, 60 * (1 - d / 5));
    if (tr.kind === "dissolve" && d < 15) { bx = Math.max(bx, 3 * (1 - d / 15)); by = Math.max(by, 3 * (1 - d / 15)); } }
  for (const wf of EV.whiteFlash as number[]) { const d = f - F(wf); if (d >= 0 && d < 2) flash = Math.max(flash, d === 0 ? 0.95 : 0.5); }
  if (kind === "whirl") bx = Math.max(bx, 26 * Math.sin(Math.PI * clamp01((f - shotOf(f).from) / (shotOf(f).to - shotOf(f).from))));
  if (kind === "skyCrash") by = Math.max(by, 14 * Math.pow(clamp01(((f - shotOf(f).from) / 91) / 0.8), 3) * (f < 73 ? 1 : 0));
  const fireK = kind === "fire" ? 1 : 0, p2 = f >= PART2, warm = kind.startsWith("garden") || p2;
  const grade = fireK ? "saturate(1.3) contrast(1.28)" : warm ? "saturate(0.8) contrast(1.12)" : "saturate(0.62) contrast(1.3)";
  const slow = f >= SILENCE && f < PART2 ? 1 : 0;
  return { blurX: bx, blurY: by + 2 * slow, ca: p2 ? 0.6 : 1.2 + 9 * k + 2 * fireK, glitch: 0, flash, vignette: p2 ? 0.9 : 1.0, grain: true,
    zoom: { scale: 1.01 + 0.09 * k + 0.004 * Math.sin(t * 0.6), x: 540, y: 900, blur: 6 * k }, css: `${grade} brightness(${LIFT[kind] ?? 1})`, haze: fireK ? 7 : 0 };
};
export const pitchAt = (f: number) => { const c = shotAt0(f).cam, dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2]; return (-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI; };
void GRAVE; void lerp3;
