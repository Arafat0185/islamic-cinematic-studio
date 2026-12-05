// Video 013 "The Strangers": a full POV film - the camera is the Traveller's eyes the whole time, at eye height, with a
// slow, natural walking sway (never shaky). His own hands and sleeves are drawn by the overlay (hands.tsx), in step with
// the camera (povAt). An English voice (a TikTok sound added in TikTok, not in our file) over a night: the dark forest
// with a small mushaf in his hands; his old friends at a campfire turning their backs; his family's house, the TV, the
// hall to his room; a friend pointing, the laughter; messages lighting up his phone; a street of whispers; the forest
// again, moonlight, a masjid glowing through the trees; wind and rain; one set of footprints; the row, shoulder to
// shoulder; takbir, the lamplight filling everything. Then Sheikh Yasser Al-Dossari's recitation of Al-Mutaffifin
// 83:29-36 (in our file): out of the masjid at dawn, the forest gold, birds, the cold campfire, the quiet street, a hand
// on a sunlit tree, the flowered meadow, and at "on adorned couches, observing" the slow tilt up from the path to the
// sunrise through the trees. Other people are faceless men, only ever seen from behind or in profile.
// Timing: videos/013-strangers/timing.json; shots: shots.json.
import * as THREE from "three";
import { Cam, V3, clamp01, smooth, applyCam } from "../../camera/ease";
import { light2D } from "../../render/card";
import type { Pen } from "../../draw/toon";
import { withLook } from "../../characters/traveller";
import { travellerThreeQuarterBack } from "../../characters/travellerPoses";
import { walker, back, sit, reachArm, LOOKS, type Card } from "../../characters/people";
import { handheld } from "../toolkit/timeline";
import type { Accent } from "../../film/film";
import { SET_OFFSET, Frame, TravellerCard, FrameFx, SetId } from "../../story/story";
import { STRANGERS_AREAS, FOREST, HOME, pathX } from "../../sets/strangers";
import { FRIENDS_AREAS } from "../../sets/friends";
import TIMING from "../../../../videos/013-strangers/timing.json";
import STORY from "../../../../videos/013-strangers/shots.json";

export const FPS = TIMING.fps;
export const F = (s: number) => Math.round(s * FPS);
export const FRAMES = Math.round(TIMING.length * FPS);
export const CARD_FROM = F(TIMING.cardFrom);
export const EV = STORY.events;
export type PShot = { kind: string; world: string; from: number; to: number };
export const SHOTS: PShot[] = STORY.shots.map((s, i, a) => ({ kind: s.kind, world: s.world, from: F(s.at), to: i + 1 < a.length ? F(a[i + 1].at) : FRAMES }));
export const shotOf = (f: number): PShot => { let s = SHOTS[0]; for (const x of SHOTS) if (f >= x.from) s = x; return s; };
export const TRANSITIONS = (EV.transitions as [number, string][]).map(([t, k]) => ({ f: F(t), kind: k }));

const q = (v: number, n: number) => Math.round(v * n) / n;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (u: number) => smooth(u) * 0.75 + clamp01(u) * 0.25;
const curve = (pts: number[][], t: number) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return lerp(va, vb, smooth((t - a) / (b - a))); } return pts[pts.length - 1][1]; };
export const rainAt = (t: number) => curve(EV.rain as number[][], t);
export const windAt = (t: number) => curve(EV.wind as number[][], t);
export const dawnAt = (t: number) => curve(EV.dawn as number[][], t);
const win = (t: number, ab: number[]) => clamp01((t - ab[0]) / (ab[1] - ab[0]));

/** where each world lives: (set, area offset); the masjid interior and the street are video 011's */
const WORLD: Record<string, { set: SetId; off: V3 }> = {
  forest: { set: "strangers", off: STRANGERS_AREAS.forest }, camp: { set: "strangers", off: STRANGERS_AREAS.camp }, home: { set: "strangers", off: STRANGERS_AREAS.home },
  road: { set: "friends", off: FRIENDS_AREAS.road }, masjidIn: { set: "friends", off: FRIENDS_AREAS.masjid },
};
export const W = (w: string, p: V3): V3 => add(add(p, SET_OFFSET[WORLD[w].set]), WORLD[w].off);
const EYE = 1.62, STEP = 0.72;
const LIGHT: Record<string, V3> = { moon: [-0.35, 0.75, -0.6], fire: [0, 0.3, -1], tv: [-1, 0.2, 0], lamp: [0.2, 0.9, 0.3], dawn: [-0.1, 0.3, 1] };
const camRight = (c: Cam) => { const f = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(); return new THREE.Vector3(-f.z, 0, f.x); };
const lightOf = (k: string, c: Cam, mirror = false) => q(light2D(new THREE.Vector3(...LIGHT[k]).normalize(), camRight(c), mirror), 30);
/** does a side-view card facing world direction (dx, dz) need mirroring (side views face screen right)? */
const mirrorFor = (c: Cam, dx: number, dz: number) => { const r = camRight(c); return dx * r.x + dz * r.z < 0; };

// ---------------- the POV camera ----------------
/** one moment of his eyes: where he is (area-local x, z), where he looks (a point), the walk (distance walked, how much
 *  he is walking 0..1) and the fov. The walking sway: a soft bob per step, a slow side-to-side sway every two steps, a
 *  little roll; the eyes stay steadier than the head (the look point sways less). */
type Eye = { x: number; z: number; look: V3; dist: number; walk: number; fov?: number; y?: number };
export type Pov = { cam: Cam; dist: number; walk: number; pitch: number };
const eyeCam = (e: Eye): Pov => {
  const ph = e.dist / STEP, k = e.walk;
  const bob = k * (0.017 * Math.cos(2 * Math.PI * ph) - 0.006), side = k * 0.02 * Math.sin(Math.PI * ph), roll = k * 0.006 * Math.sin(Math.PI * ph + 0.4);
  const y = (e.y ?? EYE) + bob;
  const fx = e.look[0] - e.x, fz = e.look[2] - e.z, fl = Math.hypot(fx, fz) || 1, rx = -fz / fl, rz = fx / fl;
  const pos: V3 = [e.x + rx * side, y, e.z + rz * side];
  const look: V3 = [e.look[0] + rx * side * 0.4, e.look[1] + bob * 0.5, e.look[2] + rz * side * 0.4];
  const pitch = (Math.atan2(look[1] - y, Math.hypot(look[0] - pos[0], look[2] - pos[2])) * 180) / Math.PI;
  return { cam: { pos, look, fov: e.fov ?? 62, roll }, dist: e.dist, walk: k, pitch };
};
/** a point d metres ahead of (x, z) toward (tx, tz), at height y */
const toward = (x: number, z: number, tx: number, tz: number, y: number, d = 8): V3 => { const dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz) || 1; return [x + (dx / l) * d, y, z + (dz / l) * d]; };
/** a height for the look point d m ahead at a pitch (degrees, negative = down) */
const atPitch = (deg: number, d = 8) => EYE + Math.tan((deg * Math.PI) / 180) * d;
/** walking along the forest path from z0 to z1 (dir -1: toward the masjid, +1: back toward the meadow) */
const pathWalk = (z0: number, z1: number, u: number, pitch = 0, k = 1, fov = 62, ahead = 7): Eye => {
  const z = lerp(z0, z1, u), x = pathX(z), s = Math.sign(z1 - z0) || -1, za = z + s * ahead;
  return { x, z, look: [pathX(za), atPitch(pitch, ahead), za], dist: Math.abs(z - z0), walk: k, fov };
};
/** u -> walked fraction for a walk that starts at full pace and eases to a stop at the end */
const easeStop = (u: number) => 1 - (1 - clamp01(u)) ** 2;

type Shot = { pov: Pov; state: string; focus: V3; cInf: number; others?: TravellerCard[] };

const forestState = (f: number, cx: number, cz: number) => { const t = f / FPS; return `forest|dawn=${q(dawnAt(t), 100)}|wind=${q(windAt(t), 50)}|cx=${q(cx, 10)}|cz=${q(cz, 10)}`; };
const campState = (f: number, fire: number, pv?: Pov) => `camp|dawn=${q(dawnAt(f / FPS), 100)}|wind=${q(windAt(f / FPS), 50)}|fire=${fire}|cx=${q(pv?.cam.pos[0] ?? 0, 10)}|cz=${q(pv?.cam.pos[2] ?? 6, 10)}`;

export const shotAt0 = (f: number): Shot & { world: string; kind: string } => {
  const sh = shotOf(f), t = f / FPS, a = sh.from, b = sh.to, u = clamp01((f - a) / Math.max(1, b - a)), w = sh.world;
  const r = (s: Shot) => ({ ...s, world: w, kind: sh.kind });
  const put = (c: Card, p: V3, o: { mirror?: boolean; scale?: number; roll?: number; blob?: string | null } = {}): TravellerCard => ({ pos: W(w, p), key: c.key, draw: c.draw as (p: Pen) => void, mirror: o.mirror, scale: o.scale, roll: o.roll, blob: o.blob });
  const fst = (pv: Pov) => forestState(f, pv.cam.pos[0], pv.cam.pos[2]);
  switch (sh.kind) {
    // ======================= "If a young man or woman becomes religious": the dark forest, the mushaf =======================
    case "mushaf": { const c1 = (EV.closeBook as number[])[1], up = smooth((t - c1 + 0.15) / 0.55);
      const e = pathWalk(9.4, 7.2, u, lerp(-42, -3, up), 0.75, 60); const pv = eyeCam(e);
      return r({ pov: pv, state: fst(pv), focus: [e.x, up > 0.5 ? 1.4 : 0.9, e.z - (up > 0.5 ? 6 : 0.6)], cInf: up > 0.5 ? 3 : 8 }); }
    // ======================= "strangers among old friends": the campfire; they turn their backs =======================
    case "campfire": case "ridicule": {
      const camp = sh.kind === "campfire", k = camp ? easeStop(u) : 1, z = camp ? lerp(9.6, 3.9, k) : 3.85, x = camp ? lerp(0.35, 0.05, k) : 0.05;
      const pt = win(t, EV.point as number[]), lookDown = camp ? 0 : smooth(pt / 0.35) * (1 - smooth((pt - 0.6) / 0.4));
      const pv = eyeCam({ x, z, look: [0.1 * (camp ? 0 : Math.sin(t * 0.7)), lerp(1.0, 0.05, lookDown), lerp(0, 2.2, lookDown)], dist: camp ? (9.6 - z) : 0, walk: camp ? 0.9 * (1 - k * k) : 0.12, fov: 58 });
      const c = pv.cam, turn = camp ? win(t, EV.turnBacks as number[]) : 1;
      const laugh = (ph: number) => (camp ? 0.4 : 1) * 0.012 * Math.abs(Math.sin(t * 6.5 + ph));
      const sideOr = (look: string, p: V3, dx: number, ph: number) => { const mir = mirrorFor(c, dx, 0), L = lightOf("fire", c, mir);
        if (turn < 0.35) return put(walker(look, { light: L, shawlNear: mir, headRot: 0.04 * Math.sin(t * 2 + ph) }), [p[0], laugh(ph), p[2]], { mirror: mir });
        if (turn < 0.7) return put({ key: `tqb|${look}|${L}|${mir}`, draw: (pp) => withLook(LOOKS[look], () => travellerThreeQuarterBack(pp, { light: L, shawlNear: mir })) }, [p[0], laugh(ph), p[2]], { mirror: dx > 0 });
        return put(back(look, L), [p[0], laugh(ph), p[2]], { roll: 0.02 * Math.sin(t * 6.5 + ph) }); };
      const others: TravellerCard[] = [sideOr("friend", [-0.72, 0, 1.45], 1, 0), sideOr("w3", [0.78, 0, 1.55], -1, 1.3)];
      // the two sitting by the fire, side-on, laughing
      for (const [look, x0, dx, ph] of [["w6", -1.42, 1, 2.1], ["w4", 1.4, -1, 0.7]] as [string, number, number, number][]) {
        const mir = mirrorFor(c, dx, 0); others.push(put(sit(look, "laugh", camp ? t * 0.6 : t, lightOf("fire", c, mir), mir), [x0, 0, -0.1], { mirror: mir })); }
      if (!camp) { // the one who points at his thobe: standing at the right, side-on, his arm out toward him
        const mir = mirrorFor(c, -1, 0.6), L = lightOf("fire", c, mir), up = smooth(pt / 0.25);
        others[1] = put(walker("w3", { light: L, shawlNear: mir, armN: reachArm(0, 0.15 * up), headRot: -0.05 + 0.04 * Math.sin(t * 6) }), [0.95, laugh(1.3), 1.75], { mirror: mir }); }
      return r({ pov: pv, state: campState(f, 1, pv), focus: [0, 1.0, 1.3], cInf: 4, others }); }
    // ======================= "even in their own homes, and within their families" =======================
    case "homeDoor": { const push = win(t, EV.pushDoor as number[]), z = lerp(1.75, 1.3, smooth(push)) - 1.0 * smooth((u - 0.62) / 0.38);
      const pv = eyeCam({ x: 0.02, z, look: [0, lerp(1.45, 1.5, u), -6], dist: 1.75 - z, walk: 0.35 + 0.55 * smooth((u - 0.55) / 0.3), fov: 60 });
      return r({ pov: pv, state: `home|door=${q(smooth(push), 60)}`, focus: [0, 1.3, -2], cInf: 3 }); }
    case "homeTV": { const z = lerp(-0.35, -2.7, u), side = Math.sin(Math.PI * clamp01(u * 1.15)) * 0.95;   // he glances left into the living room
      const yaw = -side * 1.0, look: V3 = [Math.sin(yaw) * 6, 1.32, z - Math.cos(yaw) * 6];
      const pv = eyeCam({ x: 0.05, z, look, dist: -0.35 - z, walk: 0.9, fov: 62 }), c = pv.cam;
      const fam = [["father", -4.75], ["oldMan", -3.95], ["brother", -3.15]] as [string, number][];
      const others = fam.map(([lk, zz], i) => put(back(lk, lightOf("tv", c)), [HOME.LIVING[0] + 0.05, -0.6 + (lk === "brother" ? 0.08 : 0) + 0.004 * Math.sin(t * 1.4 + i), zz], { blob: null }));
      return r({ pov: pv, state: `home|door=1`, focus: [-3.4, 1.0, -4], cInf: 3, others }); }
    // ======================= "Slandered": the messages; the phone face-down =======================
    case "phone": { const B = HOME.BED, pv = eyeCam({ x: B[0] - 0.45, z: B[2] + 0.35, y: 1.16, look: [B[0] - 1.05, 0.05, B[2] - 0.35], dist: 0, walk: 0.1, fov: 60 });
      return r({ pov: pv, state: `home|door=1`, focus: [B[0] - 0.7, 0.85, B[2]], cInf: 16 }); }
    // ======================= "And mocked": the street; whispers behind him; eyes ahead =======================
    case "street": case "quietStreet": { const night = sh.kind === "street", z0 = night ? 22 : 4, z = z0 - 1.22 * (t - a / FPS);
      const pv = eyeCam({ x: -5.0, z, look: [-4.7, night ? 1.52 : 1.6, z - 9], dist: z0 - z, walk: 1, fov: 60 });
      return r({ pov: pv, state: night ? "road:1:0.8" : "road:1:0.05", focus: [-4.8, 1.4, z - 8], cInf: 2 }); }
    // ======================= "but it does not harm them": the forest, moonlight on the path =======================
    case "steadyForest": { const pv = eyeCam(pathWalk(-8.6, -10.9, u, lerp(-4, 3, u), 1, 62)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 1.2, pv.cam.look[2]], cInf: 2 }); }
    // ======================= "the Prophet ﷺ said: 'Glad tidings to the strangers'": the masjid through the trees =======================
    case "masjidGlimpse": { const e = pathWalk(-98, -103.4, u, 0, 1, 58, 9), M = FOREST.MASJID, k = 0.35 + 0.45 * smooth(u);
      const lm = toward(e.x, e.z, M[0], FOREST.DOOR_Z, 2.0, 9); e.look = [lerp(e.look[0], lm[0], k), lerp(e.look[1], lm[1], k), lerp(e.look[2], lm[2], k)];
      const pv = eyeCam(e); return r({ pov: pv, state: fst(pv), focus: [M[0], 2, FOREST.DOOR_Z], cInf: 2 }); }
    // ======================= "patient in the face of harm": wind, branches, rain =======================
    case "windRain": { const pv = eyeCam(pathWalk(-40.0, -43.7, u, -2, 1, 64, 6)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 1.5, pv.cam.pos[2] - 2.5], cInf: 3 }); }
    // ======================= "the most severe in strangeness": one set of footprints =======================
    case "emptyPath": { const up = smooth((u - 0.25) / 0.65), pv = eyeCam(pathWalk(-60.6, -62.9, u, lerp(-36, -1, up), 0.85, 60, 8));
      return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 0.5, pv.cam.pos[2] - lerp(2.5, 8, up)], cInf: 3 }); }
    // ======================= "the true people of Allah": the row, shoulder to shoulder; takbir =======================
    case "enterMasjid": case "takbir": { const enter = sh.kind === "enterMasjid", k = enter ? easeStop(u / 0.9) : 1, z = lerp(1.9, -3.72, k);
      const pv = eyeCam({ x: 0, z, look: [0, enter ? 1.45 : 1.5, -14.5], dist: 1.9 - z, walk: enter ? 1 - k * k : 0.08, fov: enter ? 62 : 60 }), c = pv.cam;
      const row = ["w1", "w2", "w5", "w4", "w6", "w3"], xs = [-2.04, -1.36, -0.68, 0.68, 1.36, 2.04];
      const others = row.map((lk, i) => put(back(lk, lightOf("lamp", c)), [xs[i], 0, -4.0 + 0.02 * Math.sin(i * 3.1)], { blob: null }));
      return r({ pov: pv, state: "masjid", focus: [0, 1.4, enter ? -4 : -14], cInf: enter ? 3 : 5, others }); }
    // ======================= 83:29 out of the masjid at dawn =======================
    case "masjidExit": { const pv = eyeCam(pathWalk(-147.3, -143.0, u, lerp(-3, 2, u), 0.9, 62, 9)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 1.6, pv.cam.look[2]], cInf: 2 }); }
    case "goldForest": { const pv = eyeCam(pathWalk(-122, -117.4, u, lerp(2, 9, u), 1, 62, 9)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 2, pv.cam.look[2]], cInf: 2 }); }
    case "birds": { const pv = eyeCam(pathWalk(-82, -78.2, u, lerp(-6, 10, smooth((t - (EV.birdsUp as number)) / 2.4)), 1, 62, 8)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 2, pv.cam.look[2]], cInf: 2 }); }
    // ======================= 83:31 the cold campfire =======================
    case "emptyCamp": { const k = easeStop(u), z = lerp(9.4, 4.4, k);
      const pv = eyeCam({ x: lerp(0.3, 0.05, k), z, look: [0, lerp(1.2, 0.5, k), 0], dist: 9.4 - z, walk: 0.9 * (1 - k * k), fov: 58 });
      return r({ pov: pv, state: campState(f, 0, pv), focus: [0, 0.4, 0], cInf: 3 }); }
    case "campLeave": { const turn = smooth(u / 0.45), z = 4.4 + 2.8 * smooth((u - 0.25) / 0.75), yaw = Math.PI * turn;  // he turns from the ash and walks out toward the sunrise
      const pv = eyeCam({ x: 0.05 + 0.4 * Math.sin(Math.PI * turn), z, look: [0.05 + 8 * Math.sin(yaw) * 0.25, lerp(0.6, 1.9, turn), z - 8 * Math.cos(yaw)], dist: Math.max(0, z - 4.4) + 0.3 * u, walk: 0.3 + 0.7 * smooth((u - 0.25) / 0.3), fov: 60 });
      return r({ pov: pv, state: campState(f, 0, pv), focus: [0, 1.5, z + 6 * (turn > 0.5 ? 1 : -1)], cInf: 2 }); }
    case "forestReturn": { const pv = eyeCam(pathWalk(-30.5, -24.4, u, lerp(0, 5, u), 1, 62, 9)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 2, pv.cam.look[2]], cInf: 2 }); }
    // ======================= 83:33 his hand on a sunlit tree =======================
    case "treeTouch": { const T0 = FOREST.TOUCH, k = easeStop(u / 0.32), z = lerp(-21.6, -19.35, k), x = lerp(pathX(-21.6), pathX(-19.35) + 0.05, k);
      const turn = smooth((u - 0.02) / 0.22), up = smooth((u - 0.8) / 0.2);
      const ahead: V3 = [pathX(z + 7), EYE, z + 7], tree: V3 = [T0[0], lerp(1.45, 3.4, up), T0[2]];
      const pv = eyeCam({ x, z, look: [lerp(ahead[0], tree[0], turn), lerp(ahead[1], tree[1], turn), lerp(ahead[2], tree[2], turn)], dist: z + 21.2, walk: 1 - k * k + 0.05, fov: 60 });
      return r({ pov: pv, state: fst(pv), focus: [T0[0], 1.4, T0[2]], cInf: 5 }); }
    // ======================= 83:34-36 the meadow, the sunrise, the tilt up =======================
    case "meadow": { const pv = eyeCam(pathWalk(12.0, 15.6, u, lerp(-14, -6, u), 0.9, 62, 8)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 0.5, pv.cam.pos[2] + 5], cInf: 2 }); }
    case "sunPath": { const pv = eyeCam(pathWalk(16.0, 19.6, u, lerp(-4, 3, u), 1, 62, 9)); return r({ pov: pv, state: fst(pv), focus: [pv.cam.look[0], 2, pv.cam.look[2]], cInf: 2 }); }
    case "tiltUp": { const T1 = F(81.6), k = easeStop(clamp01((f - a) / F(3.4))), z = lerp(20.0, 21.5, k), x = pathX(z);
      const tilt = ease(clamp01((f - a - F(0.6)) / (T1 - a - F(0.6)))), pitch = lerp(-32, 7, tilt);
      const sunDir = [-38 - x, 330 - z], sl = Math.hypot(sunDir[0], sunDir[1]), d = 8, yawK = smooth(tilt);
      const fwd = [lerp(pathX(z + d) - x, (sunDir[0] / sl) * d, yawK), lerp(d, (sunDir[1] / sl) * d, yawK)];
      const pv = eyeCam({ x, z, look: [x + fwd[0], atPitch(pitch, d) + 0.05 * Math.sin(t * 0.4), z + fwd[1]], dist: z - 20, walk: 1 - k, fov: lerp(60, 58, tilt) });
      return r({ pov: pv, state: fst(pv), focus: [x, 3, z + 20], cInf: 2 }); }
  }
  throw new Error("no shot " + sh.kind);
};

export type FrameInfo = { frame: Frame; shot: PShot; pov: Pov };
const cache = new Map<number, FrameInfo>();
export const shotAt = (f: number): FrameInfo => {
  const hit = cache.get(f); if (hit) return hit;
  const s = shotAt0(f), sh = shotOf(f), hh = handheld(f, 0.55);
  // keep the look point above the ground (looking down, it is shortened along the same line of sight): a look point
  // under the floor would make the collision check pull the camera through the ground
  const c0 = s.pov.cam, ly = c0.look[1] + hh.look[1], py = c0.pos[1] + hh.pos[1], kk = ly < 0.15 ? (py - 0.15) / (py - ly) : 1;
  const lk: V3 = [c0.pos[0] + (c0.look[0] + hh.look[0] - c0.pos[0]) * kk, py + (ly - py) * kk, c0.pos[2] + (c0.look[2] + hh.look[2] - c0.pos[2]) * kk];
  const cam: Cam = { ...c0, pos: add(W(s.world, c0.pos), hh.pos), look: W(s.world, lk) };
  const set = WORLD[s.world].set;
  const out = { frame: { set, state: s.state, t: f / FPS, plan: { cam, focus: W(s.world, s.focus), cInf: s.cInf, nearScale: 1.6 }, traveller: null, others: s.others }, shot: sh, pov: s.pov };
  if (cache.size > 400) cache.clear(); cache.set(f, out); return out;
};
export const povAt = (f: number) => shotAt(f).pov;
export const accentAt = (_f: number): Accent => ({ punch: 0, shake: 0, flash: 0, warm: false });
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.1, 1200), v = new THREE.Vector3();
export const project = (f: number, p: V3) => { applyCam(pcam, shotAt(f).frame.plan.cam); pcam.updateProjectionMatrix(); v.set(...p).project(pcam); return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, behind: v.z > 1 }; };
/** a gentle lift for the darkest night shots */
const LIFT: Record<string, number> = { mushaf: 1.2, steadyForest: 2.0, masjidGlimpse: 1.25, windRain: 1.45, emptyPath: 1.3 };
/** the film look: grain, slow lens breathing; blur through the dissolves and mist; the flare into dawn */
export const fxAt = (f: number): FrameFx => {
  const t = f / FPS; let bx = 0, by = 0;
  for (const tr of TRANSITIONS) { const d = Math.abs(f - tr.f);
    if ((tr.kind === "dissolve" || tr.kind === "mist") && d < 12) { const k = 1 - d / 12; bx = Math.max(bx, 5 * k); by = Math.max(by, 5 * k); }
    if (tr.kind === "flare" && d < 18) { const k = 1 - d / 18; bx = Math.max(bx, 8 * k); by = Math.max(by, 8 * k); } }
  const breathe = 1.006 + 0.004 * Math.sin(t * 0.5);
  return { blurX: bx, blurY: by, ca: 0.7, glitch: 0, flash: 0, vignette: 1.0, grain: true, zoom: { scale: breathe, x: 540, y: 900, blur: 0 }, css: `contrast(1.06) saturate(1.04) brightness(${LIFT[shotOf(f).kind] ?? 1})` };
};
export const pitchAt = (f: number) => povAt(f).pitch;
