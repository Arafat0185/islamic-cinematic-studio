// Video 009 "The Poor One": a sung poem (Ibn Taymiyyah, d. 728 AH) - a TikTok sound added in TikTok, not in our file -
// over the story of a man who thought he could do it alone: a cliff under the stars, a montage of his states, his
// reflection and his shadow at 3 am, rain on cracked earth, a boulder, a sandstorm, a crossroads, and sujud on a dune
// under the Milky Way. Faceless; men only; no being depicted. The camera always moves and never looks steeper than
// 45 degrees down on a person. Timing: videos/009-the-poor-one/timing.json; shots: shots.json.
import * as THREE from "three";
import { Cam, V3, clamp01, smooth, applyCam } from "../../camera/ease";
import { light2D } from "../../render/card";
import type { Pen } from "../../draw/toon";
import { withLook } from "../../characters/traveller";
import { travellerChair, travellerLying, type ArmPose } from "../../characters/travellerPoses";
import { walker, back, sujood, stoop, LOOKS, duaArms, type Card } from "../../characters/people";
import { cam, move, handheld } from "../toolkit/timeline";
import type { Accent } from "../../film/film";
import { SET_OFFSET, Frame, TravellerCard, FrameFx, SetId } from "../../story/story";
import { WILDS_AREAS, WILDS, duneH } from "../../sets/wilds";
import { CITY_AREAS } from "../../sets/city";
import { HOSPITAL } from "../../sets/hospital";
import TIMING from "../../../../videos/009-the-poor-one/timing.json";
import STORY from "../../../../videos/009-the-poor-one/shots.json";

export const FPS = TIMING.fps;
export const F = (s: number) => Math.round(s * FPS);
export const FRAMES = Math.round(TIMING.length * FPS);
export const CARD_FROM = F(TIMING.cardFrom);
export const EV = STORY.events;
export type PShot = { kind: string; world: string; from: number; to: number };
export const SHOTS: PShot[] = STORY.shots.map((s, i, a) => ({ kind: s.kind, world: s.world, from: F(s.at), to: i + 1 < a.length ? F(a[i + 1].at) : FRAMES }));
export const shotOf = (f: number): PShot => { let s = SHOTS[0]; for (const x of SHOTS) if (f >= x.from) s = x; return s; };
export const TRANSITIONS = (EV.transitions as [number, string][]).map(([t, k]) => ({ f: F(t), kind: k }));
export const CHARACTER_SHOTS = new Set(["skyDive", "duaRise", "mHospital", "mDesk", "mRain", "mCrowd", "window", "shadow", "phone", "lightBreak", "doorOpen", "boulderPush", "boulderSlip", "fruitReach",
  "stormWall", "armRaise", "umbrellaGone", "stormPass", "crossroads", "lookUp", "matLay", "sujud", "craneAway"]);

const q = (v: number, n: number) => Math.round(v * n) / n;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp2 = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
/** which set each "world" of shots.json is, and where its area sits */
const SETOF: Record<string, SetId> = { hospital: "hospital", city: "city" };
const setOf = (w: string): SetId => SETOF[w] ?? "wilds";
const areaOff = (kind: string, w: string): V3 => w === "city" ? CITY_AREAS[kind === "mRain" ? "canal" : "street"] : w === "hospital" ? [0, 0, 0] : WILDS_AREAS[w];
export const W = (kind: string, w: string, p: V3): V3 => add(add(p, SET_OFFSET[setOf(w)]), areaOff(kind, w));
const camRight = (c: Cam) => { const f = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(); return new THREE.Vector3(-f.z, 0, f.x); };
const LIGHT: Record<string, V3> = { moon: [0.5, 0.6, 0.4], room: [1, 0.5, 0.2], warm: [0.1, 0.9, -0.3], door: [0, 0.4, -1], hosp: [-0.4, 0.5, -0.8] };
const lightOf = (k: string, c: Cam, mirror = false) => q(light2D(new THREE.Vector3(...LIGHT[k]).normalize(), camRight(c), mirror), 30);
const mirrorFor = (c: Cam, dx: number, dz: number) => { const r = camRight(c); return dx * r.x + dz * r.z < 0; };
type PutO = { mirror?: boolean; scale?: number; yaw?: number; blob?: string | null; roll?: number; wide?: boolean };
const STRIDE = 0.36;
const walkC = (look: string, dist: number, L: number, mirror: boolean, extra: Parameters<typeof walker>[1] = {}) =>
  walker(look, { phase: q(0.25 + dist / (2 * STRIDE), 240), k: 1, stride: Math.round(STRIDE / 0.00216), light: L, shawlNear: mirror, swing: 0.5, ...extra });
const T = "traveller", MEN = ["m1", "m2", "m3", "m4", "m5", "m6", "w1", "w2", "w3", "w4", "w5", "w6", "friend", "shopkeeper"];
// his shadow on the wall: every colour near-black
LOOKS.shadow = { skin: "#06070a", thobe: "#06070a", shawl: "#06070a", kufi: "#06070a", sandal: "#06070a", beard: "#06070a", strand: "#06070a" };
LOOKS.reflect = { skin: "#4a5a74", thobe: "#2a3448", shawl: "#5a3a3a", kufi: "#8a96aa", sandal: "#20283a", beard: "#0c1018", strand: "#1a2030" };

// ---------------- arm poses ----------------
const DOWN_N: ArmPose = { E: [318, 470], W: [322, 600], hand: "open", ang: 1.45 }, DOWN_F: ArmPose = { E: [306, 470], W: [306, 600], hand: "open", ang: 1.5 };
const mixArm = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({ E: lerp2(a.E, b.E, k), W: lerp2(a.W, b.W, k), hand: "open", ang: lerp(a.ang ?? 0, b.ang ?? 0, k) });
const DUA = duaArms();
const PUSH_N: ArmPose = { E: [400, 420], W: [486, 380], hand: "open", ang: -1.25 }, PUSH_F: ArmPose = { E: [392, 430], W: [478, 392], hand: "open", ang: -1.3 };
const REACH_UP: ArmPose = { E: [352, 268], W: [388, 140], hand: "open", ang: -1.4 };
const SHIELD: ArmPose = { E: [404, 330], W: [352, 250], hand: "dot" };
const FLAIL: ArmPose = { E: [380, 300], W: [430, 220], hand: "open", ang: -1.0 };

type Shot = { state: string; cam: Cam; focus: V3; cInf: number; trav: TravellerCard | null; others?: TravellerCard[]; head: V3 };
const NOHEAD: V3 = [0, -1000, 0];
/** the dunes: a point on the sand */
const onDune = (x: number, z: number, dy = 0): V3 => [x, duneH(x, z) + dy, z];

export const shotAt0 = (f: number): Shot & { world: string; kind: string } => {
  const sh = shotOf(f), t = f / FPS, a = sh.from, b = sh.to, u = clamp01((f - a) / Math.max(1, b - a)), tl = (f - a) / FPS, mv = (c0: Cam, c1: Cam) => move(c0, c1, a, b)(f), w = sh.world;
  const r = (s: Shot) => ({ ...s, world: w, kind: sh.kind });
  const put = (c: Card, p: V3, o: PutO = {}): TravellerCard => ({ pos: W(sh.kind, w, p), key: c.key, draw: c.draw as (p: Pen) => void, mirror: o.mirror, scale: o.scale, yaw: o.yaw, blob: o.blob, roll: o.roll, wide: o.wide });
  /** him standing (or walking `walking` metres), facing dir, with options */
  const him = (c: Cam, p: V3, walking: number | null, dir: [number, number], extra: Parameters<typeof walker>[1] = {}, lk = "moon", o: PutO = {}) => {
    const mir = mirrorFor(c, dir[0], dir[1]), L = lightOf(lk, c, mir);
    return put(walking === null ? walker(T, { light: L, shawlNear: mir, ...extra }) : walkC(T, walking, L, mir, extra), p, { mirror: mir, ...o });
  };
  /** the montage's framing: the same distance, height and place in the frame for every state (match cuts) */
  const matchCam = (p: V3, from: [number, number], k = u): Cam => { const d = 3.0 - 0.5 * k, n = Math.hypot(from[0], from[1]), fx = from[0] / n, fz = from[1] / n;
    return cam([p[0] + fx * d - fz * 0.25, p[1] + 1.45, p[2] + fz * d + fx * 0.25], [p[0], p[1] + 1.2, p[2]], 40); };
  switch (sh.kind) {
    // ======================= 1. the cliff under the stars =======================
    case "skyDive": { const p: V3 = [-2.4, 0, 0], k = smooth(u), k2 = smooth(clamp01((u - 0.15) / 0.85));
      // from straight up into the Milky Way, diving down and in to the tiny figure on the edge
      const c = cam([lerp(-34, -7.5, k2), lerp(40, 2.6, k2), lerp(20, 4.2, k2)], [lerp(-10, 2, k), lerp(160, 1.6, Math.pow(k, 0.8)), lerp(-60, -1.5, k)], lerp(70, 42, k));
      return r({ state: "cliff", cam: c, focus: add(p, [0, 1.2, 0]), cInf: 2, trav: him(c, p, null, [1, 0], { armN: DOWN_N, armF: DOWN_F }), head: add(p, [0, 1.8, 0]) }); }
    case "duaRise": { const p: V3 = [-2.4, 0, 0], k = smooth((t - EV.duaUp[0]) / (EV.duaUp[1] - EV.duaUp[0])), ang = lerp(2.2, 2.75, smooth(u));
      const c = cam([p[0] + 3.4 * Math.cos(ang) * -1 + 0.2, 0.55 + 0.3 * u, p[2] + 3.4 * Math.sin(ang)], [p[0] + 0.4, 1.75, p[2]], 40);
      return r({ state: "cliff", cam: c, focus: add(p, [0, 1.4, 0]), cInf: 3, trav: him(c, p, null, [1, 0], { armN: mixArm(DOWN_N, DUA.N, k), armF: mixArm(DOWN_F, DUA.F, k), headRot: -0.12 * k }), head: add(p, [0, 1.8, 0]) }); }
    // ======================= 2. the montage of his states (match cuts) =======================
    case "mHospital": { const p: V3 = [HOSPITAL.BED[0], 0.72, HOSPITAL.BED[2] + 0.03], c = mv(cam([0.95, 1.2, 0.35], [0.4, 0.88, -1.7], 40), cam([0.85, 1.15, -0.25], [0.35, 0.9, -1.85], 38));
      const L = lightOf("hosp", c, true);
      return r({ state: `mon:${q(t * 1.1, 100)}:0.8`, cam: c, focus: [0.3, 0.85, -1.4], cInf: 5, trav: put({ key: `hlie|0.1|${L}`, draw: (pp) => withLook(LOOKS.gown, () => travellerLying(pp, { light: L, stir: 0.1 })) }, p, { wide: true, blob: null, yaw: Math.PI / 2, mirror: true, scale: 0.88 }), head: [0, 0.95, -2.1] }); }
    case "mDesk": { const p = WILDS.CHAIR, c = mv(cam([1.15, 1.45, 1.6], [1.95, 0.95, -0.9], 40), cam([1.35, 1.4, 1.05], [1.95, 0.95, -0.9], 38)), mir = mirrorFor(c, 1, 0), L = lightOf("room", c, mir);
      return r({ state: "room:1:0", cam: c, focus: [1.9, 1.0, -0.9], cInf: 5, trav: put({ key: `chairHead|${L}|${mir}`, draw: (pp) => withLook(LOOKS[T], () => travellerChair(pp, { light: L, arms: "head", tilt: 0.1, chair: false })) }, [p[0], 0.04, p[2]], { mirror: mir }), head: add(p, [0, 1.3, 0]) }); }
    case "mRain": { const p: V3 = [5.0, 0, -2.0], c = matchCam(p, [1.2, 1]);
      return r({ state: "canal:0:1", cam: c, focus: add(p, [0, 1.3, 0]), cInf: 4, trav: him(c, p, null, [0, -1], { headRot: 0.42, armN: DOWN_N, armF: DOWN_F }), head: add(p, [0, 1.8, 0]) }); }
    case "mCrowd": { const p: V3 = [0.6, 0, -14], c = matchCam(p, [1.2, 1]);
      const others: TravellerCard[] = [];
      for (let i = 0; i < 8; i++) { const lane = [-2.0, -1.0, 1.9, 2.9, -0.2][i % 5], dir = i % 2 ? 1 : -1, sp = 2.4 + 0.5 * (i % 3), z = -14 + dir * (sp * tl - 6) + (i * 2.3) % 7 - 3.5;
        const mir = mirrorFor(c, 0, dir), L = lightOf("moon", c, mir); if (Math.abs(lane - p[0]) < 0.5 && Math.abs(z - p[2]) < 0.8) continue;
        others.push(put(walkC(MEN[i % MEN.length], Math.abs(z) * 1.6, L, mir), [lane, 0, z], { mirror: mir })); }
      return r({ state: "street:0", cam: c, focus: add(p, [0, 1.3, 0]), cInf: 6, trav: him(c, p, null, [0, -1], { headRot: 0.42, armN: DOWN_N, armF: DOWN_F }), others, head: add(p, [0, 1.8, 0]) }); }
    // ======================= 3. the reflection, the shadow, the phone (his room, 3 am) =======================
    case "window": { const p: V3 = [-1.8, 0, -2.42], gz = WILDS.WINDOW_Z - 0.1, rp: V3 = [-1.8, 0, gz - (p[2] - gz) * -1 - 0.0];
      const c = mv(cam([-0.35, 1.6, -0.6], [-2.1, 1.45, -2.9], 42), cam([-0.7, 1.55, -1.25], [-2.05, 1.45, -2.9], 38));
      const k = smooth((tl - 0.5) / 1.2), mir = mirrorFor(c, 0, -1), L = lightOf("room", c, mir);
      const me = put(walker(T, { light: L, shawlNear: mir, headRot: 0.5 * k, armN: DOWN_N, armF: DOWN_F }), p, { mirror: mir });
      const refl = put(walker("reflect", { light: L, shawlNear: !mir, headRot: -0.05 }), [rp[0], 0, 2 * gz - p[2]], { mirror: !mir, blob: null });   // it does not bow
      return r({ state: "room:0.35:0", cam: c, focus: [-1.8, 1.5, -2.9], cInf: 5, trav: me, others: [refl], head: add(p, [0, 1.8, 0]) }); }
    case "shadow": { const x = -0.6 + 0.55 * tl, p: V3 = [x, 0, -1.9], c = mv(cam([0.9, 1.15, 1.9], [-0.4, 1.35, -2.6], 44), cam([1.4, 1.1, 1.5], [0.2, 1.4, -2.6], 42));
      const reach = smooth((tl - 0.4) / 1.2), mir = mirrorFor(c, 1, 0);
      const sh0 = put(walker("shadow", { light: 0, armN: { E: [400, 400], W: [470 + 40 * reach, 380 - 20 * reach], hand: "open", ang: -0.3 }, armF: DOWN_F }), [x - 1.05 + 0.2 * reach, 0.08, -2.97], { mirror: false, yaw: 0, scale: 1.45, blob: null });
      return r({ state: "room:1:0", cam: c, focus: add(p, [0, 1.3, 0]), cInf: 5, trav: him(c, p, 0.55 * tl, [1, 0], { headRot: 0.3 }, "room"), others: [sh0], head: add(p, [0, 1.8, 0]) }); }
    case "phone": { const p: V3 = [0.3, 0, -1.4], c = mv(cam([3.3, 1.5, 0.4], [0.4, 1.2, -1.45], 44), cam([2.8, 1.45, 0.0], [0.4, 1.25, -1.45], 42));
      return r({ state: "room:0:1", cam: c, focus: add(p, [0.1, 1.45, 0]), cInf: 8, trav: him(c, p, null, [1, 0.3], { phone: 1, headRot: 0.25 }, "room"), head: add(p, [0, 1.8, 0]) }); }
    // ======================= 4. rain on the cracked earth; sprouts; light; a door =======================
    case "earthRain": { const k = smooth(u), c = cam([lerp(-1.6, 0.6, k), 0.35 + 0.1 * k, 5.2 - 0.6 * k], [lerp(0.6, 0.0, k), 0.0, 1.6], 46);
      return r({ state: `earth:${q(0.2 + 0.8 * u, 30)}:0:0`, cam: c, focus: [0, 0.05, 2.6], cInf: 6, trav: null, head: NOHEAD }); }
    case "sprouts": { const k = smooth(u), c = cam([0.9 - 0.6 * k, 0.22 + 0.25 * k, 4.6 - 0.5 * k], [-0.2, 0.08 + 0.2 * k, 2.0], 44);
      return r({ state: `earth:1:${q(0.05 + 0.95 * u, 60)}:0`, cam: c, focus: [0, 0.1, 2.8], cInf: 6, trav: null, head: NOHEAD }); }
    case "lightBreak": { const p: V3 = [0.4, 0, -0.5], k = smooth(u), c = cam([0.4 + 2.6 * Math.cos(1.2 - 0.5 * k), 0.35, -0.5 + 2.6 * Math.sin(1.2 - 0.5 * k)], [0.3, 1.5 + 0.9 * k, -0.6], 50);
      return r({ state: `earth:1:1:${q(0.15 + 0.85 * k, 30)}`, cam: c, focus: add(p, [0, 1.3, 0]), cInf: 4, trav: him(c, p, null, [0, -1], { headRot: -0.25 * k, armN: mixArm(DOWN_N, DUA.N, 0.35 * k), armF: DOWN_F }, "warm"), head: add(p, [0, 1.8, 0]) }); }
    case "doorOpen": { const p: V3 = [0, 0, -12.5], k = smooth(u), c = cam([0.35, 0.55 + 0.25 * k, -6.4 - 2.6 * k], [0, 1.55, -20], 40);
      return r({ state: `alley:${q(clamp01((t - EV.doorOpen[0]) / (EV.doorOpen[1] - EV.doorOpen[0])), 30)}`, cam: c, focus: add(p, [0, 1.3, 0]), cInf: 4, trav: put(back(T, lightOf("door", c)), p), head: add(p, [0, 1.8, 0]) }); }
    // ======================= 5. the boulder; the fruit out of reach =======================
    case "boulderPush": { const p: V3 = [0.05, 0, -4.85], ang = lerp(0.35, 0.95, smooth(u)), c = cam([p[0] + 3.2 * Math.sin(ang), 1.05, p[2] + 3.2 * Math.cos(ang) - 0.6], [p[0] - 0.1, 1.35, p[2] - 1.0], 40);
      const strain = 0.04 * Math.sin(t * 13), mir = mirrorFor(c, 0, -1), L = lightOf("moon", c, mir);
      return r({ state: "mountain", cam: c, focus: add(p, [0, 1.3, -0.8]), cInf: 4, trav: put(walker(T, { light: L, shawlNear: mir, armN: PUSH_N, armF: PUSH_F, headRot: 0.15 }), [p[0], 0, p[2] + strain], { mirror: mir, roll: (mir ? 1 : -1) * (0.2 + strain) }), head: add(p, [0, 1.7, -0.3]) }); }
    case "boulderSlip": { const p: V3 = [0.05, 0, -4.75], k = smooth((t - EV.slip) / 0.35), c = mv(cam([1.9, 0.35, -2.6], [0.1, 0.9, -5.2], 44), cam([1.6, 0.3, -2.9], [0.1, 0.7, -5.3], 42)), mir = mirrorFor(c, 0, -1), L = lightOf("moon", c, mir);
      const card = t < EV.slip ? walker(T, { light: L, shawlNear: mir, armN: PUSH_N, armF: PUSH_F, headRot: 0.2 }) : stoop(T, 0.25 + 0.55 * k, L);
      return r({ state: "mountain", cam: c, focus: add(p, [0, 0.8, 0]), cInf: 5, trav: put(card, [p[0], 0, p[2] + 0.35 * k], { mirror: mir, roll: (mir ? 1 : -1) * (t < EV.slip ? 0.22 : 0.22 - 0.4 * k) }), head: add(p, [0, 1.5 - 0.6 * k, 0]) }); }
    case "fruitReach": { const p: V3 = [1.72, 0, 3.55], k = 0.6 + 0.4 * Math.sin(tl * 3.2) ** 2, c = mv(cam([0.9, 0.7, 7.6], [1.9, 1.8, 3.5], 48), cam([1.2, 0.6, 7.0], [1.95, 1.9, 3.5], 46));
      const reach: ArmPose = { E: lerp2([340, 330], REACH_UP.E, k), W: lerp2([380, 230], REACH_UP.W, k), hand: "open", ang: -1.4 };
      return r({ state: "mountain", cam: c, focus: [2.1, 2.2, 3.55], cInf: 4, trav: him(c, p, null, [1, 0], { armN: reach, headRot: -0.35 }, "moon"), head: add(p, [0, 1.8, 0]) }); }
    // ======================= 6. the storm =======================
    case "stormWall": { const S0 = WILDS.STORM_P, p = onDune(S0[0], S0[2]), k = smooth(u), c = cam([S0[0] + 6 - 4 * k, p[1] + 12 - 6 * k, S0[2] + 26 - 8 * k], [S0[0] - 2, p[1] + 5, S0[2] - 60], 50);
      return r({ state: `dunes:${q(0.3 + 0.3 * u, 60)}:${q(0.15 + 0.3 * u, 30)}:0:0`, cam: c, focus: add(p, [0, 1, 0]), cInf: 2, trav: him(c, p, null, [0, -1], { umbrella: "#20242c", headRot: -0.05 }), head: add(p, [0, 1.8, 0]) }); }
    case "armRaise": { const S0 = WILDS.STORM_P, p = onDune(S0[0], S0[2]), k = smooth(u * 1.5), ang = lerp(0.9, 0.5, smooth(u)), c = cam([p[0] + 3.0 * Math.sin(ang), p[1] + 1.0, p[2] + 3.0 * Math.cos(ang)], [p[0], p[1] + 1.4, p[2] - 1], 40);
      return r({ state: `dunes:${q(0.62 + 0.2 * u, 60)}:${q(0.5 + 0.25 * u, 30)}:0:0`, cam: c, focus: add(p, [0, 1.4, 0]), cInf: 4, trav: him(c, p, null, [0, -1], { umbrella: "#20242c", armF: mixArm(DOWN_F, SHIELD, k), headRot: 0.2 * k }), head: add(p, [0, 1.8, 0]) }); }
    case "umbrellaGone": { const S0 = WILDS.STORM_P, p = onDune(S0[0], S0[2]), gone = t >= EV.release, c = mv(cam([p[0] - 2.6, p[1] + 0.8, p[2] + 2.4], [p[0] + 1, p[1] + 1.8, p[2] - 2], 42), cam([p[0] - 3.4, p[1] + 0.7, p[2] + 3.2], [p[0] + 3, p[1] + 2.6, p[2] - 2], 44));
      const sway = 0.06 * Math.sin(t * 11);
      return r({ state: `dunes:${q(0.85 + 0.15 * u, 60)}:${q(0.8 + 0.2 * u, 30)}:0:0`, cam: c, focus: add(p, [0, 1.5, 0]), cInf: 4,
        trav: him(c, p, null, [0, -1], gone ? { armN: FLAIL, armF: SHIELD, headRot: 0.25 } : { umbrella: "#20242c", armF: SHIELD, headRot: 0.25 }, "moon", { roll: sway }), head: add(p, [0, 1.8, 0]) }); }
    // ======================= 7. after the storm: the crossroads, the stars =======================
    case "stormPass": { const S0 = WILDS.STORM_P, p = onDune(S0[0], S0[2]), k = smooth(u), c = cam([p[0] + 5 + 3 * k, p[1] + 0.9 + 1.2 * k, p[2] + 6 + 4 * k], [p[0], p[1] + 2.0, p[2] - 4], 44);
      return r({ state: `dunes:1:${q(0.6 * (1 - k), 30)}:${q(k, 30)}:0`, cam: c, focus: add(p, [0, 1.3, 0]), cInf: 3, trav: him(c, p, null, [0, -1], { armN: DOWN_N, armF: DOWN_F, headRot: 0.1 }), head: add(p, [0, 1.8, 0]) }); }
    case "crossroads": { const X = WILDS.CROSS, p = onDune(X[0] + 1.2, X[2] + 1.2), ang = 0.6 + 0.9 * smooth(u), R0 = 20 - 4 * u, c = cam([p[0] + R0 * Math.cos(ang), p[1] + 15 - 3 * u, p[2] + R0 * Math.sin(ang)], [p[0], p[1] + 0.8, p[2]], 46);
      return r({ state: "dunes:1:0:1:0", cam: c, focus: add(p, [0, 1, 0]), cInf: 2, trav: him(c, p, null, [Math.cos(t * 0.8), Math.sin(t * 0.8)], { headRot: 0.15 }), head: add(p, [0, 1.8, 0]) }); }
    case "lookUp": { const X = WILDS.CROSS, p = onDune(X[0] + 1.2, X[2] + 1.2), k = smooth(u), c = cam([p[0] + 0.45, p[1] + 0.5, p[2] + 1.7 - 0.4 * k], [p[0] - 0.8, p[1] + 2.4 + 6 * k, p[2] - 5], 52 + 6 * k);
      return r({ state: "dunes:1:0:1:0", cam: c, focus: add(p, [0, 1.6, 0]), cInf: 3, trav: him(c, p, null, [-0.3, -1], { headRot: -0.45 * smooth(u * 2) }), head: add(p, [0, 1.8, 0]) }); }
    // ======================= 8. sujud on the dune under the Milky Way =======================
    case "matLay": { const p = onDune(-0.85, -0.05), k = smooth((t - EV.matDown[0]) / (EV.matDown[1] - EV.matDown[0])), ang = lerp(2.3, 1.7, smooth(u)), c = cam([3.0 * Math.cos(ang), p[1] + 0.9, 3.0 * Math.sin(ang)], [0.1, p[1] + 0.5, 0], 40);
      const mir = mirrorFor(c, 1, 0), L = lightOf("moon", c, mir);
      return r({ state: `dunes:1:0:1:${q(k, 60)}`, cam: c, focus: [0, p[1] + 0.6, 0], cInf: 4, trav: put(stoop(T, 0.35 + 0.35 * Math.sin(Math.PI * clamp01(k * 1.1)), L), p, { mirror: mir }), head: add(p, [0.3, 1.1, 0]) }); }
    case "sujud": { const p = onDune(0.35, 0, 0.03), ang = lerp(1.25, 0.55, smooth(u)), c = cam([p[0] + 3.9 * Math.cos(ang), p[1] + 0.85 + 0.5 * u, p[2] + 3.9 * Math.sin(ang)], [p[0] + 0.1, p[1] + 0.45 + 0.3 * u, p[2]], 40);
      const mir = mirrorFor(c, 1, 0), L = lightOf("moon", c, mir), down = t >= EV.sujudDown;
      return r({ state: "dunes:1:0:1:1", cam: c, focus: add(p, [0, 0.5, 0]), cInf: 4, trav: put(down ? sujood(T, L, mir) : stoop(T, 0.7, L), p, { mirror: mir }), head: add(p, [0.4, 0.4, 0]) }); }
    case "craneAway": { const p = onDune(0.35, 0, 0.03), k = smooth(u), c = cam([p[0] + 2.2 + 18 * k, p[1] + 1.4 + 38 * k, p[2] + 2.6 + 80 * k], [p[0], p[1] + 0.5 + 6 * k, p[2]], 40 + 6 * k);
      const mir = mirrorFor(c, 1, 0), L = lightOf("moon", c, mir);
      return r({ state: "dunes:1:0:1:1", cam: c, focus: add(p, [0, 0.5, 0]), cInf: 2, trav: put(sujood(T, L, mir), p, { mirror: mir }), head: add(p, [0.4, 0.4, 0]) }); }
    case "stars": { const p = onDune(0.35, 0, 0.03), k = smooth(u), c = cam([p[0] + 20.2, p[1] + 39.4 + 4 * k, p[2] + 82.6 + 6 * k], [p[0] - 10 * k, p[1] + 6.5 + 95 * Math.pow(k, 1.2), p[2] - 140 * k], 46 + 10 * k);
      const mir = mirrorFor(c, 1, 0), L = lightOf("moon", c, mir);
      return r({ state: "dunes:1:0:1:1", cam: c, focus: [0, 60, -200], cInf: 1, trav: put(sujood(T, L, mir), p, { mirror: mir }), head: add(p, [0.4, 0.4, 0]) }); }
  }
  throw new Error("no shot " + sh.kind);
};
export type FrameInfo = { frame: Frame; head: V3; shot: PShot };
const shake = (f: number) => { const sh = shotOf(f).kind; return sh === "umbrellaGone" || sh === "armRaise" ? 1.6 : sh === "boulderSlip" ? 1.2 : 0.4; };
export const shotAt = (f: number): FrameInfo => {
  const s = shotAt0(f), sh = shotOf(f), hh = handheld(f, shake(f)), set = setOf(s.world);
  const c = { ...s.cam, pos: add(W(s.kind, s.world, s.cam.pos), hh.pos), look: add(W(s.kind, s.world, s.cam.look), hh.look) };
  return { frame: { set, state: s.state, t: f / FPS, plan: { cam: c, focus: W(s.kind, s.world, s.focus), cInf: s.cInf, nearScale: 1.7 }, traveller: s.trav, others: s.others }, head: W(s.kind, s.world, s.head), shot: sh };
};
export const accentAt = (_f: number): Accent => ({ punch: 0, shake: 0, flash: 0, warm: false });
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200), v = new THREE.Vector3();
export const project = (f: number, p: V3) => { applyCam(pcam, shotAt(f).frame.plan.cam); pcam.updateProjectionMatrix(); v.set(...p).project(pcam); return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, behind: v.z > 1 }; };
/** the film look: grain, vignette, gentle lens breathing; a whip-pan blur on the beats; soft blur on dissolves; a
 *  short flash-blur on the montage's match cuts */
/** a lift for the darkest night shots (the black check: never darker than 4 % mean for over 0.5 s) */
const LIFT: Record<string, number> = { skyDive: 1.15, duaRise: 1.35, mRain: 1.35, shadow: 1.15, phone: 1.1, lightBreak: 1.45, fruitReach: 1.35, boulderPush: 1.15, boulderSlip: 1.15 };
export const fxAt = (f: number): FrameFx => {
  const t = f / FPS; let bx = 0, by = 0, flash = 0;
  for (const tr of TRANSITIONS) { const d = Math.abs(f - tr.f);
    if (tr.kind === "whip" && d < 6) bx = Math.max(bx, 50 * (1 - d / 6));
    if (tr.kind === "dissolve" && d < 9) { bx = Math.max(bx, 4 * (1 - d / 9)); by = Math.max(by, 4 * (1 - d / 9)); }
    if (tr.kind === "match" && d < 3) { flash = Math.max(flash, 0.22 * (1 - d / 3)); by = Math.max(by, 6 * (1 - d / 3)); } }
  const k = shotOf(f).kind, storm = k === "umbrellaGone" || k === "armRaise" ? 1 : 0;
  const breathe = 1.008 + 0.005 * Math.sin(t * 0.6);
  return { blurX: bx, blurY: by, ca: 0.8 + 1.2 * storm, glitch: 0, flash, vignette: 0.95, grain: true, zoom: { scale: breathe, x: 540, y: 900, blur: 0 }, css: `contrast(1.07) saturate(1.05) brightness(${LIFT[k] ?? 1})` };
};
export const pitchAt = (f: number) => { const c = shotAt(f).frame.plan.cam, dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2]; return (-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI; };
void lerp;
