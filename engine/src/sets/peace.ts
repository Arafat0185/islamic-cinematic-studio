// Leave It To Time (video 012): "the drive home". Six places far apart in one set; the state picks the area (the others
// are hidden). States are "<area>|key=value|..." (missing keys take their defaults).
//   road     a night motorway in the rain: two carriageways, amber sodium lamps on the central reservation, wet asphalt
//            with long reflections, cat's eyes, a gantry, dark verges and trees, traffic with headlight / tail-light
//            streaks; his car (CAR) in the middle lane with a full interior (seats, dashboard, wheel, rear-view mirror,
//            wipers, rain on the windscreen). Dawn breaks ahead (-z) as `dawn` goes 0 -> 1.
//              s     the distance he has driven (m): the world slides past the car (everything repeats every 200 m)
//              t0    the film time (s) for the traffic; rain 0..1 falling (glass drops follow it); glass 0..1 drops on glass
//              dawn  0 night .. 1 sunrise; tr 0..1 how much traffic; wipT seconds since the wipers started (<0 off)
//              ind   1 = the left indicator blinking; wheel 0 = hide the 3D steering wheel (the hands close-up draws it)
//              mir   0..1 how far the city has shrunk in the rear-view mirror
//   layby    a viewpoint lay-by on a hill in the rain: the city's lights spread far below (-z); the car pulls in from the
//            road (car=x,z,heading) and stops facing the city
//   cafe     a warm café at night (round table for two, chairs, pendant lamps, a rainy street window)
//   desk     a desk by a rainy window: a cracked phone, a broken wristwatch, a stack of unpaid bills (whole=1: the
//            phone mended, the watch ticking, the bills squared away)
//   tree     a lone roadside tree under a turning night sky: lapse 0..1 turns the stars and races the clouds; leaves 0..1
//            how much foliage, autumn 0..1 its colour (green -> amber)
//   masjid   a small masjid at sunrise: a wet car park with puddles, the car (car=x,z,heading, door=0..1 open)
// His car points to -z; right-hand drive (he sits at CAR.SEAT, +x side). Nothing here is ever depicted beyond people,
// places and light.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "../camera/ease";
import type { GradeParams } from "../render/grade";
import { NOINK } from "../render/ink";
import { ctex, rep } from "../draw/paint";
import { StorySet, SetLook, mat, glow, box, cyl, sun, skyDome, lightBeam, facade } from "./common";

export const PEACE_AREAS: Record<string, V3> = { road: [0, 0, 0], layby: [1000, 0, 0], cafe: [2000, 0, 0], desk: [3000, 0, 0], tree: [4000, 0, 0], masjid: [5000, 0, 0] };
/** his car on the motorway: lane centre x, the driver's hip (his card's soles are at SEAT, the hip HIP above), the wheel */
export const CAR = { X: -5.8, SEAT: [0.4, -0.02, 0.04] as V3, HIP: 0.48, WHEEL: [0.4, 1.0, -0.42] as V3, MIRROR: [0, 1.415, -0.352] as V3,
  BONNET_Y: 0.98, LEN: 4.6, WS: [0, 1.265, -0.635] as V3 };
export const ROADW = { LANES: [-2.2, -5.8, -9.4], ONCOMING: [2.2, 5.8, 9.4], LAMP_GAP: 40, PERIOD: 200, LAMP_Y: 10.6, LAMP_X: 2.6 };
export const LAYBY = { STOP: [0, 0, 0] as V3, CITY_Z: -260, EDGE_Z: -6.5 };
export const CAFE = { TABLE: [0, 0, 0] as V3, TABLE_H: 0.75 };
export const DESK = { TOP: 0.76, PHONE: [-0.25, 0, 0.05] as V3, WATCH: [0.18, 0, 0.12] as V3, BILLS: [0.05, 0, -0.18] as V3 };
export const MASJID = { DOOR: [0, 0, -12] as V3, PARK: [3.4, 0, -4.4] as V3, SUN: [-260, 32, -420] as V3 };

/** wet night: deep blacks, amber highlights, teal-blue shadows */
export const GRADE_WET: GradeParams = { ky: [0, 0.045, 0.19, 0.48, 0.78, 0.94, 1], sat: [1.0, 1.08, 1.06], tintS: [0.05, -0.02], tintM: [0.01, 0.0], tintH: [-0.04, 0.035], vig: [0.36, 0.33] };
/** warm interiors */
export const GRADE_AMBER: GradeParams = { ky: [0, 0.055, 0.21, 0.5, 0.79, 0.94, 1], sat: [0.98, 1.05, 1.05], tintS: [0.025, 0.0], tintM: [-0.01, 0.014], tintH: [-0.035, 0.03], vig: [0.34, 0.34] };
/** dawn: golden */
export const GRADE_DAWN: GradeParams = { ky: [0, 0.06, 0.22, 0.52, 0.82, 0.955, 1], sat: [1.04, 1.1, 1.05], tintS: [0.025, 0.02], tintM: [-0.016, 0.026], tintH: [-0.04, 0.03], vig: [0.3, 0.34] };

const filt = (t: THREE.Texture) => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; return t; };
const asphaltTex = () => filt(rep(ctex("pAsphalt", 512, 512, (g, r) => {
  g.fillStyle = "#24272e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "130,140,160" : "4,5,8"},${0.08 + 0.14 * r()})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(8,10,14,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + 70 * r(), 10 + 24 * r(), r() * 3, 0, Math.PI * 2); g.fill(); }
  for (const x of [120, 392]) { g.fillStyle = "rgba(6,7,10,0.3)"; g.fillRect(x - 30, 0, 60, 512); }    // darker tyre tracks
}), 3, 120));
const grassTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "120,140,130" : "6,10,10"},${0.15 + 0.25 * r()})`; g.lineWidth = 1.2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - 8 * r()); g.stroke(); }
}), 30, 30));
const woodTex = (key: string, base: string, rx = 2, ry = 2) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 6; j++) { g.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * r()})`; g.fillRect(0, j * 86, 512, 86); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, j * 86, 512, 2); }
  for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,230,200" : "0,0,0"},0.06)`; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 8); g.stroke(); }
}), rx, ry));
const stoneTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, j * 64, 512, 3); for (let i = 0; i < 4; i++) g.fillRect(i * 128 + (j % 2) * 64, j * 64, 3, 64); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
}), 6, 2));
const softTex = (key: string) => ctex(key, 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** a long soft streak (a reflection on wet asphalt): bright in the middle of its length, fading to the ends and edges */
const streakTex = (key: string) => ctex(key, 64, 256, (g) => { for (let y = 0; y < 256; y++) { const a = Math.sin((Math.PI * y) / 256) ** 1.6; const gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, y, 64, 1); } });

const gaugeTex = () => ctex("pGauge", 256, 72, (g) => { g.fillStyle = "#06080c"; g.fillRect(0, 0, 256, 72);
  for (const cx of [70, 186]) { g.strokeStyle = "rgba(120,200,255,0.9)"; g.lineWidth = 3; g.beginPath(); g.arc(cx, 40, 28, Math.PI * 0.8, Math.PI * 2.2); g.stroke();
    for (let i = 0; i <= 8; i++) { const a = Math.PI * (0.8 + 1.4 * i / 8); g.beginPath(); g.moveTo(cx + 22 * Math.cos(a), 40 + 22 * Math.sin(a)); g.lineTo(cx + 27 * Math.cos(a), 40 + 27 * Math.sin(a)); g.stroke(); }
    g.strokeStyle = "rgba(255,140,60,0.95)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, 40); g.lineTo(cx + 22 * Math.cos(Math.PI * 1.35), 40 + 22 * Math.sin(Math.PI * 1.35)); g.stroke(); }
  g.fillStyle = "rgba(120,200,255,0.8)"; g.fillRect(118, 30, 20, 10); });
const sm = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const fract = (x: number) => x - Math.floor(x);
const mixHex = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
/** parse "area|k=v|k=v" */
const parse = (state: string) => { const [name, ...kv] = state.split("|"); const o: Record<string, string> = {}; for (const s of kv) { const [k, v] = s.split("="); o[k] = v; }
  return { name, n: (k: string, d = 0) => (o[k] === undefined || o[k] === "" ? d : Number(o[k])), s: (k: string) => o[k] }; };

/** a live canvas texture (redrawn per frame) */
const live = (w: number, h: number) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const g = cv.getContext("2d")!; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return { g, tex, w, h }; };
const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
const noCollide = (o: THREE.Object3D) => o.traverse((x) => (x.userData.noCollide = true));

// ---------------- rain on glass (drops, runs, wipers) ----------------
const WIPE_PERIOD = 1.3, WIPE_MAX = 2.25, WIPE_LEN = 0.66;
/** the wiper angle (radians, 0 = lying along the bottom) at s seconds after they start */
export const wiperAngle = (s: number) => (s < 0 ? 0 : WIPE_MAX * (0.5 - 0.5 * Math.cos((2 * Math.PI * s) / WIPE_PERIOD)));
type Drop = { u: number; v: number; s: number; run: number; ph: number };
const makeDrops = (n: number, seed: number): Drop[] => { let sd = seed; const r = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  return Array.from({ length: n }, () => ({ u: r(), v: r(), s: 0.5 + r() * r() * 2.6, run: r() < 0.22 ? 0.03 + 0.08 * r() : 0, ph: r() })); };
/** paints a glass pane: haze, drops (bigger = brighter), a few running down; `age(u, v)` = seconds since a wiper last
 *  passed there (Infinity = never), tint = the drops' highlight colour (sunrise gold at dawn) */
const paintGlass = (L: ReturnType<typeof live>, drops: Drop[], t: number, k: number, haze: number, tint: [number, number, number], age?: (u: number, v: number) => number, bokeh?: { u: number; v: number; r: number; c: string }[]) => {
  const { g, w, h } = L; g.clearRect(0, 0, w, h);
  if (haze > 0) { g.fillStyle = `rgba(150,165,190,${haze})`; g.fillRect(0, 0, w, h); }
  if (bokeh) for (const b of bokeh) { const gr = g.createRadialGradient(b.u * w, (1 - b.v) * h, 0, b.u * w, (1 - b.v) * h, b.r * w); gr.addColorStop(0, b.c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  const [tr, tg, tb] = tint;
  for (const d of drops) {
    let v = d.v; if (d.run) v = 1 - fract(1 - d.v + d.run * t * (0.6 + d.ph));
    let a = k; if (age) { const ag = age(d.u, v); a *= Math.min(1, ag / 0.9); }
    if (a <= 0.01) continue;
    const x = d.u * w, y = (1 - v) * h, rr = d.s * (w / 512) * 3.2;
    if (d.run) { g.strokeStyle = `rgba(${tr},${tg},${tb},${0.16 * a})`; g.lineWidth = rr * 0.55; g.beginPath(); g.moveTo(x, y - rr * 9); g.lineTo(x + 0.6, y); g.stroke(); }
    const gr = g.createRadialGradient(x - rr * 0.35, y - rr * 0.35, 0, x, y, rr);
    gr.addColorStop(0, `rgba(${tr},${tg},${tb},${0.75 * a})`); gr.addColorStop(0.55, `rgba(${Math.round(tr * 0.45)},${Math.round(tg * 0.5)},${Math.round(tb * 0.6)},${0.42 * a})`); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill();
  }
  L.tex.needsUpdate = true;
};

// ---------------- the car ----------------
type CarParts = ReturnType<typeof buildCarModel>;
const buildCarModel = (parent: THREE.Object3D, paintC: string, interior: boolean) => {
  const car = new THREE.Group(); parent.add(car);
  const paint = mat(paintC), dark = mat("#121418"), trim = mat("#1b1e24"), cloth = mat("#2c2a2e"), dash = mat("#16171b");
  // body: bonnet, boot, sides (the driver's door is its own group), floor, sills; pillars and roof
  box(car, [-0.88, 0.32, -2.3], [0.88, CAR.BONNET_Y, -0.95], paint);
  box(car, [-0.88, 0.32, 1.35], [0.88, 1.0, 2.3], paint);
  box(car, [-0.92, 0.32, -0.95], [-0.86, 1.0, 1.35], paint);
  box(car, [0.86, 0.32, 0.1], [0.92, 1.0, 1.35], paint);
  const door = new THREE.Group(); door.position.set(0.89, 0, -0.95); car.add(door);
  box(door, [-0.03, 0.32, 0], [0.03, 1.0, 1.05], paint);
  box(car, [-0.86, 0.32, -0.95], [0.86, 0.36, 1.35], cloth, false);
  box(car, [-0.92, 0.32, -2.32], [0.92, 0.52, -2.26], dark);       // front bumper
  box(car, [-0.92, 0.32, 2.26], [0.92, 0.55, 2.32], dark);         // rear bumper
  const strut = (a: V3, b: V3, w = 0.07) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.BoxGeometry(w, A.distanceTo(B), w), paint);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = true; car.add(m); return m; };
  for (const s of [-1, 1]) { strut([s * 0.88, 1.0, -0.95], [s * 0.82, 1.55, -0.32]); strut([s * 0.88, 1.0, 0.1], [s * 0.84, 1.55, 0.1], 0.09); strut([s * 0.88, 1.0, 1.35], [s * 0.82, 1.55, 0.97], 0.12); }
  box(car, [-0.86, 1.52, -0.34], [0.86, 1.59, 0.99], paint);
  box(car, [-0.92, 0.95, -0.95], [-0.86, 1.0, 1.35], trim, false); box(car, [0.86, 0.95, 0.1], [0.92, 1.0, 1.35], trim, false);
  // wheels: a tyre and a hub with spokes (so they visibly turn)
  const wheels: THREE.Group[] = [];
  for (const [x, z] of [[-0.86, -1.45], [0.86, -1.45], [-0.86, 1.45], [0.86, 1.45]]) {
    const g = new THREE.Group(); g.position.set(x, 0.36, z); car.add(g); wheels.push(g);
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 22), mat("#101114")); tyre.rotation.z = Math.PI / 2; g.add(tyre);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 18), mat("#8a8e96")); hub.rotation.z = Math.PI / 2; g.add(hub);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.4), mat("#3a3c42")); sp.rotation.x = (k * Math.PI * 2) / 5; g.add(sp); }
  }
  // lights: headlights, tail lights, the left indicators
  const head = glow("#f4f6ff", 3.2), tail = glow("#ff2a1c", 2.6), ind = glow("#ffa21c", 3.0);
  for (const s of [-1, 1]) {
    const h0 = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), head); h0.position.set(s * 0.6, 0.68, -2.305); h0.rotation.y = Math.PI; car.add(h0);
    const t0 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), tail); t0.position.set(s * 0.66, 0.84, 2.305); car.add(t0);
  }
  for (const [z, ry] of [[-2.306, Math.PI], [2.306, 0]] as [number, number][]) { const i0 = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.08), ind); i0.position.set(-0.82, z < 0 ? 0.68 : 0.84, z); i0.rotation.y = ry; car.add(i0); }
  const soft = softTex("pSoft");
  const pool = (w: number, d: number, pos: V3, colour: string, k: number) => { const m = new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(colour).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(...pos); p.renderOrder = 2; noink(p); car.add(p); return m; };
  const headPool = pool(4.4, 26, [0, 0.025, -15], "#dfe8ff", 0.4), tailPool = pool(2.6, 6, [0, 0.025, 4.6], "#ff3020", 0.35), indPool = pool(1.6, 1.6, [-1.0, 0.03, -2.5], "#ffa020", 0.0);
  const beams = [-1, 1].map((s) => lightBeam(car, [s * 0.6, 0.68, -2.35], [s * 0.9, 0.0, -18], 0.3, 4.4, "#dfe8ff", 0.1));
  const parts = { car, door, wheels, head, tail, ind, headPool, tailPool, indPool, beams, wheel3D: null as THREE.Object3D | null, wipers: [] as THREE.Group[], ws: null as ReturnType<typeof live> | null,
    side: null as ReturnType<typeof live> | null, mirror: null as ReturnType<typeof live> | null, dashGlow: null as THREE.MeshBasicMaterial | null, cabin: null as THREE.PointLight | null, glassMats: [] as THREE.MeshBasicMaterial[] };
  if (interior) {
    box(car, [-0.86, 0.62, -0.95], [0.86, 1.02, -0.62], dash);
    const dg = new THREE.MeshBasicMaterial({ map: gaugeTex(), color: new THREE.Color(0.5, 0.55, 0.6) }); const cl = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.09), dg); cl.position.set(0.4, 0.95, -0.615); car.add(cl); parts.dashGlow = dg;
    const amberDot = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.03), glow("#ffb040", 1.6)); amberDot.position.set(0.02, 0.9, -0.615); car.add(amberDot);
    // the steering wheel: a rim, three spokes, a boss; its column into the dashboard
    const sw = new THREE.Group(); sw.position.set(...CAR.WHEEL); sw.rotation.x = -0.45; car.add(sw);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 10, 36), trim); sw.add(rim);
    for (const a of [0, Math.PI, -Math.PI / 2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.02), trim); sp.position.set(0.085 * Math.cos(a), 0.085 * Math.sin(a), 0); sp.rotation.z = a; sw.add(sp); }
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), trim); boss.rotation.x = Math.PI / 2; sw.add(boss);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.3, 8), dash); col.position.set(0.4, 0.92, -0.56); col.rotation.x = 1.0; car.add(col);
    parts.wheel3D = sw;
    // seats: two front (low backs, no headrests: he is seen over his own), a rear bench
    for (const x of [0.4, -0.4]) { box(car, [x - 0.24, 0.36, -0.12], [x + 0.24, 0.46, 0.3], cloth); box(car, [x - 0.24, 0.46, 0.3], [x + 0.24, 0.94, 0.42], cloth); }
    box(car, [-0.84, 0.36, 0.78], [0.84, 0.52, 1.25], cloth); box(car, [-0.84, 0.52, 1.18], [0.84, 1.0, 1.32], cloth);
    // the rear-view mirror (its face shows a painted view out of the back: `mirror`)
    box(car, [-0.012, 1.45, -0.37], [0.012, 1.53, -0.35], dark, false);
    box(car, [-0.16, 1.37, -0.375], [0.16, 1.46, -0.357], dark, false);
    parts.mirror = live(512, 144);
    const mf = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.084), new THREE.MeshBasicMaterial({ map: parts.mirror.tex, fog: false })); mf.position.set(...CAR.MIRROR); noink(mf); car.add(mf);
    // the windscreen: a pane of rain (local x across, y up the glass) and the two wipers pivoting at its foot
    const ws = new THREE.Group(); ws.position.set(...CAR.WS); ws.rotation.x = 0.872; car.add(ws);
    parts.ws = live(512, 256);
    const wm = new THREE.MeshBasicMaterial({ map: parts.ws.tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.823), wm); noink(pane); pane.renderOrder = 4; ws.add(pane); parts.glassMats.push(wm);
    for (const u of [0.24, 0.66]) { const g = new THREE.Group(); g.position.set((u - 0.5) * 1.66, -0.39, 0.012); ws.add(g);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(WIPE_LEN, 0.016, 0.012), dark); arm.position.x = WIPE_LEN / 2; g.add(arm); noCollide(g); parts.wipers.push(g); }
    // the driver's window: a lighter rain
    parts.side = live(256, 256);
    const sm0 = new THREE.MeshBasicMaterial({ map: parts.side.tex, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.52), sm0); sp.position.set(0.905, 1.27, -0.42); sp.rotation.y = Math.PI / 2; noink(sp); sp.renderOrder = 4; car.add(sp); parts.glassMats.push(sm0);
    const cab = new THREE.PointLight("#ffb070", 0, 2.6, 1.2); cab.position.set(0.1, 1.35, -0.25); car.add(cab); parts.cabin = cab;
  }
  noCollide(car);
  return parts;
};
/** the painted view in the rear-view mirror (mirrored): the road behind, lamps converging, the city shrinking (k), rain */
const paintMirror = (L: ReturnType<typeof live>, k: number, t: number, drops: Drop[]) => {
  const { g, w, h } = L; const vx = w * 0.52, vy = h * 0.46;
  const sky = g.createLinearGradient(0, 0, 0, vy); sky.addColorStop(0, "#07080e"); sky.addColorStop(1, "#3a2a22"); g.fillStyle = sky; g.fillRect(0, 0, w, vy);
  g.fillStyle = "#0a0b10"; g.fillRect(0, vy, w, h - vy);
  // the city at the vanishing point: towers with lit windows and a glow, shrinking as he drives away
  const s = 1 - 0.78 * sm(k), cw = w * 0.62 * s, ch = h * 0.34 * s;
  const glw = g.createRadialGradient(vx, vy, 0, vx, vy, cw * 0.8); glw.addColorStop(0, `rgba(255,150,70,${0.55})`); glw.addColorStop(1, "rgba(255,120,60,0)"); g.fillStyle = glw; g.fillRect(0, 0, w, h);
  let sd = 5; const r = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  for (let i = 0; i < 26; i++) { const bx = vx - cw / 2 + r() * cw, bw = cw * (0.03 + 0.05 * r()), bh = ch * (0.3 + 0.7 * r());
    g.fillStyle = "#121420"; g.fillRect(bx, vy - bh, bw, bh);
    for (let j = 0; j < 7; j++) if (r() < 0.6) { g.fillStyle = `rgba(255,${190 + 40 * r()},120,${0.5 + 0.4 * Math.sin(t * 2 + i + j)})`; g.fillRect(bx + r() * bw, vy - r() * bh, Math.max(1, bw * 0.15), Math.max(1, bh * 0.05)); } }
  // the road: edges and dashed lanes converging, lamps on both sides converging (amber), a car's headlights far behind
  g.strokeStyle = "rgba(200,190,170,0.4)"; g.lineWidth = 2;
  for (const e of [-1.2, -0.4, 0.4, 1.2]) { g.beginPath(); g.moveTo(vx + e * w * 0.9, h); g.lineTo(vx + e * 2, vy); g.stroke(); }
  for (let i = 0; i < 9; i++) { const u = fract(i / 9 + t * 0.55), d = u * u, x = vx + 0.62 * w * d, y = vy - h * 0.45 * d;
    g.fillStyle = `rgba(255,180,80,${0.9})`; g.beginPath(); g.arc(x, y, 1 + 7 * d, 0, Math.PI * 2); g.fill();
    const gl = g.createRadialGradient(x, y, 0, x, y, 6 + 22 * d); gl.addColorStop(0, "rgba(255,170,70,0.35)"); gl.addColorStop(1, "rgba(255,170,70,0)"); g.fillStyle = gl; g.fillRect(x - 40, y - 40, 80, 80); }
  for (const dx of [-5, 5]) { g.fillStyle = "rgba(240,245,255,0.9)"; g.beginPath(); g.arc(vx + w * 0.07 + dx * (1 - 0.5 * k), vy + 6, 3, 0, Math.PI * 2); g.fill(); }
  for (const d of drops.slice(0, 40)) { const x = d.u * w, y = d.v * h, rr = d.s * 2.2; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, "rgba(220,230,255,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  // the mirror's dark frame vignette
  const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.55); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.7)"); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  L.tex.needsUpdate = true;
};

export const buildPeace = (offset: V3): StorySet => {
  const root = new THREE.Group(); root.position.set(...offset);
  const area = (k: string) => { const g = new THREE.Group(); g.position.set(...PEACE_AREAS[k]); root.add(g); return g; };
  const lam = (c: string, map?: THREE.Texture) => mat(c, map ? { map } : {});
  let sd = 12; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const soft = softTex("pSoft"), streak = streakTex("pStreak");
  const additive = (map: THREE.Texture, colour: string, k: number) => new THREE.MeshBasicMaterial({ map, color: new THREE.Color(colour).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pool = (parent: THREE.Object3D, w: number, d: number, pos: V3, m: THREE.Material, upright = false, ry = 0) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); if (!upright) p.rotation.x = -Math.PI / 2; p.rotation.y = ry; p.position.set(...pos); p.renderOrder = 2; noink(p); parent.add(p); return p; };
  const merged = (parent: THREE.Object3D, geos: THREE.BufferGeometry[], m: THREE.Material, ink = true, shadow = true) => {
    const mesh = new THREE.Mesh(mergeGeometries(geos, false)!, m); mesh.castShadow = shadow; mesh.receiveShadow = true; if (!ink) noink(mesh); parent.add(mesh); return mesh; };
  const boxG = (min: V3, max: V3) => { const g = new THREE.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]); g.translate((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2); return g; };
  const planeG = (w: number, d: number, pos: V3, flat = true) => { const g = new THREE.PlaneGeometry(w, d); if (flat) g.rotateX(-Math.PI / 2); g.translate(...pos); return g; };
  /** a dark deciduous tree (trunk + canopy blobs) as geometry */
  const treeGeo = (x: number, z: number, h: number, w: number, T: THREE.BufferGeometry[], C: THREE.BufferGeometry[]) => {
    const t = new THREE.CylinderGeometry(0.1 * w, 0.18 * w, h * 0.62, 7); t.translate(x, h * 0.31, z); T.push(t);
    for (let i = 0; i < 5; i++) { const s = new THREE.IcosahedronGeometry(w * (0.75 + 0.5 * rnd()), 1); s.scale(1, 0.85, 1); s.translate(x + (rnd() - 0.5) * w * 1.6, h * (0.6 + 0.35 * rnd()), z + (rnd() - 0.5) * w * 1.4); C.push(s); }
  };
  const stars = (parent: THREE.Object3D, r: number, n: number, size: number) => {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, el = Math.asin(0.05 + 0.95 * Math.pow(rnd(), 0.8)); pos.set([r * Math.cos(el) * Math.cos(a), r * Math.sin(el), r * Math.cos(el) * Math.sin(a)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color("#e8ecff"), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Points(g, m); p.frustumCulled = false; noink(p); parent.add(p); return p;
  };
  const clouds = (parent: THREE.Object3D, n: number, y0: number, y1: number, zc: number, spread: number, colour: string, op: number) => Array.from({ length: n }, () => {
    const m0 = new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(colour), transparent: true, opacity: op, depthWrite: false, fog: false });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(120 + 160 * rnd(), 18 + 16 * rnd()), m0); c.position.set((rnd() - 0.5) * spread, y0 + (y1 - y0) * rnd(), zc + 40 * rnd()); noink(c); parent.add(c); return { m: c, mat: m0, x0: c.position.x };
  });

  // =========================================== ROAD ===========================================
  const R = area("road"), P = ROADW.PERIOD;
  const scroller = new THREE.Group(); R.add(scroller);
  const wet = new THREE.MeshPhongMaterial({ map: asphaltTex(), shininess: 110, specular: new THREE.Color("#4a5060"), color: "#ffffff" });
  { const road = new THREE.Mesh(new THREE.BoxGeometry(29, 0.1, 1200), wet); road.position.set(0, -0.05, -200); road.receiveShadow = true; scroller.add(road);
    (wet.map as THREE.Texture).repeat.set(3, 120); }
  // lane lines (dashes 3 m per 10 m), the solid edge lines, cat's eyes
  { const D: THREE.BufferGeometry[] = [], Wl: THREE.BufferGeometry[] = [], Ce: THREE.BufferGeometry[] = [], Cr: THREE.BufferGeometry[] = [];
    for (let z = -800; z < 400; z += 10) for (const x of [-4.0, -7.6, 4.0, 7.6]) { D.push(boxG([x - 0.08, 0, z], [x + 0.08, 0.006, z + 3])); Ce.push(boxG([x - 0.04, 0, z + 6.2], [x + 0.04, 0.03, z + 6.3])); }
    for (const x of [-0.75, -11.2, 0.75, 11.2]) Wl.push(boxG([x - 0.1, 0, -800], [x + 0.1, 0.006, 400]));
    for (let z = -800; z < 400; z += 10) for (const x of [-11.35, 11.35]) Cr.push(boxG([x - 0.04, 0, z + 1], [x + 0.04, 0.03, z + 1.1]));
    merged(scroller, D, lam("#c9c4b4"), false, false); merged(scroller, Wl, lam("#d8d2c0"), false, false);
    merged(scroller, Ce, glow("#e8f0ff", 1.6), false, false); merged(scroller, Cr, glow("#ff4030", 1.6), false, false); }
  // the hard shoulders' kerbs, the verges, a ditch line of trees on the embankments (repeats every 200 m)
  for (const s of [-1, 1]) {
    box(R, s < 0 ? [-60, -0.4, -900] : [14.5, -0.4, -900], s < 0 ? [-14.5, 0.35, 500] : [60, 0.35, 500], lam("#ffffff", grassTex("pGrass", "#121a16")));
    // one 200 m tile of trees, copied exactly (so the wrap-around is seamless)
    const T0: THREE.BufferGeometry[] = [], C0: THREE.BufferGeometry[] = [];
    for (let z = 0; z < P; z += 6 + 9 * rnd()) treeGeo(s * (17 + 10 * rnd()), z, 7 + 6 * rnd(), 1.5 + 0.8 * rnd(), T0, C0);
    const tT = mergeGeometries(T0, false)!, tC = mergeGeometries(C0, false)!, T: THREE.BufferGeometry[] = [], C: THREE.BufferGeometry[] = [];
    for (let k = -5; k <= 1; k++) { T.push(tT.clone().translate(0, 0, k * P)); C.push(tC.clone().translate(0, 0, k * P)); }
    merged(scroller, T, lam("#0c0d10"), true, false); merged(scroller, C, lam("#0e1614"), true, false);
  }
  // the central reservation: a concrete barrier
  box(R, [-0.35, 0, -900], [0.35, 0.85, 500], lam("#5a5c62")); box(R, [-0.42, 0.62, -900], [0.42, 0.7, 500], lam("#7a7c82"), false);
  // lamps every 40 m on the central reservation: pole, two arms, amber heads, pools and long wet reflections on the road
  const lampHead = glow("#ffb24a", 3.0) as THREE.MeshBasicMaterial, lampHeadBase = lampHead.color.clone();
  const poolM = additive(soft, "#ff9a3a", 0.55), reflM = additive(streak, "#ffa64a", 0.5), haloM = additive(soft, "#ffb060", 0.45);
  const lampPoolBase = poolM.color.clone(), reflBase = reflM.color.clone(), haloBase = haloM.color.clone();
  { const Pg: THREE.BufferGeometry[] = [], Hg: THREE.BufferGeometry[] = [], Pl: THREE.BufferGeometry[] = [], Rf: THREE.BufferGeometry[] = [], Ha: THREE.BufferGeometry[] = [];
    for (let z = -800; z < 400; z += ROADW.LAMP_GAP) {
      const pole = new THREE.CylinderGeometry(0.1, 0.16, ROADW.LAMP_Y + 0.4, 8); pole.translate(0, (ROADW.LAMP_Y + 0.4) / 2, z); Pg.push(pole);
      for (const s of [-1, 1]) { Pg.push(boxG([Math.min(0, s * ROADW.LAMP_X), ROADW.LAMP_Y + 0.25, z - 0.06], [Math.max(0, s * ROADW.LAMP_X), ROADW.LAMP_Y + 0.37, z + 0.06]));
        Hg.push(boxG([s * ROADW.LAMP_X - 0.35, ROADW.LAMP_Y + 0.08, z - 0.16], [s * ROADW.LAMP_X + 0.35, ROADW.LAMP_Y + 0.22, z + 0.16]));
        Pl.push(planeG(15, 15, [s * 3.6, 0.02, z])); Rf.push(planeG(1.6, 34, [s * 4.6, 0.025, z + 14])); Rf.push(planeG(1.0, 26, [s * 8.2, 0.026, z + 10]));
        Ha.push(planeG(3.2, 3.2, [s * ROADW.LAMP_X, ROADW.LAMP_Y + 0.1, z], false)); } }
    merged(scroller, Pg, lam("#2a2c32")); merged(scroller, Hg, lampHead, false, false);
    for (const [gs, m] of [[Pl, poolM], [Rf, reflM], [Ha, haloM]] as [THREE.BufferGeometry[], THREE.Material][]) { const me = merged(scroller, gs, m, false, false); me.renderOrder = 2; }
  }
  // a gantry with blank blue direction boards (one per 200 m)
  { const Gg: THREE.BufferGeometry[] = [];
    for (let z = -700; z < 400; z += P) { for (const x of [-13, 13]) { const c = new THREE.CylinderGeometry(0.22, 0.22, 7.5, 10); c.translate(x, 3.75, z + 20); Gg.push(c); }
      Gg.push(boxG([-13, 7.1, z + 19.7], [13, 7.6, z + 20.3])); }
    merged(scroller, Gg, lam("#3a3e46"));
    const signT = ctex("pSign", 512, 160, (g) => { g.fillStyle = "#1c3c8a"; g.fillRect(0, 0, 512, 160); g.strokeStyle = "#e8eef8"; g.lineWidth = 6; g.strokeRect(8, 8, 496, 144);
      g.fillStyle = "#e8eef8"; g.beginPath(); g.moveTo(60, 120); g.lineTo(60, 64); g.lineTo(40, 64); g.lineTo(74, 30); g.lineTo(108, 64); g.lineTo(88, 64); g.lineTo(88, 120); g.fill();
      for (const y of [52, 92]) { g.fillRect(150, y, 120 + (y % 3) * 40, 16); g.fillRect(300 + (y % 2) * 20, y, 90, 16); } });
    const signM = new THREE.MeshBasicMaterial({ map: signT, color: new THREE.Color(0.55, 0.6, 0.7) }); const Sg: THREE.BufferGeometry[] = [];
    for (let z = -700; z < 400; z += P) for (const x of [-7, 6]) { const s0 = new THREE.PlaneGeometry(5.6, 1.75); s0.translate(x, 6.1, z + 20.35); Sg.push(s0); }
    merged(scroller, Sg, signM, true, false); }
  // the far land: low hills, a glow of distant towns, the sky
  for (let i = 0; i < 18; i++) { const w = 80 + 120 * rnd(), x = (rnd() - 0.5) * 900, z = -380 - 120 * rnd(); box(R, [x - w / 2, -1, z], [x + w / 2, 6 + 8 * rnd(), z + 30], lam("#07080b"), false); }
  const cityGlow = pool(R, 900, 80, [0, 12, 470], additive(soft, "#ff8a40", 0.35), true);
  const skyR = skyDome(R, 520);
  const cloudsR = clouds(R, 14, 60, 130, -460, 900, "#3a2a2a", 0.5);
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0c8").multiplyScalar(2.4), fog: false, transparent: true }));
  sunDisc.position.set(30, 0, -480); noink(sunDisc); R.add(sunDisc);
  const sunHalo = pool(R, 520, 220, [30, 14, -470], additive(soft, "#ff9a48", 0.9), true), sunHalo2 = pool(R, 1100, 300, [0, 30, -478], additive(soft, "#ff7a5a", 0.4), true);
  const sunR = sun(R, [CAR.X, 0, 0], 14);
  // passing lamps light the car (three point lights placed at the nearest lamps on his side)
  const lampLs = [0, 1, 2].map(() => { const l = new THREE.PointLight("#ffa64a", 0, 34, 1.4); R.add(l); return l; });
  // traffic
  type Veh = { g: THREE.Group; lane: number; z0: number; v: number; on: boolean; lights: THREE.MeshBasicMaterial[] };
  const traffic: Veh[] = [];
  const vehMesh = (colour: string, oncoming: boolean, big = false) => {
    const g = new THREE.Group(); const body = lam(colour);
    if (big) { box(g, [-1.25, 0.4, -6], [1.25, 3.6, 6], body); box(g, [-1.2, 0.35, -6.05], [1.2, 3.4, -5.95], lam("#2a3040"), false); }
    else { box(g, [-0.88, 0.32, -2.2], [0.88, 0.98, 2.2], body); box(g, [-0.8, 0.98, -1.0], [0.8, 1.48, 1.1], lam("#1a2030")); box(g, [-0.84, 1.46, -1.0], [0.84, 1.52, 1.1], body); }
    const L = big ? 6 : 2.2, hy = big ? 0.8 : 0.65, ty = big ? 1.0 : 0.8, w0 = big ? 1.0 : 0.62;
    const hm = glow("#f2f4ff", 3.4) as THREE.MeshBasicMaterial, tm = glow("#ff2418", 2.8) as THREE.MeshBasicMaterial;
    for (const s of [-1, 1]) { const h0 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), hm); h0.position.set(s * w0, hy, -L - 0.01); h0.rotation.y = Math.PI; g.add(h0);
      const t0 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), tm); t0.position.set(s * w0, ty, L + 0.01); g.add(t0);
      // the streaks: lights smeared along the motion (slow shutter)
      lightBeam(g, [s * w0, hy, -L - 0.1], [s * w0, hy, -L + (oncoming ? -9 : -2.5)], 0.18, 0.05, "#e8eeff", oncoming ? 0.7 : 0.25);
      lightBeam(g, [s * w0, ty, L + 0.1], [s * w0, ty, L + (oncoming ? 2.5 : 7)], 0.16, 0.04, "#ff3020", 0.7); }
    const hp = new THREE.Mesh(new THREE.PlaneGeometry(4, 20), additive(soft, "#dfe8ff", 0.32)); hp.rotation.x = -Math.PI / 2; hp.position.set(0, 0.03, -L - 9); noink(hp); g.add(hp);
    const tp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5), additive(soft, "#ff3020", 0.3)); tp.rotation.x = -Math.PI / 2; tp.position.set(0, 0.03, L + 2.5); noink(tp); g.add(tp);
    if (oncoming) g.rotation.y = Math.PI;
    noCollide(g); return { g, lights: [hm, tm] };
  };
  const COLS = ["#5a6270", "#8a2a2a", "#d8d8dc", "#2a3a5a", "#3a3a3e", "#6a6a50", "#a8a8b0"];
  const VEH: [number, number, number, boolean, boolean][] = [  // lane x, z0 (relative), speed (m/s), oncoming, lorry
    [-2.2, -70, 31, false, false], [-9.4, -150, 21, false, true], [-2.2, -300, 33, false, false], [-9.4, 60, 22, false, false], [-5.8, -230, 26, false, false],
    [-2.2, 90, 30, false, false], [-9.4, -420, 20, false, true],
    [2.2, -120, 27, true, false], [5.8, -330, 24, true, true], [2.2, -520, 29, true, false], [9.4, -60, 22, true, false], [5.8, -40, 26, true, false], [2.2, 20, 28, true, false], [9.4, -250, 23, true, false]];
  VEH.forEach(([x, z0, v, onc, big], i) => { const m = vehMesh(COLS[i % COLS.length], onc, big); m.g.position.x = x; R.add(m.g); traffic.push({ g: m.g, lane: x, z0, v, on: true, lights: m.lights }); });
  // his car
  const myCar = buildCarModel(R, "#3e4658", true); myCar.car.position.set(CAR.X, 0, 0);
  const wsDrops = makeDrops(150, 3), sideDrops = makeDrops(60, 7), mirDrops = makeDrops(50, 9);

  // =========================================== LAYBY ===========================================
  const Y = area("layby");
  box(Y, [-60, -0.05, -6], [60, 0, 40], lam("#ffffff", grassTex("pGrassY", "#141c18")));
  box(Y, [-80, -0.05, 6], [80, 0.01, 11], new THREE.MeshPhongMaterial({ map: asphaltTex(), shininess: 110, specular: new THREE.Color("#4a5060") }));   // the road behind
  box(Y, [-7, -0.04, -6.2], [7, 0.012, 6], new THREE.MeshPhongMaterial({ map: asphaltTex(), shininess: 110, specular: new THREE.Color("#4a5060") }));  // the bay
  for (let x = -6.5; x <= 6.5; x += 1.3) { box(Y, [x - 0.06, 0, LAYBY.EDGE_Z - 0.06], [x + 0.06, 0.75, LAYBY.EDGE_Z + 0.06], lam("#3a3226")); }
  box(Y, [-6.6, 0.6, LAYBY.EDGE_Z - 0.04], [6.6, 0.68, LAYBY.EDGE_Z + 0.04], lam("#4a3e2e"));
  { const hill = new THREE.Mesh(new THREE.PlaneGeometry(400, 130), lam("#06070a")); hill.rotation.x = -Math.PI / 2 - Math.atan2(56, 115); hill.position.set(0, -29, LAYBY.EDGE_Z - 58); Y.add(hill); }   // the hillside falling away to the city
  const cityL = new THREE.PointLight("#ff9a50", 6, 26, 1.1); cityL.position.set(0, 2.5, -11); Y.add(cityL);
  { // the city below: thousands of lights, towers, a river of traffic
    const n = 5200, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 900 * (0.4 + rnd()), z = -120 - 520 * Math.pow(rnd(), 0.7);
      pos.set([x, -55 + 3 * rnd(), z], i * 3); const w = rnd(); const c = w < 0.6 ? [1.0, 0.62, 0.28] : w < 0.85 ? [1.0, 0.85, 0.6] : [0.75, 0.85, 1.0]; col.set(c.map((v) => v * (0.6 + 0.6 * rnd())), i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({ map: soft, size: 6, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, sizeAttenuation: true });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; noink(pts); Y.add(pts);
    for (let i = 0; i < 30; i++) { const x = (rnd() - 0.5) * 260, z = LAYBY.CITY_Z - 160 * rnd(), w = 8 + 12 * rnd(), h = 14 + 34 * rnd();
      box(Y, [x - w / 2, -58, z - w / 2], [x + w / 2, -58 + h, z + w / 2], new THREE.MeshBasicMaterial({ map: facade("pTower" + (i % 5), "#141826", 4, 10, 0.4), color: new THREE.Color(0.9, 0.8, 0.7) }), false); }
    pool(Y, 1400, 260, [0, -30, -500], additive(soft, "#ff7a30", 0.5), true);
  }
  const skyY = skyDome(Y, 700); const cloudsY = clouds(Y, 12, 40, 110, -600, 1000, "#4a3028", 0.55);
  const laybyLamp = new THREE.PointLight("#ffb060", 9, 22, 1.2); laybyLamp.position.set(-6, 6, 5); Y.add(laybyLamp);
  { cyl(Y, 0.08, 0.12, 6.4, lam("#2a2c32"), [-6.8, 3.2, 6.2], 8); box(Y, [-6.8, 6.3, 6.14], [-5.6, 6.38, 6.26], lam("#2a2c32")); const hm = glow("#ffb24a", 3); const hh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.25), hm); hh.position.set(-5.7, 6.25, 6.2); Y.add(hh);
    pool(Y, 12, 12, [-5.7, 0.03, 5], additive(soft, "#ff9a3a", 0.5)); pool(Y, 3, 3, [-5.7, 6.2, 6.2], additive(soft, "#ffb060", 0.45), true); }
  const yCar = buildCarModel(Y, "#3e4658", true);
  const sunY = sun(Y, [0, 0, 0], 10);

  // =========================================== CAFE ===========================================
  const K = area("cafe");
  box(K, [-5, -0.05, -3.5], [5, 0, 4], lam("#ffffff", woodTex("pFloorC", "#5a3a28", 4, 4)));
  const plaster = lam("#8a5a3e");
  box(K, [-5, 0, -3.6], [-1.6, 3.2, -3.5], plaster); box(K, [1.6, 0, -3.6], [5, 3.2, -3.5], plaster); box(K, [-1.6, 0, -3.6], [1.6, 0.8, -3.5], plaster); box(K, [-1.6, 2.6, -3.6], [1.6, 3.2, -3.5], plaster);
  box(K, [-5.1, 0, -3.5], [-5, 3.2, 4], plaster); box(K, [5, 0, -3.5], [5.1, 3.2, 4], plaster); box(K, [-5, 3.2, -3.6], [5, 3.3, 4], lam("#3a2618"), false);
  const cafeWin = live(512, 256);
  { // the street through the window: night, rain, out-of-focus lights (painted once)
    const { g, w, h } = cafeWin; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0c1018"); gr.addColorStop(1, "#1a1418"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let s0 = 3; const r = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; };
    for (let i = 0; i < 46; i++) { const x = r() * w, y = h * (0.35 + 0.5 * r()), rr = 8 + 26 * r(), c = r() < 0.6 ? "255,170,80" : r() < 0.5 ? "255,80,60" : "200,220,255";
      const b = g.createRadialGradient(x, y, 0, x, y, rr); b.addColorStop(0, `rgba(${c},0.55)`); b.addColorStop(0.7, `rgba(${c},0.25)`); b.addColorStop(1, `rgba(${c},0)`); g.fillStyle = b; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
    cafeWin.tex.needsUpdate = true;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: cafeWin.tex, fog: false })); win.position.set(0, 1.7, -3.56); K.add(win);
    box(K, [-1.62, 0.78, -3.6], [1.62, 0.84, -3.4], lam("#3a2618")); box(K, [-0.03, 0.8, -3.58], [0.03, 2.6, -3.52], lam("#3a2618"), false); }
  const cafeGlass = live(256, 256), cafeDrops = makeDrops(70, 21);
  { const m = new THREE.MeshBasicMaterial({ map: cafeGlass.tex, transparent: true, depthWrite: false, fog: false }); const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.8), m); p.position.set(0, 1.7, -3.5); noink(p); p.renderOrder = 4; K.add(p); }
  { const T0 = CAFE.TABLE, wood = lam("#6a4028"), iron = lam("#1a1a1e");
    cyl(K, 0.42, 0.42, 0.04, wood, [T0[0], CAFE.TABLE_H - 0.02, T0[2]], 28); cyl(K, 0.04, 0.05, CAFE.TABLE_H - 0.04, iron, [T0[0], (CAFE.TABLE_H - 0.04) / 2, T0[2]], 8); cyl(K, 0.22, 0.24, 0.03, iron, [T0[0], 0.015, T0[2]], 16);
    for (const x of [-0.14, 0.15]) { cyl(K, 0.04, 0.032, 0.09, lam("#e8e0d0"), [x, CAFE.TABLE_H + 0.045, 0.06], 12); const tea = new THREE.Mesh(new THREE.CircleGeometry(0.035, 12), glow("#6a3a1a", 0.9)); tea.rotation.x = -Math.PI / 2; tea.position.set(x, CAFE.TABLE_H + 0.088, 0.06); K.add(tea); }
    for (const [x, z] of [[-2.8, 1.2], [2.9, 1.6], [-3.2, -1.8], [3.0, -1.6]]) { cyl(K, 0.38, 0.38, 0.04, wood, [x, CAFE.TABLE_H - 0.02, z], 24); cyl(K, 0.04, 0.05, CAFE.TABLE_H - 0.04, iron, [x, (CAFE.TABLE_H - 0.04) / 2, z], 8); }
    box(K, [-4.9, 0, 2.6], [-2.2, 1.05, 3.4], lam("#4a2e1e")); box(K, [-4.95, 1.05, 2.55], [-2.15, 1.1, 3.45], lam("#2a1a12")); }
  const cafeLs: THREE.PointLight[] = [];
  for (const [x, z] of [[0, 0], [-2.8, 1.2], [2.9, 1.6], [-3.2, -1.8], [3.0, -1.6]]) {
    cyl(K, 0.005, 0.005, 1.1, lam("#2a2a2a"), [x, 2.65, z], 4);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.18, 16, 1, true), lam("#2a2018")); shade.position.set(x, 2.05, z); K.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glow("#ffd08a", 3)); bulb.position.set(x, 1.96, z); K.add(bulb);
    pool(K, 1.4, 1.4, [x, 1.95, z], additive(soft, "#ffc070", 0.45), true);
    const l = new THREE.PointLight("#ffb868", x === 0 ? 5 : 3, 6, 1.3); l.position.set(x, 1.85, z); K.add(l); cafeLs.push(l); }
  pool(K, 2.2, 2.2, [0, 0.012, 0], additive(soft, "#ffb860", 0.25));
  const sunK = sun(K, [0, 0, 0], 6);

  // =========================================== DESK ===========================================
  const D = area("desk"), TOP = DESK.TOP;
  box(D, [-3, -0.05, -3], [3, 0, 3], lam("#ffffff", woodTex("pFloorD", "#3a2a22")));
  box(D, [-0.9, TOP - 0.04, -0.5], [0.9, TOP, 0.45], lam("#ffffff", woodTex("pDesk", "#6a4630", 1, 1)));
  for (const [x, z] of [[-0.85, -0.45], [0.85, -0.45], [-0.85, 0.4], [0.85, 0.4]]) box(D, [x - 0.03, 0, z - 0.03], [x + 0.03, TOP - 0.04, z + 0.03], lam("#4a3020"));
  box(D, [-3, 0, -0.75], [3, 3, -0.65], lam("#2a2a34"));
  const deskWin = live(256, 256), deskDrops = makeDrops(80, 31);
  { const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshBasicMaterial({ map: cafeWin.tex, fog: false, color: new THREE.Color(0.7, 0.75, 0.9) })); bg.position.set(0.1, 1.5, -0.64); D.add(bg);
    const gm = new THREE.MeshBasicMaterial({ map: deskWin.tex, transparent: true, depthWrite: false, fog: false }); const gp = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), gm); gp.position.set(0.1, 1.5, -0.63); noink(gp); gp.renderOrder = 4; D.add(gp);
    box(D, [-0.62, 0.92, -0.66], [0.82, 0.96, -0.6], lam("#1a1a22")); }
  // a desk lamp: base, arm, a warm shade
  { const iron = lam("#1a1c22"); cyl(D, 0.08, 0.09, 0.02, iron, [0.62, TOP + 0.01, -0.25], 16); cyl(D, 0.012, 0.012, 0.42, iron, [0.62, TOP + 0.22, -0.25], 6);
    const sh = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.12, 16, 1, true), iron); sh.position.set(0.55, TOP + 0.42, -0.2); sh.rotation.z = 0.6; D.add(sh);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), glow("#ffd090", 3)); b.position.set(0.52, TOP + 0.39, -0.18); D.add(b); }
  const deskL = new THREE.PointLight("#ffb868", 3.2, 3, 1.4); deskL.position.set(0.48, TOP + 0.34, -0.15); D.add(deskL);
  pool(D, 1.4, 1.2, [0.25, TOP + 0.002, 0.0], additive(soft, "#ffb860", 0.35));
  // the phone (screen up): cracked / mended
  const phoneTex = (cracked: boolean) => ctex("pPhone" + cracked, 256, 512, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a3a6a"); gr.addColorStop(1, "#6a3a5a"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "rgba(255,255,255,0.85)"; g.font = "600 64px Inter, Arial"; g.textAlign = "center"; g.fillText("3:47", 128, 150); g.font = "400 18px Inter, Arial"; g.fillText(cracked ? "12 missed" : "", 128, 186);
    if (cracked) { g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2; const cx = 170, cy = 330;
      for (let i = 0; i < 14; i++) { let x = cx, y = cy, a = r() * Math.PI * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 40; y += Math.sin(a) * 40; g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx, cy, 16 + i * 22, r() * 6, r() * 6 + 2); g.stroke(); }
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 380, 256, 132); }
  });
  const phoneG = new THREE.Group(); phoneG.position.set(DESK.PHONE[0], TOP, DESK.PHONE[2]); phoneG.rotation.y = 0.35; D.add(phoneG);
  box(phoneG, [-0.04, 0, -0.08], [0.04, 0.009, 0.08], lam("#15161a"));
  const phoneScreen = new THREE.MeshBasicMaterial({ map: phoneTex(true), color: new THREE.Color(0.9, 0.9, 0.95) });
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.148), phoneScreen); s.rotation.x = -Math.PI / 2; s.position.y = 0.0095; noink(s); phoneG.add(s); }
  pool(D, 0.3, 0.4, [DESK.PHONE[0], TOP + 0.003, DESK.PHONE[2]], additive(soft, "#6a7ac8", 0.25));
  // the wristwatch: a round face (live: its hands move when it is mended), a leather strap
  const watchFace = live(256, 256);
  const watchG = new THREE.Group(); watchG.position.set(DESK.WATCH[0], TOP, DESK.WATCH[2]); watchG.rotation.y = -0.5; D.add(watchG);
  { const strap = lam("#4a2a1a"); box(watchG, [-0.012, 0, -0.11], [0.012, 0.006, 0.11], strap); const strapB = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.006, 0.22), strap); strapB.rotation.y = Math.PI / 2; void strapB;
    cyl(watchG, 0.026, 0.026, 0.012, lam("#c8a860"), [0, 0.012, 0], 24);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.022, 32), new THREE.MeshBasicMaterial({ map: watchFace.tex })); face.rotation.x = -Math.PI / 2; face.position.y = 0.0185; noink(face); watchG.add(face); }
  const paintWatch = (broken: boolean, t: number) => { const { g } = watchFace; g.fillStyle = "#efe8d8"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#2a2420"; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + 98 * Math.sin(a), 128 - 98 * Math.cos(a)); g.lineTo(128 + 116 * Math.sin(a), 128 - 116 * Math.cos(a)); g.stroke(); }
    const sec = broken ? 22 : Math.floor(t) % 60 + 22, min = broken ? 47 : 47 + sec / 60, hr = 3 + min / 60;
    const hand = (a: number, L: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + L * Math.sin(a), 128 - L * Math.cos(a)); g.stroke(); };
    hand((hr / 12) * Math.PI * 2, 56, 8, "#1a1614"); hand((min / 60) * Math.PI * 2, 84, 5, "#1a1614"); hand((sec / 60) * Math.PI * 2, 96, 2, "#c83a2a");
    g.fillStyle = "#1a1614"; g.beginPath(); g.arc(128, 128, 6, 0, Math.PI * 2); g.fill();
    if (broken) { g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 2.5; let s0 = 4; const r = () => { s0 = (s0 * 16807) % 2147483647; return (s0 - 1) / 2147483646; };
      for (let i = 0; i < 9; i++) { let x = 90, y = 80, a = r() * Math.PI * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 0.8; x += Math.cos(a) * 30; y += Math.sin(a) * 30; g.lineTo(x, y); } g.stroke(); } }
    else { const gl = g.createRadialGradient(90, 80, 0, 90, 80, 120); gl.addColorStop(0, "rgba(255,240,200,0.35)"); gl.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gl; g.fillRect(0, 0, 256, 256); }
    watchFace.tex.needsUpdate = true; };
  // the bills: a messy stack with red stamps / squared away
  const billTex = (k: number) => ctex("pBill" + k, 256, 340, (g, r) => { g.fillStyle = "#f2eee4"; g.fillRect(0, 0, 256, 340); g.fillStyle = "#3a3a44";
    for (let y = 40; y < 300; y += 18) g.fillRect(24, y, 120 + 90 * r(), 5); g.fillRect(150, 300, 80, 10);
    if (k < 3) { g.save(); g.translate(128, 170); g.rotate(-0.3 + 0.2 * k); g.strokeStyle = "rgba(200,30,30,0.85)"; g.lineWidth = 6; g.strokeRect(-92, -30, 184, 60); g.fillStyle = "rgba(200,30,30,0.85)"; g.font = "900 34px Inter, Arial"; g.textAlign = "center"; g.fillText(["OVERDUE", "FINAL NOTICE", "UNPAID"][k], 0, 12); g.restore(); } });
  const bills: { m: THREE.Mesh; messy: [number, number, number]; neat: [number, number, number] }[] = [];
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.002, 0.28), [lam("#e8e4da"), lam("#e8e4da"), lam("#ffffff", billTex(i % 4)), lam("#e8e4da"), lam("#e8e4da"), lam("#e8e4da")]);
    D.add(m); m.castShadow = true; bills.push({ m, messy: [(rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.1], neat: [0, (rnd() - 0.5) * 0.04, 0] }); }
  const sunD = sun(D, [0, TOP, 0], 3);

  // =========================================== TREE ===========================================
  const Tr = area("tree");
  box(Tr, [-200, -0.05, -300], [200, 0, 100], lam("#ffffff", grassTex("pGrassT", "#141c1a")));
  box(Tr, [-200, -0.04, 6], [200, 0.012, 13], new THREE.MeshPhongMaterial({ map: asphaltTex(), shininess: 110, specular: new THREE.Color("#4a5060") }));
  for (let x = -200; x < 200; x += 9) box(Tr, [x, 0.012, 9.45], [x + 3, 0.018, 9.55], lam("#c9c4b4"), false);
  { const T: THREE.BufferGeometry[] = [], C: THREE.BufferGeometry[] = []; for (let x = -160; x < 160; x += 5 + 8 * rnd()) treeGeo(x, -60 - 30 * rnd(), 8 + 6 * rnd(), 2 + rnd(), T, C);
    merged(Tr, T, lam("#08090c"), true, false); merged(Tr, C, lam("#0a100e"), true, false); }
  // the lone tree: a trunk and boughs; leaf clusters that thin out (autumn) and come back (spring)
  const bark = lam("#2a2018");
  cyl(Tr, 0.22, 0.38, 4.2, bark, [0, 2.1, 0], 10);
  const bough = (a: V3, b: V3, r0: number) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const m = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.6, r0, A.distanceTo(B), 8), bark);
    m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); m.castShadow = true; Tr.add(m); };
  const tips: V3[] = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3, l = 2.6 + rnd(), b: V3 = [Math.cos(a) * l, 4.0 + 1.6 + rnd() * 1.4, Math.sin(a) * l * 0.8]; bough([0, 3.8, 0], b, 0.16); tips.push(b);
    const c: V3 = [b[0] * 1.35, b[1] + 1.1, b[2] * 1.35]; bough(b, c, 0.08); tips.push(c); }
  const leafM = mat("#3a6a3a"), leaves: { m: THREE.Mesh; k: number }[] = [];
  for (let i = 0; i < 70; i++) { const tp = tips[i % tips.length], s = 0.7 + 0.6 * rnd();
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), leafM); m.scale.set(1, 0.8, 1); m.position.set(tp[0] + (rnd() - 0.5) * 2.4, tp[1] + (rnd() - 0.3) * 1.6, tp[2] + (rnd() - 0.5) * 2.4); m.castShadow = true; Tr.add(m); leaves.push({ m, k: rnd() }); }
  // the lone tree never moves the camera (the sky time-lapse looks up past it)
  leaves.forEach((l) => (l.m.userData.noCollide = true)); Tr.children.forEach((o) => { if ((o as THREE.Mesh).isMesh && o.position.x > -5 && o.position.x < 5 && o.position.z > -5 && o.position.z < 5) o.userData.noCollide = true; });
  const skyT = skyDome(Tr, 520);
  const starPivot = new THREE.Group(); starPivot.rotation.x = -0.9; Tr.add(starPivot); stars(starPivot, 480, 2400, 3.2);
  const cloudsT = clouds(Tr, 16, 50, 140, -420, 900, "#5a6a8a", 0.4);
  const moonT = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color("#f2f0e6").multiplyScalar(1.5), fog: false })); moonT.position.set(-90, 130, -260); moonT.lookAt(0, 0, 0); noink(moonT); Tr.add(moonT);
  pool(Tr, 40, 40, [-90, 130, -262], additive(soft, "#dfe6ff", 0.5), true);
  const treeLamp = new THREE.PointLight("#ffb868", 6, 16, 1.2); treeLamp.position.set(5, 6, 6); Tr.add(treeLamp);
  { cyl(Tr, 0.08, 0.12, 6.6, lam("#22242a"), [6, 3.3, 6.5], 8); const hh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.25), glow("#ffb24a", 3)); hh.position.set(5.3, 6.4, 6.5); Tr.add(hh);
    pool(Tr, 12, 12, [5, 0.03, 6], additive(soft, "#ff9a3a", 0.5)); pool(Tr, 3, 3, [5.3, 6.35, 6.5], additive(soft, "#ffb060", 0.45), true); }
  const sunT = sun(Tr, [0, 3, 0], 10);

  // =========================================== MASJID (sunrise) ===========================================
  const M = area("masjid"), Dz = MASJID.DOOR[2];
  box(M, [-200, -0.05, -300], [200, 0, 100], lam("#ffffff", grassTex("pGrassM", "#3a3a2a")));
  const parkM = new THREE.MeshPhongMaterial({ map: asphaltTex(), shininess: 120, specular: new THREE.Color("#a08870") });
  box(M, [-9, -0.04, Dz + 0.6], [9, 0.012, 30], parkM);
  for (const x of [-6, -3, 3, 6]) box(M, [x - 0.05, 0.012, Dz + 4], [x + 0.05, 0.018, Dz + 9.5], lam("#d8d0bc"), false);
  box(M, [-1.0, 0.012, Dz + 0.6], [1.0, 0.03, Dz + 4], lam("#b8a890"));
  // puddles: mirror-bright patches of the dawn sky
  const puddleM = new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color("#ffb890").multiplyScalar(0.55), transparent: true, depthWrite: false, fog: false });
  for (const [x, z, w, d] of [[1.6, -5.2, 1.8, 1.0], [3.9, -7.0, 1.3, 0.8], [0.6, -8.4, 2.2, 1.2], [-2.5, -6.2, 1.6, 0.9], [2.2, -2.6, 1.4, 0.8], [-1.2, -3.5, 2.0, 1.0]] as [number, number, number, number][]) pool(M, w, d, [x, 0.02, z], puddleM);
  { const W0 = lam("#ffffff", stoneTex("pWallM", "#e6dccb"));
    box(M, [-6, 0, Dz - 9], [-0.9, 5, Dz], W0); box(M, [0.9, 0, Dz - 9], [6, 5, Dz], W0); box(M, [-0.9, 3.0, Dz - 9], [0.9, 5, Dz], W0); box(M, [-0.9, 0, Dz - 9], [0.9, 3.0, Dz - 1.2], W0);
    box(M, [-6.2, 5, Dz - 9.2], [6.2, 5.3, Dz + 0.2], lam("#c8b89c"));
    const arch = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.7), new THREE.MeshLambertMaterial({ map: ctex("pArchTop", 128, 64, (g) => { g.fillStyle = "#e6dccb"; g.fillRect(0, 0, 128, 64); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(0, 64); g.quadraticCurveTo(0, 0, 64, 0); g.quadraticCurveTo(128, 0, 128, 64); g.fill(); }), transparent: true, alphaTest: 0.5 }));
    arch.position.set(0, 2.66, Dz + 0.01); M.add(arch);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.0), glow("#ffc070", 1.25)); inner.position.set(0, 1.5, Dz - 1.15); M.add(inner);
    pool(M, 3, 3.6, [0, 0.03, Dz + 1.2], additive(soft, "#ffb860", 0.35));
    for (const x of [-4, -2.4, 2.4, 4]) { const w0 = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.4), glow("#ffc879", 1.2)); w0.position.set(x, 2.4, Dz + 0.01); M.add(w0); }
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), lam("#e8e0d0")); dome.position.set(0, 5.3, Dz - 4.5); dome.castShadow = true; M.add(dome);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.9, 8), lam("#d8b050")); fin.position.set(0, 8.9, Dz - 4.5); M.add(fin);
    cyl(M, 0.6, 0.75, 13, W0, [5.4, 6.5, Dz - 1.5], 12); cyl(M, 1.0, 1.0, 0.3, lam("#c8b89c"), [5.4, 10.4, Dz - 1.5], 12);
    const mc = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4, 12), lam("#e8e0d0")); mc.position.set(5.4, 14.2, Dz - 1.5); M.add(mc);
    const T: THREE.BufferGeometry[] = [], C: THREE.BufferGeometry[] = []; for (const [x, z] of [[-9, -14], [-11, -8], [10, -15], [12, -9], [-14, -2]]) treeGeo(x, z, 8, 2.2, T, C);
    for (let x = -160; x < 160; x += 6 + 8 * rnd()) treeGeo(x, -80 - 40 * rnd(), 8 + 6 * rnd(), 2 + rnd(), T, C);
    merged(M, T, lam("#2a1a18"), true, false); merged(M, C, lam("#3a2a22"), true, false); }
  // the motorway on its embankment behind the car park, far off
  box(M, [-300, 0, 60], [300, 2.2, 74], lam("#2a2624"), false);
  const skyM = skyDome(M, 600);
  const mSun = new THREE.Mesh(new THREE.CircleGeometry(16, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff2d0").multiplyScalar(2.4), fog: false })); mSun.position.set(...MASJID.SUN); mSun.lookAt(0, 0, 0); noink(mSun); M.add(mSun);
  pool(M, 420, 220, [MASJID.SUN[0], MASJID.SUN[1] + 10, MASJID.SUN[2] + 5], additive(soft, "#ff9a50", 0.9), true).lookAt(0, 30, 0);
  pool(M, 1300, 320, [0, 20, -440], additive(soft, "#ff8a6a", 0.4), true);
  const cloudsM = clouds(M, 12, 50, 150, -470, 900, "#ffb0a0", 0.45);
  const mCar = buildCarModel(M, "#3e4658", true);
  const sunM = sun(M, [0, 0, -6], 16);
  const doorL = new THREE.PointLight("#ffc080", 3, 6, 1.4); doorL.position.set(0, 2.2, Dz + 0.8); M.add(doorL);

  // =========================================== apply ===========================================
  const areas: Record<string, THREE.Object3D> = { road: R, layby: Y, cafe: K, desk: D, tree: Tr, masjid: M };
  const look = (lit: V3, shade: V3, fog: [string, number, number], grade: GradeParams, sat = 1, lift: V3 = [0.015, 0.016, 0.022], charTint?: V3): SetLook =>
    ({ lit, shade, lift, sat, charTint: charTint ?? [lit[0] * 0.95, lit[1] * 0.96, lit[2] * 0.98], cardGain: 0.9, cardPointK: 1.4, pointK: 1.3, grade, fog });
  const light = (s: ReturnType<typeof sun>, from: V3, c: string, k: number) => { s.setFrom(from); s.light.color.set(c); s.light.intensity = k; };
  const carLights = (c: CarParts, t: number, on: number, ind: boolean) => {
    c.head.color.set("#f4f6ff").multiplyScalar(3.2 * on); c.tail.color.set("#ff2a1c").multiplyScalar(2.6 * Math.max(0.35, on));
    const blink = ind && fract(t / 0.7) < 0.5 ? 1 : 0; c.ind.color.set("#ffa21c").multiplyScalar(0.25 + 2.8 * blink); c.indPool.color.set("#ffa020").multiplyScalar(0.45 * blink);
    c.headPool.color.set("#dfe8ff").multiplyScalar(0.4 * on); c.tailPool.color.set("#ff3020").multiplyScalar(0.35 * Math.max(0.35, on)); c.beams.forEach((b) => b.setLevel(0.1 * on));
  };
  const placeCar = (c: CarParts, spec: string | undefined, door = 0) => { const [x, z, hd] = (spec ?? "0,0,0").split(",").map(Number); c.car.position.set(x, 0, z); c.car.rotation.y = hd; c.door.rotation.y = 1.05 * door; };
  const apply = (state: string, t: number): SetLook => {
    const st = parse(state), name = st.name, n = st.n;
    for (const [k, g] of Object.entries(areas)) g.visible = k === name;
    if (name === "road") {
      const s = n("s", 0), dawn = n("dawn", 0), rain = n("rain", 1), glass = n("glass", rain), tr = n("tr", 1), t0 = n("t0", t), dn = sm(dawn);
      scroller.position.z = ((s % P) + P) % P;
      myCar.wheels.forEach((w) => (w.rotation.x = -s / 0.36));
      // lamps: amber, fading out as the sky lightens
      const lampK = 1 - 0.85 * sm((dawn - 0.25) / 0.6);
      lampHead.color.copy(lampHeadBase).multiplyScalar(0.2 + 0.8 * lampK); poolM.color.copy(lampPoolBase).multiplyScalar(lampK); reflM.color.copy(reflBase).multiplyScalar(lampK * (0.4 + 0.6 * rain)); haloM.color.copy(haloBase).multiplyScalar(lampK);
      const sz = scroller.position.z; lampLs.forEach((l, i) => { const zl = Math.round((-sz) / ROADW.LAMP_GAP + i - 1) * ROADW.LAMP_GAP + sz; l.position.set(-ROADW.LAMP_X, ROADW.LAMP_Y, zl); l.intensity = 22 * lampK; });
      // traffic
      traffic.forEach((v, i) => { const onc = v.lane > 0; let z = onc ? v.z0 + v.v * t0 + s : v.z0 - v.v * t0 + s; z = ((z + 560) % 700 + 700) % 700 - 560; v.g.position.z = z;
        v.g.visible = tr >= 0.99 || (onc ? i - 7 : i) < 7 * tr; });
      carLights(myCar, t, 1, n("ind", 0) > 0);
      if (myCar.wheel3D) myCar.wheel3D.visible = n("wheel", 1) > 0;
      // glass: the windscreen (with the wipers), the driver's window, the mirror
      const wipT = n("wipT", -1), wa = wiperAngle(wipT); myCar.wipers.forEach((w, i) => (w.rotation.z = i === 0 ? wa : wa));
      const tint: [number, number, number] = dawn > 0.2 ? [255, Math.round(lerp(225, 200, dn)), Math.round(lerp(240, 150, dn))] : [225, 232, 248];
      const pivots = [0.24, 0.66].map((u) => [(u - 0.5) * 1.66, -0.39] as [number, number]);
      const age = wipT < 0 ? undefined : (u: number, v: number) => { const x = (u - 0.5) * 1.66, y = (v - 0.5) * 0.823; let best = Infinity;
        for (const [px, py] of pivots) { const dx = x - px, dy = y - py, r0 = Math.hypot(dx, dy); if (r0 > WIPE_LEN) continue; const a = Math.atan2(dy, dx); if (a < 0 || a > WIPE_MAX) continue;
          let prev = wiperAngle(wipT) - a; for (let k = 1; k <= 90; k++) { const tau = wipT - k / 60; if (tau < 0) break; const cur = wiperAngle(tau) - a; if (Math.sign(cur) !== Math.sign(prev)) { best = Math.min(best, (k - 0.5) / 60); break; } prev = cur; } }
        return best; };
      if (myCar.ws) paintGlass(myCar.ws, wsDrops, t, glass, 0.06 * glass * (1 - sm(n("clear", 0))), tint, age);
      if (myCar.side) paintGlass(myCar.side, sideDrops, t, glass * 0.7, 0.03 * glass, tint);
      if (myCar.mirror) paintMirror(myCar.mirror, n("mir", 0), t, mirDrops);
      if (myCar.dashGlow) myCar.dashGlow.color.setScalar(0.55 * (1 - 0.6 * dn));
      if (myCar.cabin) myCar.cabin.intensity = n("cab", 0) * lerp(1, 0.4, dn);
      // sky: rainy night (orange-lit low cloud) -> dawn ahead
      skyR.setColours(mixHex("#05060b", "#3a4a7a", dn), mixHex("#1a1418", "#ffb070", dn));
      cloudsR.forEach((c, i) => { c.mat.color.set(mixHex("#2a1e1e", i % 2 ? "#ff9a7a" : "#ffc890", dn)); c.mat.opacity = 0.45 + 0.2 * dn; c.m.position.x = c.x0 + 4 * t; });
      sunDisc.visible = dawn > 0.12; sunDisc.position.y = lerp(0, 42, dn); (sunDisc.material as THREE.MeshBasicMaterial).color.set("#fff0c8").multiplyScalar(1.2 + 1.6 * dn);
      (sunHalo.material as THREE.MeshBasicMaterial).color.set("#ff9a48").multiplyScalar(1.1 * dn); (sunHalo2.material as THREE.MeshBasicMaterial).color.set("#ff7a5a").multiplyScalar(0.5 * dn);
      (cityGlow.material as THREE.MeshBasicMaterial).color.set("#ff8a40").multiplyScalar(0.35 * (1 - dn));
      light(sunR, [0.25, lerp(0.6, 0.12, dn), -1], mixHex("#6a7aa8", "#ffb070", dn), lerp(0.25, 1.2, dn)); sunR.aim([CAR.X, 0, 0]);
      const lit: V3 = [lerp(0.78, 1.15, dn), lerp(0.8, 0.9, dn), lerp(0.95, 0.7, dn)];
      return look(lit, [lerp(0.15, 0.32, dn), lerp(0.16, 0.24, dn), lerp(0.24, 0.28, dn)], [mixHex("#120e10", "#e8a080", dn), 30, lerp(240, 420, dn)], dn > 0.5 ? GRADE_DAWN : GRADE_WET, 1.0, [0.012, 0.012, 0.018], [lerp(0.9, 1.05, dn), lerp(0.8, 0.86, dn), lerp(0.74, 0.7, dn)]);
    }
    if (name === "layby") {
      placeCar(yCar, st.s("car")); carLights(yCar, t, n("lights", 1), n("ind", 0) > 0); yCar.wheels.forEach((w) => (w.rotation.x = -n("roll", 0) / 0.36));
      skyY.setColours("#05060c", "#2a1a1a"); cloudsY.forEach((c) => (c.m.position.x = c.x0 + 3 * t));
      light(sunY, [0.3, 0.5, -1], "#6a7aa8", 0.3);
      return look([0.74, 0.76, 0.9], [0.14, 0.15, 0.22], ["#120e10", 25, 300], GRADE_WET, 1.0, [0.012, 0.012, 0.018], [0.92, 0.8, 0.72]);
    }
    if (name === "cafe") {
      paintGlass(cafeGlass, cafeDrops, t, 0.8, 0.04, [230, 220, 210]);
      cafeLs.forEach((l, i) => (l.intensity = (i === 0 ? 5 : 3) * (0.97 + 0.03 * Math.sin(t * 2.3 + i))));
      light(sunK, [0.3, 1, 0.3], "#ffcf98", 0.25);
      return look([1.02, 0.82, 0.62], [0.2, 0.14, 0.12], ["#1e140e", 8, 30], GRADE_AMBER, 0.98, [0.03, 0.022, 0.018]);
    }
    if (name === "desk") {
      const whole = n("whole", 0) > 0;
      phoneScreen.map = phoneTex(!whole); phoneScreen.needsUpdate = true; paintWatch(!whole, t);
      bills.forEach((b, i) => { const [x, ry, z] = whole ? b.neat : b.messy; b.m.position.set(DESK.BILLS[0] + x, TOP + 0.002 + i * 0.0035, DESK.BILLS[2] + z); b.m.rotation.y = ry; });
      paintGlass(deskWin, deskDrops, t, whole ? 0.4 : 0.9, 0.05, [220, 228, 245]);
      deskL.intensity = whole ? 3.6 : 3.0;
      light(sunD, [-0.5, 0.8, -0.6], "#7a8ac0", 0.35);
      return look([0.98, 0.8, 0.64], [0.16, 0.13, 0.14], ["#140e0c", 3, 14], GRADE_AMBER, 1.0, [0.02, 0.016, 0.016]);
    }
    if (name === "tree") {
      const lapse = n("lapse", 0), lv = n("leaves", 1), au = n("autumn", 0);
      starPivot.rotation.y = lapse * 1.6;
      cloudsT.forEach((c, i) => { c.m.position.x = ((c.x0 + lapse * 1400 * (0.7 + 0.3 * (i % 3)) + 450) % 900 + 900) % 900 - 450; });
      leafM.color.set(mixHex(mixHex("#2e5a34", "#6aa04a", sm((1 - au) * n("fresh", 0))), "#c8722a", au));
      leaves.forEach((l) => { const on = l.k < lv; l.m.visible = on; l.m.scale.setScalar(on ? Math.min(1, (lv - l.k) * 6) : 0.01); });
      skyT.setColours("#070c22", "#34467a"); light(sunT, [-0.6, 0.7, -0.4], "#9aaae8", 1.0);
      return look([0.86, 0.9, 1.1], [0.16, 0.18, 0.3], ["#0c1020", 30, 300], GRADE_WET, 1.0, [0.015, 0.016, 0.026], [0.86, 0.82, 0.86]);
    }
    // masjid at sunrise
    placeCar(mCar, st.s("car"), n("door", 0)); carLights(mCar, t, n("lights", 0.4), false); mCar.wheels.forEach((w) => (w.rotation.x = -n("roll", 0) / 0.36));
    skyM.setColours("#5a6aa8", "#ffb27a"); cloudsM.forEach((c, i) => (c.m.position.x = c.x0 + 2 * t + i));
    light(sunM, [-0.55, 0.22, -0.5], "#ffb880", 1.1);
    return look([1.15, 0.9, 0.74], [0.32, 0.24, 0.3], ["#f0b090", 40, 480], GRADE_DAWN, 1.04, [0.05, 0.035, 0.04]);
  };
  return { id: "peace", root, offset, apply };
};
