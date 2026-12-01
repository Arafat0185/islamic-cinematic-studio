// Close Friends (video 011): seven calm places far apart in one set; the state picks the area (the others are hidden).
// Blue hour, lamplight, a pink-and-orange sunrise, violet snow and a lit train, a warm room, stars. Nothing here depicts
// Jannah or any being: only light and beauty. Foliage, sky, glows and snow are never outlined (NOINK).
//   "road:<lamp0>:<night>"   a quiet suburban road at blue hour: houses with warm windows, gardens and dark trees,
//                            streetlamps along both kerbs (pools of light on the wet road), a parked car under the first
//                            lamp (ROAD.LAMP0; lamp0 0..1 its light, for the flicker out), a masjid and its minaret far
//                            down the road; night 0..1 how deep the blue
//   "field"                  a bench at the edge of a quiet field under the night sky, a warm lamp beside it, a far
//                            tree line, stars
//   "masjid"                 a small masjid at night lit by hanging lanterns (arches, columns, the mihrab, a carpet)
//   "sunrise:<sun>"          a field at sunrise: the masjid's outer wall and its open door, a path, silhouetted trees,
//                            a glowing pink-and-orange sky; sun 0..1 how high and bright
//   "snow:<trainX>:<gold>"   a violet pine forest in fresh snow at dusk, a railway through it, a lit train (its head at
//                            x = trainX), golden light breaking through the trees (gold 0..1)
//   "night:<z>"              a snowy road through the pines under the stars; two lines of footprints up to z
//   "room:<pour>"            a warm room: a rug, a low table with a golden tray, small golden cups and a teapot; pour
//                            0..1 tea poured into the first cup (the pot tilts, a thin stream, the cup fills)
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "../camera/ease";
import type { GradeParams } from "../render/grade";
import { NOINK } from "../render/ink";
import { ctex, rep } from "../draw/paint";
import { StorySet, SetLook, mat, glow, box, cyl, sun, skyDome, lightBeam, facade } from "./common";

export const FRIENDS_AREAS: Record<string, V3> = { road: [0, 0, 0], field: [1000, 0, 0], masjid: [2000, 0, 0], sunrise: [3000, 0, 0], snow: [4000, 0, 0], night: [5000, 0, 0], room: [6000, 0, 0] };
export const ROAD = { LAMP0: [4.4, 0, 0] as V3, CAR: [2.35, 0, 5.4] as V3, LAMP_GAP: 16, MINARET: [6, 0, -250] as V3 };
export const FIELD = { BENCH: [0, 0, 0] as V3, SEAT_Y: 0.42, LAMP: [-1.55, 0, 0.35] as V3 };
export const SUNRISE = { DOOR_Z: 4, SUN: [0, 7, -430] as V3 };
export const SNOW = { RAIL_Z: -12, CAR_L: 20, CARS: 6 };
export const ROOM = { TABLE: [0, 0, 0] as V3, TABLE_H: 0.32, CUP0: [0.18, 0, 0.12] as V3 };

/** blue hour: blue shadows, lamp-warm highlights */
export const GRADE_BLUE: GradeParams = { ky: [0, 0.06, 0.21, 0.5, 0.8, 0.95, 1], sat: [1.0, 1.06, 1.05], tintS: [0.045, -0.012], tintM: [0.012, -0.002], tintH: [-0.03, 0.03], vig: [0.34, 0.34] };
/** sunrise: warm, rosy */
export const GRADE_SUN: GradeParams = { ky: [0, 0.06, 0.22, 0.52, 0.82, 0.955, 1], sat: [1.05, 1.1, 1.06], tintS: [0.02, 0.03], tintM: [-0.012, 0.03], tintH: [-0.035, 0.03], vig: [0.3, 0.34] };
/** violet snow dusk */
export const GRADE_VIOLET: GradeParams = { ky: [0, 0.065, 0.23, 0.52, 0.8, 0.95, 1], sat: [1.02, 1.06, 1.0], tintS: [0.05, 0.02], tintM: [0.02, 0.012], tintH: [-0.02, 0.02], vig: [0.32, 0.34] };
/** the warm room and the lanterns */
export const GRADE_WARM: GradeParams = { ky: [0, 0.07, 0.23, 0.52, 0.8, 0.945, 1], sat: [0.98, 1.04, 1.06], tintS: [0.02, 0.0], tintM: [-0.01, 0.012], tintH: [-0.03, 0.025], vig: [0.32, 0.34] };

const filt = (t: THREE.Texture) => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; return t; };
const asphaltTex = () => filt(rep(ctex("fAsphalt", 512, 512, (g, r) => {
  g.fillStyle = "#3a3f4c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "150,160,180" : "10,12,18"},${0.08 + 0.12 * r()})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(20,24,34,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + 60 * r(), 8 + 20 * r(), r() * 3, 0, Math.PI * 2); g.fill(); } // puddle stains
}), 3, 40));
const paveTex = () => filt(rep(ctex("fPave", 256, 256, (g, r) => {
  g.fillStyle = "#6a6e78"; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.05 * r()})`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
  g.fillStyle = "rgba(20,22,30,0.6)"; for (let k = 0; k <= 4; k++) { g.fillRect(k * 64 - 1, 0, 2, 256); g.fillRect(0, k * 64 - 1, 256, 2); }
}), 2, 60));
const grassTex = (key: string, base: string, n = 2400) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "140,160,150" : "10,16,14"},${0.18 + 0.25 * r()})`; g.lineWidth = 1.2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 5 - 8 * r()); g.stroke(); }
}), 30, 30));
const snowTex = () => filt(rep(ctex("fSnow", 512, 512, (g, r) => {
  g.fillStyle = "#e6e4f2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); void gr; g.fillStyle = `rgba(150,140,200,${0.05 + 0.08 * r()})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + 70 * r(), 6 + 20 * r(), r() * 3, 0, Math.PI * 2); g.fill(); } // soft drifts
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${0.3 * r()})`; g.fillRect(r() * 512, r() * 512, 1.5, 1.5); }
}), 24, 24));
const woodTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(0,0,0,${0.06 + 0.1 * r()})`; g.fillRect(0, j * 64, 512, 64); g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, j * 64, 512, 2); }
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,230,200" : "0,0,0"},0.06)`; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 6); g.stroke(); }
}), 3, 3));
const carpetTex = () => filt(rep(ctex("fCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#7a2228"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 4; j++) { g.fillStyle = "#b08a4a"; g.fillRect(0, j * 128, 512, 8); g.fillStyle = "#541619"; g.fillRect(0, j * 128 + 8, 512, 4);
    for (let i = 0; i < 4; i++) { g.strokeStyle = "rgba(220,180,100,0.5)"; g.lineWidth = 3; g.beginPath(); const x = i * 128 + 64, y = j * 128 + 20; g.moveTo(x - 40, y + 100); g.lineTo(x - 40, y + 40); g.quadraticCurveTo(x - 40, y + 6, x, y); g.quadraticCurveTo(x + 40, y + 6, x + 40, y + 40); g.lineTo(x + 40, y + 100); g.stroke(); } }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${0.06 * r()})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
}), 6, 8));
const rugTex = () => filt(ctex("fRug", 512, 512, (g, r) => {
  g.fillStyle = "#8a2a24"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#d8a850"; g.lineWidth = 14; g.strokeRect(24, 24, 464, 464); g.strokeStyle = "#2a3a5a"; g.lineWidth = 10; g.strokeRect(52, 52, 408, 408);
  g.fillStyle = "#c88a3a"; g.beginPath(); g.moveTo(256, 120); g.lineTo(392, 256); g.lineTo(256, 392); g.lineTo(120, 256); g.closePath(); g.fill();
  g.fillStyle = "#2a3a5a"; g.beginPath(); g.moveTo(256, 170); g.lineTo(342, 256); g.lineTo(256, 342); g.lineTo(170, 256); g.closePath(); g.fill();
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${0.07 * r()})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
}));
const archTex = () => ctex("fArch", 256, 512, (g) => {
  g.fillStyle = "#d4c2a2"; g.fillRect(0, 0, 256, 512);
  g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(30, 512); g.lineTo(30, 250); g.quadraticCurveTo(30, 120, 128, 60); g.quadraticCurveTo(226, 120, 226, 250); g.lineTo(226, 512); g.closePath(); g.fill();
  g.globalCompositeOperation = "source-over"; g.strokeStyle = "#8a6a3a"; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 512); g.lineTo(30, 250); g.quadraticCurveTo(30, 120, 128, 60); g.quadraticCurveTo(226, 120, 226, 250); g.lineTo(226, 512); g.stroke();
});
const stoneTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, j * 64, 512, 3); for (let i = 0; i < 4; i++) g.fillRect(i * 128 + (j % 2) * 64, j * 64, 3, 64); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
}), 6, 2));
/** a soft round glow (additive), for lamp pools, the sun, halos */
const softTex = (key: string) => ctex(key, 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export const buildFriends = (offset: V3): StorySet => {
  const root = new THREE.Group(); root.position.set(...offset);
  const area = (k: string) => { const g = new THREE.Group(); g.position.set(...FRIENDS_AREAS[k]); root.add(g); return g; };
  const lam = (c: string, map?: THREE.Texture) => mat(c, map ? { map } : {});
  let sd = 47; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
  const soft = softTex("fSoft");
  /** a flat additive glow on the ground (a lamp's pool of light) or upright (a halo); returns its material */
  const pool = (parent: THREE.Object3D, w: number, d: number, pos: V3, colour: string, k: number, upright = false, ry = 0) => {
    const m = new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(colour).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); if (!upright) p.rotation.x = -Math.PI / 2; p.rotation.y = ry; p.position.set(...pos); p.renderOrder = 2; noink(p); parent.add(p); return m;
  };
  /** stars: soft points on the upper sky */
  const stars = (parent: THREE.Object3D, r: number, n: number, size: number, k = 1) => {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, el = Math.asin(0.08 + 0.92 * Math.pow(rnd(), 0.8)); pos.set([r * Math.cos(el) * Math.cos(a), r * Math.sin(el), r * Math.cos(el) * Math.sin(a)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color("#e8ecff").multiplyScalar(k), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Points(g, m); p.frustumCulled = false; noink(p); parent.add(p); return m;
  };
  /** a deciduous tree: trunk + a cluster of canopy blobs (one merged mesh each for trunk and canopy) */
  const treeGeo = (x: number, z: number, h: number, w: number, lean = 0): { trunk: THREE.BufferGeometry; crown: THREE.BufferGeometry } => {
    const t = new THREE.CylinderGeometry(0.1 * w, 0.18 * w, h * 0.62, 7); t.translate(x, h * 0.31, z);
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) { const s = new THREE.IcosahedronGeometry(w * (0.75 + 0.5 * rnd()), 1); s.scale(1, 0.85, 1); s.translate(x + lean * h * 0.2 + (rnd() - 0.5) * w * 1.6, h * (0.6 + 0.35 * rnd()), z + (rnd() - 0.5) * w * 1.4); parts.push(s); }
    return { trunk: t, crown: mergeGeometries(parts, false)! };
  };
  const forest = (parent: THREE.Object3D, list: [number, number, number, number][], trunkM: THREE.Material, crownM: THREE.Material, ink = true) => {
    const T: THREE.BufferGeometry[] = [], C: THREE.BufferGeometry[] = [];
    for (const [x, z, h, w] of list) { const g = treeGeo(x, z, h, w, (rnd() - 0.5)); T.push(g.trunk); C.push(g.crown); }
    const a = new THREE.Mesh(mergeGeometries(T, false)!, trunkM), b = new THREE.Mesh(mergeGeometries(C, false)!, crownM);
    a.castShadow = b.castShadow = true; parent.add(a, b); if (!ink) { noink(a); noink(b); } return [a, b];
  };
  /** a snowy pine: trunk, three stacked cones, white snow caps */
  const pineGeos = (x: number, z: number, h: number) => {
    const g: THREE.BufferGeometry[] = [], s: THREE.BufferGeometry[] = [];
    const tr = new THREE.CylinderGeometry(0.08, 0.14, h * 0.3, 6); tr.translate(x, h * 0.15, z); g.push(tr);
    for (let k = 0; k < 3; k++) { const r0 = h * (0.3 - 0.07 * k), hh = h * 0.42, y = h * (0.22 + 0.22 * k);
      const c = new THREE.ConeGeometry(r0, hh, 9); c.translate(x, y + hh / 2, z); g.push(c);
      const cap = new THREE.ConeGeometry(r0 * 0.78, hh * 0.5, 9); cap.translate(x, y + hh * 0.78, z); s.push(cap); }
    return { g, s };
  };
  const pines = (parent: THREE.Object3D, list: [number, number, number][]) => {
    const G: THREE.BufferGeometry[] = [], S: THREE.BufferGeometry[] = [];
    for (const [x, z, h] of list) { const p = pineGeos(x, z, h); G.push(...p.g); S.push(...p.s); }
    const a = new THREE.Mesh(mergeGeometries(G, false)!, lam("#203a3a")), b = new THREE.Mesh(mergeGeometries(S, false)!, lam("#f2f0fa"));
    a.castShadow = b.castShadow = true; parent.add(a, b);
  };
  const lampHeads: { m: THREE.MeshBasicMaterial; base: THREE.Color }[] = [];
  /** a street lamp: pole, arm over the road (dir -1 = towards -x), a glowing head, its pool of light and a soft beam */
  const streetLamp = (parent: THREE.Object3D, x: number, z: number, dir: number, h = 5.2, k = 1) => {
    const pole = lam("#20242c");
    cyl(parent, 0.06, 0.09, h, pole, [x, h / 2, z], 8);
    box(parent, [Math.min(x, x + dir * 1.1), h - 0.05, z - 0.04], [Math.max(x, x + dir * 1.1), h + 0.03, z + 0.04], pole);
    const hx = x + dir * 1.05, hm = glow("#ffd59a", 2.6 * k) as THREE.MeshBasicMaterial;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.24), hm); head.position.set(hx, h - 0.1, z); parent.add(head);
    lampHeads.push({ m: hm, base: hm.color.clone() });
    const pm = pool(parent, 7.5, 7.5, [hx, 0.02, z], "#ffb860", 0.55 * k);
    const streak = pool(parent, 0.9, 7, [hx - dir * 0.2, 0.025, z + 3.2], "#ffc070", 0.22 * k);
    const halo = pool(parent, 2.4, 2.4, [hx, h - 0.15, z], "#ffcf90", 0.35 * k, true);
    const beam = lightBeam(parent, [hx, h - 0.15, z], [hx, 0, z + 0.1], 0.3, 3.4, "#ffd0a0", 0.08 * k);
    return { hm, pm, streak, halo, beam, base: hm.color.clone(), pb: pm.color.clone(), sb: streak.color.clone(), hb: halo.color.clone() };
  };

  // ======================= ROAD (blue hour) =======================
  const R = area("road");
  box(R, [-3.5, -0.05, -270], [3.5, 0, 40], new THREE.MeshPhongMaterial({ map: asphaltTex(), shininess: 80, specular: new THREE.Color("#5a6070") }));
  // the dashed centre line
  for (let z = 36; z > -268; z -= 6) box(R, [-0.07, 0, z - 2.5], [0.07, 0.004, z], lam("#b8b4a4"), false);
  for (const s of [-1, 1]) {
    box(R, s < 0 ? [-5.6, 0, -270] : [3.5, 0, -270], s < 0 ? [-3.5, 0.13, 40] : [5.6, 0.13, 40], lam("#ffffff", paveTex()));
    box(R, s < 0 ? [-80, -0.05, -270] : [5.6, -0.05, -270], s < 0 ? [-5.6, 0.1, 40] : [80, 0.1, 40], lam("#ffffff", grassTex("fGrassR", "#26342e")));
  }
  // houses with warm windows, pitched roofs; hedges; garden trees
  const roofM = lam("#2a2c36"), hedge = lam("#1c2a26");
  const houseM = [0, 1, 2, 3].map((i) => lam("#ffffff", facade(`fHouse${i}`, ["#8a8070", "#9a8c7a", "#7a7a80", "#a89a88"][i], 3, 2, 0.45)));
  for (let z = 30, i = 0; z > -150; z -= 14, i++) for (const s of [-1, 1]) {
    const cx = s * (14 + 2 * rnd()), w = 8 + 2 * rnd(), d = 9, h = 5.4 + rnd();
    box(R, [cx - w / 2, 0, z - d / 2], [cx + w / 2, h, z + d / 2], houseM[(i * 2 + (s > 0 ? 1 : 0)) % 4]);
    // a triangular prism along z, apex up (a 3-sided cylinder turned on its side)
    const rr = w * 0.62, rg = new THREE.CylinderGeometry(rr, rr, d + 0.5, 3); rg.rotateX(-Math.PI / 2); rg.scale(1, 0.55, 1);
    const roof = new THREE.Mesh(rg, roofM); roof.position.set(cx, h + rr * 0.5 * 0.55 - 0.02, z); roof.castShadow = true; R.add(roof);
    box(R, [s * 6.4 - 0.4, 0, z - 6], [s * 6.4 + 0.4, 0.9, z + 6], hedge);
    // a door light
    pool(R, 2.2, 2.2, [cx - s * (w / 2 + 0.05), 2.4, z + 1.5], "#ffcf90", 0.25, true, s * Math.PI / 2);
  }
  const roadTrees: [number, number, number, number][] = [];
  for (let z = 36; z > -160; z -= 9 + 4 * rnd()) for (const s of [-1, 1]) if (rnd() < 0.75) roadTrees.push([s * (7.6 + 2.5 * rnd()), z + 2 * rnd(), 7 + 4 * rnd(), 1.3 + 0.6 * rnd()]);
  forest(R, roadTrees, lam("#1a1a1e"), lam("#1a2a2c"));
  // street lamps (the first one is the group's: LAMP0)
  const lamp0 = streetLamp(R, ROAD.LAMP0[0], ROAD.LAMP0[2], -1, 5.2, 1.15);
  for (let z = -ROAD.LAMP_GAP, i = 0; z > -260; z -= ROAD.LAMP_GAP, i++) { streetLamp(R, 4.4, z, -1); streetLamp(R, -4.4, z + ROAD.LAMP_GAP / 2, 1); }
  streetLamp(R, -4.4, ROAD.LAMP_GAP / 2, 1); streetLamp(R, 4.4, ROAD.LAMP_GAP, -1); streetLamp(R, -4.4, ROAD.LAMP_GAP * 1.5, 1); streetLamp(R, 4.4, ROAD.LAMP_GAP * 2, -1);
  const lamp0L = new THREE.PointLight("#ffbf78", 6, 12, 1.3); lamp0L.position.set(ROAD.LAMP0[0] - 1.05, 4.6, ROAD.LAMP0[2]); R.add(lamp0L);
  for (const z of [-16, -32, -48, -64]) { const l = new THREE.PointLight("#ffbf78", 4, 11, 1.3); l.position.set(3.35, 4.6, z); R.add(l); }
  // the parked car (along z, its nose to -z), a little shine on its roof
  { const C = ROAD.CAR, car = new THREE.Group(); car.position.set(...C); R.add(car); const paint = lam("#3a4a6a"), black = lam("#14161a");
    box(car, [-0.88, 0.28, -2.15], [0.88, 0.86, 2.15], paint); box(car, [-0.8, 0.86, -1.0], [0.8, 1.36, 1.1], paint);
    box(car, [-0.82, 0.9, -0.96], [0.82, 1.3, 1.06], glow("#3a4a62", 1)); // windows (dark glass)
    for (const [x, z] of [[-0.86, -1.4], [0.86, -1.4], [-0.86, 1.4], [0.86, 1.4]]) { const w0 = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 16), black); w0.rotation.z = Math.PI / 2; w0.position.set(x, 0.33, z); car.add(w0); }
    for (const x of [-0.6, 0.6]) { box(car, [x - 0.18, 0.62, 2.14], [x + 0.18, 0.72, 2.18], glow("#ff4a3a", 0.9), false); box(car, [x - 0.18, 0.62, -2.18], [x + 0.18, 0.72, -2.14], glow("#e8eef8", 0.6), false); } }
  // the far masjid: a dome on a cube, the minaret with a lit balcony
  { const M0 = new THREE.Group(); M0.position.set(0, 0, ROAD.MINARET[2]); R.add(M0); const wall = lam("#4a5478");
    box(M0, [-9, 0, -6], [9, 8, 6], wall); const dome = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), wall); dome.position.set(0, 8, 0); M0.add(dome);
    for (const x of [-6, -3, 0, 3, 6]) { const w0 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), glow("#ffc879", 1.6)); w0.position.set(x, 3.2, 6.02); M0.add(w0); }
    const mx = ROAD.MINARET[0]; cyl(M0, 1.1, 1.4, 26, wall, [mx + 6, 13, 2], 12); cyl(M0, 1.8, 1.8, 0.4, wall, [mx + 6, 22, 2], 12);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.0, 16, 1, true), glow("#ffd08a", 2.2)); ring.position.set(mx + 6, 22.8, 2); M0.add(ring);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 4.5, 12), wall); cone.position.set(mx + 6, 28.6, 2); M0.add(cone);
    pool(M0, 14, 14, [mx + 6, 22.8, 2.5], "#ffcf90", 0.4, true); pool(M0, 30, 18, [0, 4, 6.5], "#ffbf80", 0.22, true); }
  const skyR = skyDome(R, 420); const starsR = stars(R, 400, 500, 1.4, 0.8);
  const sunR = sun(R, [0, 0, -10], 30);
  const moonR = pool(R, 26, 26, [-120, 150, -330], "#dfe6ff", 0.5, true);

  // ======================= FIELD (the bench under the night sky) =======================
  const F = area("field");
  box(F, [-120, -0.05, -160], [120, 0, 60], lam("#ffffff", grassTex("fGrassF", "#27382f", 3200)));
  box(F, [-60, 0, 0.75], [60, 0.012, 1.9], lam("#8a8478"), false);   // the gravel path behind the bench
  { const B = FIELD.BENCH, wood = lam("#6a4a32"), iron = lam("#1a1c20");
    for (let i = 0; i < 4; i++) box(F, [B[0] - 0.95, FIELD.SEAT_Y - 0.035, B[2] - 0.22 + i * 0.12], [B[0] + 0.95, FIELD.SEAT_Y, B[2] - 0.13 + i * 0.12], wood);
    for (let i = 0; i < 3; i++) { const s0 = box(F, [B[0] - 0.95, 0.56 + i * 0.12, B[2] + 0.27], [B[0] + 0.95, 0.64 + i * 0.12, B[2] + 0.3], wood); s0.rotation.x = -0.15; }
    for (const x of [-0.85, 0.85]) { box(F, [x - 0.03, 0, B[2] - 0.2], [x + 0.03, FIELD.SEAT_Y - 0.035, B[2] - 0.15], iron); box(F, [x - 0.03, 0, B[2] + 0.22], [x + 0.03, 0.95, B[2] + 0.28], iron); box(F, [x - 0.03, 0.62, B[2] - 0.22], [x + 0.03, 0.66, B[2] + 0.26], iron); } }
  { const L0 = FIELD.LAMP, iron = lam("#1a1c20"); cyl(F, 0.05, 0.07, 3.4, iron, [L0[0], 1.7, L0[2]], 8);
    const lh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.36, 6), glow("#ffd59a", 2.6)); lh.position.set(L0[0], 3.55, L0[2]); F.add(lh);
    const cap0 = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.2, 6), iron); cap0.position.set(L0[0], 3.83, L0[2]); F.add(cap0);
    pool(F, 7, 7, [L0[0] + 0.5, 0.02, L0[2] - 0.3], "#ffb860", 0.7); pool(F, 3, 3, [L0[0], 3.55, L0[2]], "#ffcf90", 0.45, true);
    const fl = new THREE.PointLight("#ffbf78", 7, 9, 1.3); fl.position.set(L0[0], 3.4, L0[2]); F.add(fl); }
  const fieldTrees: [number, number, number, number][] = [];
  for (let x = -110; x < 110; x += 4 + 5 * rnd()) fieldTrees.push([x, -62 - 10 * rnd(), 8 + 6 * rnd(), 2 + rnd()]);
  for (const [x, z] of [[-9, -6], [10, -9], [-16, 4]]) fieldTrees.push([x, z, 9, 2.0]);
  forest(F, fieldTrees, lam("#121418"), lam("#141e22"));
  const skyF = skyDome(F, 300); const starsF = stars(F, 280, 1400, 1.25, 1.1);
  pool(F, 18, 18, [90, 120, -230], "#e8eeff", 0.55, true);           // the moon's glow
  { const moon = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color("#f2f0e6").multiplyScalar(1.6), fog: false })); moon.position.set(90, 120, -230); moon.lookAt(0, 0, 0); noink(moon); F.add(moon); }
  const sunF = sun(F, [0, 0, 0], 12);

  // ======================= MASJID (inside, night) =======================
  const M = area("masjid");
  box(M, [-6, -0.05, -14.5], [6, 0, 2.5], lam("#ffffff", carpetTex()));
  const lime = lam("#ffffff", stoneTex("fLime", "#d0bc9c"));
  box(M, [-6.2, 0, -14.6], [-6, 7, 2.5], lime); box(M, [6, 0, -14.6], [6.2, 7, 2.5], lime); box(M, [-6, 0, -14.7], [6, 7, -14.5], lime);
  box(M, [-6, 0, 2.5], [-1.0, 7, 2.7], lime); box(M, [1.0, 0, 2.5], [6, 7, 2.7], lime); box(M, [-1.0, 2.8, 2.5], [1.0, 7, 2.7], lime);
  box(M, [-6, 7, -14.6], [6, 7.2, 2.7], lam("#3a2a1e"), false);
  { const out = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), glow("#22305a", 1)); out.position.set(0, 1.4, 2.75); out.rotation.y = Math.PI; M.add(out); }
  for (const x of [-5.95, 5.95]) for (const z of [-11, -7, -3]) { const w0 = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.8), glow("#2a3a6a", 1.1)); w0.position.set(x, 3.0, z); w0.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; M.add(w0); }
  const aTex = archTex();
  for (const x of [-3, 3]) for (let z = -12; z <= 0; z += 3) {
    cyl(M, 0.22, 0.25, 4.2, lime, [x, 2.1, z], 12);
    const ar = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), new THREE.MeshLambertMaterial({ map: aTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); ar.position.set(x, 4.0, z - 1.5); ar.rotation.y = Math.PI / 2; M.add(ar);
  }
  { const mih = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshBasicMaterial({ map: ctex("fMihrab", 128, 256, (g) => { g.fillStyle = "#3a2a1a"; g.beginPath(); g.moveTo(10, 256); g.lineTo(10, 110); g.quadraticCurveTo(10, 40, 64, 10); g.quadraticCurveTo(118, 40, 118, 110); g.lineTo(118, 256); g.fill(); g.strokeStyle = "#e0b058"; g.lineWidth = 7; g.stroke(); }), transparent: true }));
    mih.position.set(0, 1.6, -14.48); M.add(mih); pool(M, 4, 5, [0, 1.8, -14.4], "#ffc070", 0.3, true); }
  const lanterns: THREE.PointLight[] = [];
  for (const x of [-3, 0, 3]) for (const z of [-11, -6, -1]) {
    const y = 3.0; cyl(M, 0.006, 0.006, 4, lam("#2a2a2a"), [x, y + 2, z], 4);
    box(M, [x - 0.13, y - 0.2, z - 0.13], [x + 0.13, y + 0.2, z + 0.13], glow("#ffc070", 2.4), false);
    pool(M, 1.6, 1.6, [x, y, z], "#ffc070", 0.4, true);
    if (x === 0 || z === -6) { const l = new THREE.PointLight("#ffb058", 5, 10, 1.4); l.position.set(x, y - 0.3, z); M.add(l); lanterns.push(l); }
  }
  pool(M, 6, 3, [0, 0.02, -6], "#ffb860", 0.25);
  const sunM = sun(M, [0, 0, -6], 9);

  // ======================= SUNRISE =======================
  const S = area("sunrise");
  box(S, [-200, -0.05, -300], [200, 0, 60], lam("#ffffff", grassTex("fGrassS", "#3a2e2a", 2600)));
  box(S, [-0.9, 0, -80], [0.9, 0.01, 4], lam("#7a5e4e"), false);   // the path from the door into the field
  { const W0 = lam("#ffffff", stoneTex("fWallS", "#d8c8b4")), Z = SUNRISE.DOOR_Z;
    box(S, [-9, 0, Z], [-0.8, 4.6, Z + 0.6], W0); box(S, [0.8, 0, Z], [9, 4.6, Z + 0.6], W0); box(S, [-0.8, 2.7, Z], [0.8, 4.6, Z + 0.6], W0);
    box(S, [-9.2, 4.6, Z - 0.1], [9.2, 4.9, Z + 0.7], lam("#b8a890"));
    const arch = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshLambertMaterial({ map: ctex("fArchTop", 128, 64, (g) => { g.fillStyle = "#d8c8b4"; g.fillRect(0, 0, 128, 64); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(0, 64); g.quadraticCurveTo(0, 0, 64, 0); g.quadraticCurveTo(128, 0, 128, 64); g.fill(); }), transparent: true, alphaTest: 0.5 }));
    arch.position.set(0, 2.4, Z - 0.01); arch.rotation.y = Math.PI; S.add(arch);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.7), glow("#4a2a18", 1)); inner.position.set(0, 1.35, Z + 0.55); inner.rotation.y = Math.PI; S.add(inner);
    // a small dome and minaret above the wall (behind)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), W0); dome.position.set(-3, 4.9, Z + 4); S.add(dome);
    box(S, [-6, 0, Z + 0.6], [6, 4.9, Z + 8], W0); cyl(S, 0.6, 0.7, 11, W0, [6.5, 5.5, Z + 3], 10); const c0 = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 10), W0); c0.position.set(6.5, 12.1, Z + 3); S.add(c0); }
  const silM = new THREE.MeshBasicMaterial({ color: "#1e1018" }), silT = new THREE.MeshBasicMaterial({ color: "#170c12" });
  const sunTrees: [number, number, number, number][] = [];
  for (let x = -120; x < 120; x += 3 + 6 * rnd()) if (Math.abs(x) > 9 || rnd() < 0.3) sunTrees.push([x, -16 - 6 * rnd(), 9 + 7 * rnd(), 1.8 + 1.2 * rnd()]);
  for (let i = 0; i < 40; i++) sunTrees.push([(rnd() - 0.5) * 300, -40 - 120 * rnd(), 8 + 8 * rnd(), 2 + 1.5 * rnd()]);
  for (const [x, z, h] of [[-5.2, -5, 13], [7.0, -9, 12], [-6.5, -2, 11], [7.5, -4, 14], [-2.6, -26, 12], [2.8, -34, 13]] as V3[]) sunTrees.push([x, z, h, 2.2]);
  forest(S, sunTrees, silT, silM);
  const skyS = skyDome(S, 600);
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff2d0").multiplyScalar(2.2), fog: false, transparent: true }));
  sunDisc.position.set(...SUNRISE.SUN); noink(sunDisc); S.add(sunDisc);
  const sunHalo = pool(S, 260, 200, [SUNRISE.SUN[0], SUNRISE.SUN[1] + 10, SUNRISE.SUN[2] + 5], "#ff9a50", 0.9, true);
  const sunHalo2 = pool(S, 700, 260, [0, 20, -440], "#ff7a6a", 0.35, true);
  const clouds: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < 12; i++) { const m0 = new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(i % 3 ? "#ff9aa8" : "#ffc090"), transparent: true, opacity: 0.45, depthWrite: false, fog: false });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(160 + 140 * rnd(), 14 + 12 * rnd()), m0); c.position.set((rnd() - 0.5) * 600, 40 + 120 * rnd(), -460 + 30 * rnd()); noink(c); S.add(c); clouds.push(m0); }
  const sunS = sun(S, [0, 0, -6], 20);
  const rays = lightBeam(S, [0, 30, -200], [0, 0, 0], 40, 30, "#ffb070", 0.05);

  // ======================= SNOW (violet forest, the train) =======================
  const N = area("snow"), snowM = lam("#ffffff", snowTex());
  box(N, [-300, -0.05, -300], [300, 0, 120], snowM);
  box(N, [-300, 0, SNOW.RAIL_Z - 2.2], [300, 0.35, SNOW.RAIL_Z + 2.2], snowM);   // the embankment
  { const steel = lam("#3a3c46"), sl: THREE.BufferGeometry[] = [];
    for (const dz of [-0.72, 0.72]) box(N, [-300, 0.35, SNOW.RAIL_Z + dz - 0.04], [300, 0.47, SNOW.RAIL_Z + dz + 0.04], steel);
    for (let x = -300; x < 300; x += 0.7) { const b0 = new THREE.BoxGeometry(0.22, 0.06, 2.4); b0.translate(x, 0.36, SNOW.RAIL_Z); sl.push(b0); }
    N.add(new THREE.Mesh(mergeGeometries(sl, false)!, lam("#4a3e3a")));
    for (let x = -280; x < 300; x += 32) { cyl(N, 0.1, 0.12, 8, lam("#2a2420"), [x, 4, SNOW.RAIL_Z - 4], 6); box(N, [x - 0.8, 7.4, SNOW.RAIL_Z - 4.06], [x + 0.8, 7.5, SNOW.RAIL_Z - 3.94], lam("#2a2420")); }
    const wire = new THREE.Mesh(new THREE.BoxGeometry(600, 0.02, 0.02), lam("#1a1a1e")); wire.position.set(0, 7.2, SNOW.RAIL_Z - 4); N.add(wire); }
  const snowPines: [number, number, number][] = [];
  for (let i = 0; i < 420; i++) { const x = (rnd() - 0.5) * 400, z = 60 - 240 * rnd(); if ((z > SNOW.RAIL_Z - 7 && z < 5) || (z > -4 && z < 28 && Math.abs(x) < 15)) continue; snowPines.push([x, z, 7 + 8 * rnd()]); }
  pines(N, snowPines);
  // the train: carriages with rows of lit windows, a lit front
  const train = new THREE.Group(); N.add(train);
  { const body = lam("#2e3446"), roof = lam("#c8c8d8"), stripe = lam("#8a2a34");
    for (let c = 0; c < SNOW.CARS; c++) { const x0 = -c * (SNOW.CAR_L + 0.6);
      box(train, [x0 - SNOW.CAR_L, 0.9, -1.45], [x0, 4.1, 1.45], body); box(train, [x0 - SNOW.CAR_L, 4.1, -1.35], [x0, 4.35, 1.35], roof);
      box(train, [x0 - SNOW.CAR_L, 1.3, -1.47], [x0, 1.42, 1.47], stripe);
      for (const s of [-1, 1]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(SNOW.CAR_L - 1.6, 0.95), glow("#ffdca0", 1.9)); win.position.set(x0 - SNOW.CAR_L / 2, 2.75, s * 1.47); win.rotation.y = s > 0 ? 0 : Math.PI; train.add(win);
        for (let k = 1; k < 9; k++) box(train, [x0 - SNOW.CAR_L + 0.8 + k * (SNOW.CAR_L - 1.6) / 9 - 0.08, 2.25, s * 1.48 - 0.02], [x0 - SNOW.CAR_L + 0.8 + k * (SNOW.CAR_L - 1.6) / 9 + 0.08, 3.25, s * 1.48 + 0.02], body, false);
        const spill = pool(train, SNOW.CAR_L, 5, [x0 - SNOW.CAR_L / 2, 0.38, s * 3.4], "#ffc880", 0.32); void spill; }
      for (const x of [x0 - 3, x0 - SNOW.CAR_L + 3]) for (const z of [-0.72, 0.72]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14), lam("#141418")); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.85, z); train.add(wh); } }
    const nose = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.2, 2.9), body); nose.position.set(0.6, 2.5, 0); train.add(nose);
    for (const z of [-0.8, 0.8]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), glow("#fff6e0", 3)); hl.position.set(1.22, 1.6, z); hl.rotation.y = Math.PI / 2; train.add(hl); }
    pool(train, 16, 4, [9, 0.4, 0], "#fff0d0", 0.45);
    const tl0 = new THREE.PointLight("#ffd8a0", 9, 16, 1.2); tl0.position.set(-10, 3.2, 3.5); train.add(tl0); }
  train.position.set(0, 0, SNOW.RAIL_Z); train.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = false; });
  const skyN = skyDome(N, 520); const starsN = stars(N, 500, 500, 1.6, 0.6);
  const goldSun = pool(N, 220, 140, [-60, 18, -420], "#ffb850", 0.9, true);
  const goldRays = [[-30, 40, -90], [-10, 46, -70], [12, 42, -100]].map(([x, y, z]) => lightBeam(N, [x, y, z], [x + 16, 0, z + 70], 3, 14, "#ffc060", 0.12));
  const sunN = sun(N, [0, 0, 0], 30);

  // ======================= NIGHT (a snowy road under the stars) =======================
  const Q = area("night");
  box(Q, [-300, -0.05, -400], [300, 0, 80], snowM);
  box(Q, [-2.4, 0, -400], [2.4, 0.006, 80], lam("#ffffff", ctex("fTrack", 64, 512, (g, r) => { g.fillStyle = "#cfcce4"; g.fillRect(0, 0, 64, 512); for (const x of [12, 52]) { g.fillStyle = "rgba(120,110,170,0.45)"; g.fillRect(x - 4, 0, 8, 512); } for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.4 * r()})`; g.fillRect(r() * 64, r() * 512, 1.5, 1.5); } })));
  const nightPines: [number, number, number][] = [];
  for (let i = 0; i < 380; i++) { const x = (rnd() - 0.5) * 300, z = 70 - 400 * rnd(); if (Math.abs(x) < 6) continue; nightPines.push([x, z, 6 + 9 * rnd()]); }
  pines(Q, nightPines);
  const printM = new THREE.MeshBasicMaterial({ color: "#5a5890", transparent: true, opacity: 0.55, depthWrite: false });
  const prints: { m: THREE.Mesh; z: number }[] = [];
  { const pg = new THREE.PlaneGeometry(0.11, 0.26); pg.rotateX(-Math.PI / 2);
    for (const cx of [-0.42, 0.42]) for (let i = 0; i < 320; i++) { const z = 60 - i * 0.36, x = cx + (i % 2 ? 0.1 : -0.1); const m0 = new THREE.Mesh(pg, printM); m0.position.set(x, 0.012, z); noink(m0); Q.add(m0); prints.push({ m: m0, z }); } }
  const skyQ = skyDome(Q, 520); const starsQ = stars(Q, 500, 2600, 1.5, 1.25);
  const band = new THREE.Mesh(new THREE.PlaneGeometry(900, 120), new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color("#b8b0f0").multiplyScalar(0.18), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  band.position.set(0, 260, -380); band.rotation.z = 0.5; noink(band); Q.add(band);   // a faint milky band
  const sunQ = sun(Q, [0, 0, -10], 30);

  // ======================= ROOM (tea, warm) =======================
  const K = area("room");
  box(K, [-5, -0.05, -5], [5, 0, 5], lam("#ffffff", woodTex("fFloor", "#6a4632")));
  { const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), lam("#ffffff", rugTex())); rug.rotation.x = -Math.PI / 2; rug.position.y = 0.006; rug.receiveShadow = true; K.add(rug); }
  const plaster = lam("#b88a5e");
  box(K, [-5, 0, -5.1], [5, 3.4, -5], plaster); box(K, [-5.1, 0, -5], [-5, 3.4, 5], plaster); box(K, [5, 0, -5], [5.1, 3.4, 5], plaster); box(K, [-5, 3.4, -5], [5, 3.5, 5], lam("#5a3a26"), false);
  { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), glow("#3a4a8a", 1.1)); win.position.set(0.8, 1.7, -4.98); K.add(win);
    box(K, [-0.15, 0.95, -5], [1.75, 1.0, -4.9], lam("#4a2e1e")); box(K, [0.77, 1.0, -5], [0.83, 2.4, -4.95], lam("#4a2e1e")); }
  for (const [x, z] of [[-3.6, -4.6], [3.6, -4.6], [-4.6, 0], [4.6, 1.5]]) { const c0 = box(K, [x - 0.5, 0, z - 0.3], [x + 0.5, 0.22, z + 0.3], lam("#7a3a2a")); void c0; } // floor cushions
  const T0 = ROOM.TABLE, TH = ROOM.TABLE_H, brass = lam("#d8a442"), wood = lam("#5a3420");
  cyl(K, 0.56, 0.56, 0.05, wood, [T0[0], TH - 0.025, T0[2]], 32); cyl(K, 0.08, 0.12, TH - 0.05, wood, [T0[0], (TH - 0.05) / 2, T0[2]], 10);
  cyl(K, 0.46, 0.46, 0.02, brass, [T0[0], TH + 0.01, T0[2]], 40);
  const ring0 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.012, 6, 40), brass); ring0.rotation.x = Math.PI / 2; ring0.position.set(T0[0], TH + 0.022, T0[2]); K.add(ring0);
  const cupG = new THREE.CylinderGeometry(0.03, 0.024, 0.075, 14), cupM = lam("#e8b048"), teaM = glow("#a8501a", 0.9);
  const cups: THREE.Mesh[] = [];
  const CUPS: V3[] = [ROOM.CUP0, [0.26, 0, -0.1], [0.02, 0, -0.27], [-0.24, 0, -0.14], [-0.25, 0, 0.13], [-0.02, 0, 0.27]];
  for (const [x, , z] of CUPS) { const c = new THREE.Mesh(cupG, cupM); c.position.set(T0[0] + x, TH + 0.0575, T0[2] + z); K.add(c);
    const sauc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.006, 16), brass); sauc.position.set(T0[0] + x, TH + 0.023, T0[2] + z); K.add(sauc);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.027, 14), teaM); tea.rotation.x = -Math.PI / 2; tea.position.set(T0[0] + x, TH + 0.085, T0[2] + z); K.add(tea); cups.push(tea); }
  // the pouring pot: pivots at its body; spout towards +x
  const pot = new THREE.Group(); K.add(pot);
  { const b0 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), brass); b0.scale.set(1, 0.85, 1); pot.add(b0);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.16, 8), brass); sp.position.set(0.12, 0.02, 0); sp.rotation.z = -1.0; pot.add(sp);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), brass); lid.position.y = 0.08; pot.add(lid);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), brass); kn.position.y = 0.135; pot.add(kn);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 16, Math.PI), lam("#2a1a10")); hd.position.set(-0.1, 0.02, 0); hd.rotation.z = Math.PI / 2; pot.add(hd); }
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.005, 1, 6), glow("#c8702a", 1.3)); noink(stream); K.add(stream);
  const pot2 = new THREE.Group(); K.add(pot2);    // a second pot resting on the tray
  { const b0 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 12), brass); b0.scale.set(1, 0.85, 1); pot2.add(b0); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.02, 0.14, 8), brass); sp.position.set(0.1, 0.03, 0); sp.rotation.z = -1.0; pot2.add(sp); pot2.position.set(T0[0] - 0.05, TH + 0.1, T0[2] - 0.02); }
  const roomLs: THREE.PointLight[] = [];
  for (const [x, z] of [[-1.2, -1.4], [1.4, 0.9]]) { cyl(K, 0.005, 0.005, 1.4, lam("#2a2a2a"), [x, 2.75, z], 4);
    box(K, [x - 0.12, 1.85, z - 0.12], [x + 0.12, 2.15, z + 0.12], glow("#ffc070", 2.4), false); pool(K, 1.6, 1.6, [x, 2.0, z], "#ffc070", 0.45, true);
    const l = new THREE.PointLight("#ffb058", 6, 9, 1.3); l.position.set(x, 1.8, z); K.add(l); roomLs.push(l); }
  const tableL = new THREE.PointLight("#ffc890", 3, 3, 1.4); tableL.position.set(T0[0], TH + 0.9, T0[2]); K.add(tableL);
  pool(K, 2.6, 2.6, [T0[0], 0.012, T0[2]], "#ffb860", 0.25);
  const sunK = sun(K, [0, 0, 0], 6);

  // ======================= apply =======================
  const areas: Record<string, THREE.Object3D> = { road: R, field: F, masjid: M, sunrise: S, snow: N, night: Q, room: K };
  const sm = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
  const look = (lit: V3, shade: V3, fog: [string, number, number], grade: GradeParams, sat = 1, lift: V3 = [0.02, 0.022, 0.03], charTint?: V3): SetLook =>
    ({ lit, shade, lift, sat, charTint: charTint ?? [lit[0] * 0.95, lit[1] * 0.96, lit[2] * 0.98], cardGain: 0.9, cardPointK: 1.4, pointK: 1.3, grade, fog });
  const light = (s: ReturnType<typeof sun>, from: V3, c: string, k: number) => { s.setFrom(from); s.light.color.set(c); s.light.intensity = k; };
  const apply = (state: string, t: number): SetLook => {
    const parts = state.split(":"), name = parts[0], n = (i: number, d = 0) => (parts[i] === undefined || parts[i] === "" ? d : Number(parts[i]));
    for (const [k, g] of Object.entries(areas)) g.visible = k === name;
    if (name === "road") {
      const l0 = n(1, 1), nt = n(2, 0.4);
      lamp0.hm.color.copy(lamp0.base).multiplyScalar(0.08 + 0.92 * l0); lamp0.pm.color.copy(lamp0.pb).multiplyScalar(l0); lamp0.streak.color.copy(lamp0.sb).multiplyScalar(l0);
      lamp0.halo.color.copy(lamp0.hb).multiplyScalar(l0); lamp0.beam.setLevel(0.08 * 1.15 * l0); lamp0L.intensity = 6 * l0;
      skyR.setColours(nt > 0.5 ? "#0a1430" : "#13245a", nt > 0.5 ? "#2a3c74" : "#4a68a8"); starsR.opacity = 0.3 + 0.7 * nt; moonR.opacity = 1;
      light(sunR, [-0.4, 0.5, -1], "#8aa0d8", 0.35);
      return look([0.62 - 0.1 * nt, 0.7 - 0.1 * nt, 0.98 - 0.08 * nt], [0.16, 0.2, 0.36], [nt > 0.5 ? "#1a2650" : "#2a3e78", 30, 260], GRADE_BLUE, 1.0, [0.02, 0.026, 0.05], [0.86, 0.78, 0.74]);
    }
    if (name === "field") {
      skyF.setColours("#070f28", "#22325e"); starsF.opacity = 1; light(sunF, [0.6, 0.6, -0.6], "#7a8ac8", 0.3);
      return look([0.56, 0.62, 0.86], [0.13, 0.16, 0.3], ["#141e3e", 20, 160], GRADE_BLUE, 1.0, [0.02, 0.024, 0.045], [0.9, 0.76, 0.62]);
    }
    if (name === "masjid") {
      lanterns.forEach((l, i) => (l.intensity = 5 * (0.95 + 0.05 * Math.sin(t * 2.1 + i * 1.7))));
      light(sunM, [0.2, 1, 0.4], "#ffcf98", 0.3);
      return look([1.0, 0.82, 0.6], [0.2, 0.14, 0.11], ["#1e140e", 10, 40], GRADE_WARM, 0.95, [0.035, 0.026, 0.02]);
    }
    if (name === "sunrise") {
      const s0 = n(1, 0.5), e = sm(s0);
      sunDisc.position.set(SUNRISE.SUN[0], SUNRISE.SUN[1] + 10 * e, SUNRISE.SUN[2]); (sunDisc.material as THREE.MeshBasicMaterial).color.set("#fff0d0").multiplyScalar(1.6 + 1.2 * e);
      sunHalo.color.set("#ff9a50").multiplyScalar(0.7 + 0.5 * e); sunHalo2.color.set("#ff7a6a").multiplyScalar(0.3 + 0.2 * e); rays.setLevel(0.03 + 0.06 * e);
      clouds.forEach((m0) => (m0.opacity = 0.35 + 0.2 * e));
      skyS.setColours(e > 0.5 ? "#6a5a96" : "#4a3e7a", "#ff9a6a"); light(sunS, [0, 0.25, -1], "#ffb080", 0.9);
      return look([1.12, 0.84, 0.74], [0.3, 0.2, 0.26], ["#e88a78", 30, 420], GRADE_SUN, 1.05, [0.05, 0.03, 0.04]);
    }
    if (name === "snow") {
      train.position.x = n(1, 0); const gd = n(2, 0.5);
      goldSun.color.set("#ffb850").multiplyScalar(0.5 + 0.7 * gd); goldRays.forEach((r0) => r0.setLevel(0.12 * gd)); starsN.opacity = 0.5;
      skyN.setColours("#2a1e5c", "#a07cb8"); light(sunN, [-0.4, 0.3, -1], "#ffc890", 0.45 + 0.4 * gd);
      return look([0.86, 0.8, 1.02], [0.34, 0.28, 0.5], ["#8a6aa8", 25, 300], GRADE_VIOLET, 1.0, [0.04, 0.03, 0.06]);
    }
    if (name === "night") {
      const z = n(1, 60); for (const p of prints) p.m.visible = p.z >= z;
      skyQ.setColours("#080c26", "#2a2a5e"); starsQ.opacity = 1; light(sunQ, [0.3, 0.6, -0.5], "#9aa8e8", 0.45);
      return look([0.66, 0.7, 0.98], [0.2, 0.22, 0.42], ["#1c2050", 30, 330], GRADE_VIOLET, 1.0, [0.025, 0.028, 0.055]);
    }
    // room
    const pr = n(1, 0), e = sm(pr / 0.15) * (1 - sm((pr - 0.85) / 0.15));
    const C0: V3 = [T0[0] + ROOM.CUP0[0], TH, T0[2] + ROOM.CUP0[2]];
    pot.position.set(C0[0] - 0.2, TH + 0.33 + 0.02 * (1 - e), C0[2]); pot.rotation.set(0, 0, -0.75 * e);
    const sx = pot.position.x + 0.19 * Math.cos(-0.75 * e - 0.4), sy = pot.position.y + 0.19 * Math.sin(-0.75 * e - 0.4) - 0.02;
    const top = new THREE.Vector3(sx, sy, C0[2]), bot = new THREE.Vector3(C0[0], TH + 0.085, C0[2]);
    stream.visible = e > 0.3; stream.position.copy(top).add(bot).multiplyScalar(0.5); stream.scale.set(1, Math.max(0.01, top.distanceTo(bot)), 1);
    stream.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize());
    cups[0].position.y = TH + 0.03 + 0.055 * Math.min(1, pr * 1.1); cups[0].visible = pr > 0.12;
    roomLs.forEach((l, i) => (l.intensity = 6 * (0.95 + 0.05 * Math.sin(t * 2.3 + i))));
    light(sunK, [0.3, 1, 0.2], "#ffcf98", 0.3);
    return look([1.05, 0.84, 0.62], [0.24, 0.16, 0.12], ["#2a1a10", 8, 30], GRADE_WARM, 0.98, [0.04, 0.03, 0.022]);
  };
  return { id: "friends", root, offset, apply };
};
