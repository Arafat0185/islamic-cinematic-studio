// The Strangers (video 013): a full POV film. Three places far apart in one set; the state picks the area (the others
// are hidden). States are "<area>|key=value|..." (missing keys take their defaults). The masjid interior and the night
// street are video 011's (sets/friends.ts "masjid" and "road").
//   forest   a dark forest at night: tall trunks, faint moonlight falling between them (beams), mist, purple wildflowers,
//            a winding leaf-covered path (pathX) from a flowered meadow (z > 8) to a small masjid glowing amber through
//            the trees (FOREST.MASJID); one set of footprints on the path; low branches that the wind sways (and that
//            part as he pushes past); at dawn (dawn 0 -> 1) the sky turns gold, the sun rises low ahead (+z) and
//            golden beams fall through the trees, the mist lifting
//              dawn 0..1; wind 0..1; cx, cz where the camera is (the moon's shadow box and the branches follow it)
//   camp     a campfire in a forest clearing (fire=1 burning; 0 = cold: ash, a wisp of smoke, dawn light)
//   home     his family's house at night: the porch and front door (door 0..1 open), the hall, the living room (the TV's
//            cold light flickering), his small room at the end of the hall (a moonlit window, the bed)
// Nothing here is ever depicted beyond people, places and light. Foliage, sky, glows, mist and flowers are never
// outlined (NOINK); things meant to brush past the lens (branches, the door) are noCollide.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "../camera/ease";
import type { GradeParams } from "../render/grade";
import { NOINK } from "../render/ink";
import { ctex, rep } from "../draw/paint";
import { StorySet, SetLook, mat, glow, box, cyl, sun, skyDome, lightBeam } from "./common";

export const STRANGERS_AREAS: Record<string, V3> = { forest: [0, 0, 0], camp: [1000, 0, 0], home: [2000, 0, 0] };
/** the path's centre line (x at z); it runs from the meadow (z = 45) to the masjid (z = -146) */
export const pathX = (z: number) => 1.4 * Math.sin(z / 19) + 0.6 * Math.sin(z / 7.3 + 1);
export const pathYaw = (z: number) => Math.atan2(pathX(z - 0.5) - pathX(z + 0.5), -1);   // heading (radians about y) walking -z
const MZ = -152;
export const FOREST = { MASJID: [pathX(-146), 0, MZ] as V3, DOOR_Z: -147.9, BRANCH_Z: [-41.4, -42.9], PRINTS: [-61.5, -95] as [number, number],
  TOUCH: [pathX(-17.6) + 1.12, 0, -17.6] as V3, TOUCH_R: 0.3, SUN_DIR: [-0.12, 0, 1] as V3 };
export const CAMP = { FIRE: [0, 0, 0] as V3 };
export const HOME = { DOOR_Z: 0, HALL_W: 0.8, HALL_END: -9, LIVING: [-3.6, 0, -4] as V3, TV: [-6.25, 1.05, -4] as V3, BED: [1.25, 0, -11.3] as V3 };

/** moonlit night: cold blue-violet, deep blacks */
export const GRADE_MOON: GradeParams = { ky: [0, 0.05, 0.2, 0.49, 0.78, 0.94, 1], sat: [0.96, 1.02, 1.0], tintS: [0.055, 0.03], tintM: [0.02, 0.012], tintH: [-0.012, 0.02], vig: [0.38, 0.33] };
/** dawn: gold and rose */
export const GRADE_GOLD: GradeParams = { ky: [0, 0.06, 0.22, 0.52, 0.82, 0.955, 1], sat: [1.04, 1.1, 1.05], tintS: [0.03, 0.025], tintM: [-0.014, 0.024], tintH: [-0.04, 0.03], vig: [0.3, 0.34] };
/** warm interiors (amber) */
export const GRADE_HOME: GradeParams = { ky: [0, 0.055, 0.21, 0.5, 0.79, 0.94, 1], sat: [0.97, 1.03, 1.04], tintS: [0.04, 0.012], tintM: [-0.006, 0.01], tintH: [-0.03, 0.026], vig: [0.36, 0.34] };

const filt = (t: THREE.Texture) => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; return t; };
const floorTex = () => filt(rep(ctex("sFloor", 512, 512, (g, r) => {
  g.fillStyle = "#2a2230"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const c = r() < 0.4 ? "92,64,52" : r() < 0.6 ? "70,52,86" : "14,10,18"; g.fillStyle = `rgba(${c},${0.25 + 0.4 * r()})`;
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + 6 * r(), 1.5 + 3 * r(), r() * 3, 0, Math.PI * 2); g.fill(); }
}), 40, 60));
const dirtTex = () => filt(rep(ctex("sDirt", 256, 512, (g, r) => {
  g.fillStyle = "#4a3c3c"; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 1600; i++) { const c = r() < 0.5 ? "120,96,84" : r() < 0.7 ? "96,70,60" : "26,18,22"; g.fillStyle = `rgba(${c},${0.25 + 0.4 * r()})`;
    g.beginPath(); g.ellipse(r() * 256, r() * 512, 2 + 5 * r(), 1 + 2.5 * r(), r() * 3, 0, Math.PI * 2); g.fill(); }
}), 1, 1));
const barkTex = () => filt(rep(ctex("sBark", 128, 512, (g, r) => {
  g.fillStyle = "#3a3440"; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "10,8,14" : "120,110,130"},${0.15 + 0.3 * r()})`; g.lineWidth = 1 + 3 * r(); const x = r() * 128; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6 * (r() - 0.5), 170, x + 6 * (r() - 0.5), 340, x + 4 * (r() - 0.5), 512); g.stroke(); }
}), 2, 3));
const plasterTex = (key: string, base: string) => filt(rep(ctex(key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "0,0,0"},${0.04 * r()})`; g.fillRect(r() * 256, r() * 256, 3, 3); }
}), 3, 2));
const woodTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 6; j++) { g.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * r()})`; g.fillRect(0, j * 86, 512, 86); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, j * 86, 512, 2); }
  for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,230,200" : "0,0,0"},0.06)`; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 8); g.stroke(); }
}), 3, 3));
const stoneTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, j * 64, 512, 3); for (let i = 0; i < 4; i++) g.fillRect(i * 128 + (j % 2) * 64, j * 64, 3, 64); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
}), 4, 2));
const softTex = (key: string) => ctex(key, 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const mistTex = () => ctex("sMist", 256, 128, (g, r) => { for (let i = 0; i < 26; i++) { const x = 30 + r() * 196, y = 40 + r() * 48, rr = 20 + 30 * r(); const gr = g.createRadialGradient(x, y, 0, x, y, rr);
  gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 128); } });
const flameTex = () => ctex("sFlame", 64, 128, (g) => { const gr = g.createRadialGradient(32, 100, 2, 32, 80, 60); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.35, "rgba(255,170,70,0.9)"); gr.addColorStop(0.7, "rgba(220,70,20,0.5)"); gr.addColorStop(1, "rgba(120,20,0,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(62, 60, 60, 120, 32, 126); g.bezierCurveTo(4, 120, 2, 60, 32, 2); g.fill(); });
const archWin = () => ctex("sArchWin", 128, 256, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.moveTo(8, 256); g.lineTo(8, 100); g.quadraticCurveTo(8, 20, 64, 6); g.quadraticCurveTo(120, 20, 120, 100); g.lineTo(120, 256); g.fill();
  g.fillStyle = "rgba(60,30,10,0.55)"; g.fillRect(60, 30, 8, 226); g.fillRect(8, 140, 112, 7); });
const mixHex = (a: string, b: string, k: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), Math.max(0, Math.min(1, k))).getHexString();
const parse = (state: string) => { const [name, ...kv] = state.split("|"); const o: Record<string, string> = {}; for (const s of kv) { const [k, v] = s.split("="); o[k] = v; }
  return { name, n: (k: string, d = 0) => (o[k] === undefined || o[k] === "" ? d : Number(o[k])) }; };
const sm = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const noCollide = (o: THREE.Object3D) => o.traverse((x) => (x.userData.noCollide = true));

export const buildStrangers = (offset: V3): StorySet => {
  const root = new THREE.Group(); root.position.set(...offset);
  const area = (k: string) => { const g = new THREE.Group(); g.position.set(...STRANGERS_AREAS[k]); root.add(g); return g; };
  const lam = (c: string, map?: THREE.Texture) => mat(c, map ? { map } : {});
  let sd = 1301; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
  const soft = softTex("sSoft");
  const pool = (parent: THREE.Object3D, w: number, d: number, pos: V3, colour: string, k: number, upright = false, ry = 0) => {
    const m = new THREE.MeshBasicMaterial({ map: soft, color: new THREE.Color(colour).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); if (!upright) p.rotation.x = -Math.PI / 2; p.rotation.y = ry; p.position.set(...pos); p.renderOrder = 2; noink(p); noCollide(p); parent.add(p);
    return { m, base: m.color.clone(), mesh: p };
  };
  const starsOf = (parent: THREE.Object3D, r: number, n: number, size: number) => {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, el = Math.asin(0.15 + 0.85 * Math.pow(rnd(), 0.8)); pos.set([r * Math.cos(el) * Math.cos(a), r * Math.sin(el), r * Math.cos(el) * Math.sin(a)], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color("#e8ecff"), size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const p = new THREE.Points(g, m); p.frustumCulled = false; noink(p); parent.add(p); return m;
  };
  /** a tall forest tree: a straight trunk and a crown of dark blobs high up (crowns are noCollide, never outlined) */
  const treeParts = (x: number, z: number, h: number, r0: number) => {
    const t = new THREE.CylinderGeometry(r0 * 0.6, r0, h, 7); t.translate(x, h / 2, z);
    const parts: THREE.BufferGeometry[] = [];
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) { const s = new THREE.IcosahedronGeometry(1.6 + 1.8 * rnd(), 0); s.scale(1, 0.8, 1); s.translate(x + (rnd() - 0.5) * 3.2, h * (0.72 + 0.3 * rnd()), z + (rnd() - 0.5) * 3.2); parts.push(s); }
    // two bare side branches on the trunk
    for (let i = 0; i < 2; i++) { const L = 1.2 + 1.6 * rnd(), a = rnd() * Math.PI * 2, y = h * (0.35 + 0.3 * rnd()); const b = new THREE.CylinderGeometry(0.03, r0 * 0.25, L, 5); b.translate(0, L / 2, 0); b.rotateZ(-0.9); b.rotateY(a); b.translate(x, y, z); parts.push(b.toNonIndexed()); }
    return { trunk: t, crown: mergeGeometries(parts, false)! };
  };
  const trees = (parent: THREE.Object3D, list: [number, number, number, number][], trunkM: THREE.Material, crownM: THREE.Material) => {
    const T: THREE.BufferGeometry[] = [], C: THREE.BufferGeometry[] = [];
    for (const [x, z, h, r0] of list) { const g = treeParts(x, z, h, r0); T.push(g.trunk); C.push(g.crown); }
    const a = new THREE.Mesh(mergeGeometries(T, false)!, trunkM), b = new THREE.Mesh(mergeGeometries(C, false)!, crownM);
    a.castShadow = b.castShadow = true; a.receiveShadow = true; noink(b); noCollide(b); parent.add(a, b); return { trunks: a, crowns: b };
  };
  /** low dark bushes and ferns (outlined, noCollide) */
  const bushes = (parent: THREE.Object3D, list: [number, number, number][], m: THREE.Material) => {
    const G: THREE.BufferGeometry[] = [];
    for (const [x, z, s] of list) { const g = new THREE.IcosahedronGeometry(s, 0); g.scale(1.3, 0.55, 1.1); g.rotateY(rnd() * 3); g.translate(x, s * 0.3, z); G.push(g); }
    const b = new THREE.Mesh(mergeGeometries(G, false)!, m); b.castShadow = true; noCollide(b); parent.add(b); return b;
  };
  /** purple wildflowers: unlit soft points (brightness set per state) */
  const flowers = (parent: THREE.Object3D, pts: number[], size: number) => {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const cols = new Float32Array(pts.length); for (let i = 0; i < pts.length / 3; i++) { const c = new THREE.Color(["#9a5ad8", "#b070e8", "#7a4ac0", "#c890f0", "#e0c8ff"][Math.floor(rnd() * (rnd() < 0.9 ? 4 : 5))]); cols.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    const m = new THREE.PointsMaterial({ map: soft, vertexColors: true, color: new THREE.Color("#ffffff"), size, sizeAttenuation: true, transparent: true, depthWrite: false, fog: true, alphaTest: 0.02 });
    const p = new THREE.Points(g, m); p.frustumCulled = false; noink(p); parent.add(p); return m;
  };
  const mistSheets = (parent: THREE.Object3D, list: [number, number, number, number][]) => {
    const tex = mistTex(), out: { m: THREE.Mesh; y0: number; x0: number; ph: number; mat: THREE.MeshBasicMaterial }[] = [];
    for (const [x, y, z, w] of list) {
      const mt = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color("#b8c0e8"), transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.32), mt); m.position.set(x, y, z); m.rotation.y = (rnd() - 0.5) * 0.5; m.renderOrder = 4; noink(m); noCollide(m); parent.add(m);
      out.push({ m, y0: y, x0: x, ph: rnd() * 6.28, mat: mt });
    }
    return out;
  };
  const light = (s: ReturnType<typeof sun>, from: V3, c: string, k: number) => { s.setFrom(from); s.light.color.set(c); s.light.intensity = k; };
  const look = (lit: V3, shade: V3, fog: [string, number, number], grade: GradeParams, sat = 1, lift: V3 = [0.014, 0.014, 0.024], charTint?: V3): SetLook =>
    ({ lit, shade, lift, sat, charTint: charTint ?? [lit[0] * 0.95, lit[1] * 0.96, lit[2] * 0.98], cardGain: 0.9, cardPointK: 1.4, pointK: 1.3, grade, fog });

  // ======================= FOREST =======================
  const Fo = area("forest");
  box(Fo, [-120, -0.05, -260], [120, 0, 120], lam("#ffffff", floorTex()));
  // the path: a ribbon following pathX, a little lighter (packed earth and leaves)
  { const pos: number[] = [], uv: number[] = [], idx: number[] = []; let i = 0;
    for (let z = 46; z >= -149; z -= 0.5, i++) { const x = pathX(z), w = 0.78 + 0.12 * Math.sin(z * 0.7); pos.push(x - w, 0.012, z, x + w, 0.012, z); uv.push(0, -z / 4, 1, -z / 4); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const pm = mat("#ffffff", { map: dirtTex() }); const m = new THREE.Mesh(g, pm); m.receiveShadow = true; Fo.add(m); }
  // trees: off the path, thinning out in the meadow (z > 8), none in front of the masjid
  const fTrees: [number, number, number, number][] = [];
  const nearPath = (x: number, z: number, d: number) => z < 47 && z > -150 && Math.abs(x - pathX(z)) < d;
  for (let k = 0; k < 2600 && fTrees.length < 1150; k++) {
    const x = (rnd() - 0.5) * 110, z = 70 - rnd() * 290;
    if (nearPath(x, z, z < -96 ? 2.6 : 1.9)) continue;
    if (z > 8 && z < 48 && rnd() < 0.82) continue;                                   // the meadow
    if (Math.abs(x - FOREST.MASJID[0]) < 11 && z < -138 && z > -166) continue;        // the masjid's clearing
    if (Math.hypot(x - FOREST.TOUCH[0], z - FOREST.TOUCH[2]) < 1.6) continue;
    if (z > 30 && Math.abs(x - (pathX(21) - 38 * (z - 21) / 309)) < 3.5) continue;        // a gap toward the sunrise
    if (fTrees.some(([a, b]) => Math.hypot(a - x, b - z) < 1.3)) continue;
    fTrees.push([x, z, 13 + 9 * rnd(), 0.17 + 0.2 * rnd()]);
  }
  for (const bz of FOREST.BRANCH_Z) { const side = bz > -42 ? 1 : -1; fTrees.push([pathX(bz) + side * 2.05, bz, 16, 0.26]); }
  fTrees.push([FOREST.TOUCH[0], FOREST.TOUCH[2], 21, FOREST.TOUCH_R]);
  const trunkM = lam("#ffffff", barkTex()), crownM = lam("#1a2428");
  const fT = trees(Fo, fTrees, trunkM, crownM);
  // bushes and ferns between the trees
  const bl: [number, number, number][] = [];
  for (let k = 0; k < 900; k++) { const x = (rnd() - 0.5) * 70, z = 50 - rnd() * 210; if (nearPath(x, z, 1.25)) continue; if (Math.abs(x - FOREST.MASJID[0]) < 6 && z < -142 && z > -160) continue; bl.push([x, z, 0.3 + 0.5 * rnd()]); }
  bushes(Fo, bl, lam("#1e2a2a"));
  // wildflowers: clusters beside the path, a carpet in the meadow
  const fp: number[] = [];
  for (let c = 0; c < 340; c++) {
    const meadow = c < 120, cz = meadow ? 10 + rnd() * 36 : 46 - rnd() * 190, cx = meadow ? pathX(cz) + (rnd() - 0.5) * 30 : pathX(cz) + (rnd() < 0.5 ? -1 : 1) * (1.0 + rnd() * 9);
    const n = meadow ? 60 : 18 + Math.floor(rnd() * 22), rr = meadow ? 2.4 : 0.9;
    for (let i = 0; i < n; i++) { const x = cx + (rnd() - 0.5) * rr * 2, z = cz + (rnd() - 0.5) * rr * 2; if (nearPath(x, z, 0.85)) continue; fp.push(x, 0.06 + 0.22 * rnd(), z); }
  }
  const flowerM = flowers(Fo, fp, 0.11);
  // footprints: one set along the path (his own)
  { const pm = new THREE.MeshBasicMaterial({ map: soft, color: "#000000", transparent: true, opacity: 0.6, depthWrite: false });
    let k = 0; for (let z = FOREST.PRINTS[0]; z > FOREST.PRINTS[1]; z -= 0.36, k++) { const s = k % 2 ? 1 : -1, x = pathX(z) + s * 0.11, yaw = pathYaw(z);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.3), pm); m.rotation.set(-Math.PI / 2, 0, yaw); m.position.set(x, 0.016, z); noink(m); noCollide(m); Fo.add(m); } }
  // the low branches that sway in the wind and part as he pushes past
  const branches = FOREST.BRANCH_Z.map((bz, i) => {
    const side = bz > -42 ? 1 : -1, g = new THREE.Group(); g.position.set(pathX(bz) + side * 2.05, 1.55 + 0.25 * i, bz); Fo.add(g);
    const arm = new THREE.Group(); g.add(arm); arm.rotation.y = side > 0 ? Math.PI : 0;
    const wood = lam("#2a2430"), leaf = lam("#1f3330");
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 2.4, 6), wood); b.rotation.z = -Math.PI / 2 + 0.12; b.position.set(1.2, 0.1, 0); b.castShadow = true; arm.add(b);
    for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + 0.12 * rnd(), 0), leaf); s.scale.set(1.2, 0.6, 1); s.position.set(0.9 + k * 0.22, 0.05 + 0.15 * (rnd() - 0.5), (rnd() - 0.5) * 0.4); s.castShadow = true; arm.add(s); }
    noCollide(g); return { g, arm, side, z: bz, ph: rnd() * 6 };
  });
  // the masjid in its clearing: stone walls, a dome, a slim minaret, arched windows and an open door glowing amber,
  // two lanterns by the door
  const MQ = new THREE.Group(); MQ.position.set(...FOREST.MASJID); Fo.add(MQ);
  { const stone = lam("#ffffff", stoneTex("sStone", "#8a7c6a")), roofM = lam("#8a7a64");
    box(MQ, [-4.5, 0, -4], [4.5, 5.2, 4.1], stone); box(MQ, [-4.7, 5.2, -4.2], [4.7, 5.5, 4.3], roofM);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.0, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), stone); dome.position.set(0, 5.5, 0); dome.castShadow = true; MQ.add(dome);
    cyl(MQ, 0.05, 0.05, 0.9, lam("#c8a050"), [0, 8.9, 0], 6);
    cyl(MQ, 0.55, 0.7, 13, stone, [5.6, 6.5, 2.4], 10); cyl(MQ, 0.95, 0.95, 0.3, roofM, [5.6, 10.6, 2.4], 10);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.7, 12, 1, true), glow("#ffc070", 2.2)); ring.position.set(5.6, 11.1, 2.4); noink(ring); MQ.add(ring);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.2, 10), roofM); cone.position.set(5.6, 14.1, 2.4); cone.castShadow = true; MQ.add(cone);
    const aw = archWin();
    const win = (x: number, y: number, w: number, h: number, k: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: aw, color: new THREE.Color("#ffb860").multiplyScalar(k), transparent: true, alphaTest: 0.4, fog: false })); m.position.set(x, y, 4.12); noink(m); MQ.add(m); return m; };
    win(-2.8, 2.4, 1.1, 2.0, 2.8); win(2.8, 2.4, 1.1, 2.0, 2.8); win(0, 1.45, 1.5, 2.9, 3.6);
    pool(MQ, 9, 7, [0, 0.02, 6.0], "#ffb050", 0.7); pool(MQ, 16, 11, [0, 3.0, 4.4], "#ffb060", 0.42, true); pool(MQ, 6, 6, [5.6, 11.1, 3.2], "#ffc070", 0.5, true);
    for (const x of [-1.6, 1.6]) { cyl(MQ, 0.04, 0.05, 1.7, lam("#201a1a"), [x, 0.85, 5.0], 6); const lb = box(MQ, [x - 0.13, 1.7, 4.87], [x + 0.13, 2.05, 5.13], glow("#ffc070", 2.6), false); noink(lb); (lb.material as THREE.MeshBasicMaterial).fog = false;
      pool(MQ, 1.4, 1.4, [x, 1.88, 5.0], "#ffc070", 0.5, true); }
    const ml = new THREE.PointLight("#ffa850", 9, 16, 1.4); ml.position.set(0, 2.2, 6.0); MQ.add(ml); }
  const ML = MQ.children.find((o) => (o as THREE.PointLight).isPointLight) as THREE.PointLight;
  // the sky, the moon, the dawn sun; moonbeams and golden beams through the trees; mist
  const skyF = skyDome(Fo, 380), starsF = starsOf(Fo, 360, 420, 1.3);
  const moon = pool(Fo, 22, 22, [-80, 190, -300], "#dfe6ff", 0.9, true);
  const sunDisc = pool(Fo, 34, 34, [-38, 20, 330], "#fff0c8", 2.4, true), sunHalo = pool(Fo, 150, 110, [-38, 20, 332], "#ff9a48", 0.9, true);
  const moonBeams: ReturnType<typeof lightBeam>[] = [], goldBeams: ReturnType<typeof lightBeam>[] = [];
  for (let z = 30; z > -140; z -= 7 + 5 * rnd()) { const x = pathX(z) + (rnd() - 0.5) * 5; moonBeams.push(lightBeam(Fo, [x - 5, 26, z - 12], [x, 0, z], 0.8, 2.6 + rnd() * 1.6, "#a8b8ff", 0.2)); }
  for (let z = 44; z > -146; z -= 6 + 5 * rnd()) { const x = pathX(z) + (rnd() - 0.5) * 6; goldBeams.push(lightBeam(Fo, [x - 3, 16, z + 26], [x, 0, z], 0.7, 2.8 + rnd() * 2, "#ffc070", 0.2)); }
  const mistL: [number, number, number, number][] = [];
  for (let z = 46; z > -150; z -= 2.2 + 2 * rnd()) mistL.push([pathX(z) + (rnd() - 0.5) * 12, 0.5 + 1.6 * rnd(), z, 9 + 8 * rnd()]);
  const mist = mistSheets(Fo, mistL);
  const sunF = sun(Fo, [0, 0, 0], 22);

  // ======================= CAMP =======================
  const Ca = area("camp");
  box(Ca, [-100, -0.05, -100], [100, 0, 100], lam("#ffffff", floorTex()));
  { const cl = new THREE.Mesh(new THREE.CircleGeometry(7, 40), lam("#ffffff", dirtTex())); cl.rotation.x = -Math.PI / 2; cl.position.y = 0.01; cl.receiveShadow = true; Ca.add(cl); }
  const cTrees: [number, number, number, number][] = [];
  for (let k = 0; k < 1200 && cTrees.length < 340; k++) { const a = rnd() * Math.PI * 2, rr = 8.5 + Math.pow(rnd(), 0.7) * 50, x = rr * Math.cos(a), z = rr * Math.sin(a);
    if (z > 0 && Math.abs(x) < 2.2) continue;                                             // the way in (+z)
    if (cTrees.some(([p, q]) => Math.hypot(p - x, q - z) < 1.4)) continue; cTrees.push([x, z, 13 + 8 * rnd(), 0.18 + 0.18 * rnd()]); }
  trees(Ca, cTrees, trunkM, crownM);
  { const cb: [number, number, number][] = []; for (let k = 0; k < 220; k++) { const a = rnd() * Math.PI * 2, rr = 7.2 + rnd() * 30; const x = rr * Math.cos(a), z = rr * Math.sin(a); if (z > 0 && Math.abs(x) < 1.6) continue; cb.push([x, z, 0.3 + 0.5 * rnd()]); } bushes(Ca, cb, lam("#1e2a2a")); }
  const cpf: number[] = []; for (let k = 0; k < 1600; k++) { const a = rnd() * Math.PI * 2, rr = 5.5 + rnd() * 14; cpf.push(rr * Math.cos(a), 0.06 + 0.2 * rnd(), rr * Math.sin(a)); }
  const campFlowerM = flowers(Ca, cpf, 0.085);
  // the fire: a ring of stones, crossed logs, flames (crossed glowing planes), a warm light; logs to sit on
  const stoneM = lam("#5a5258"), logM = lam("#4a3426"), charM = lam("#1a1414");
  for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2, s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 + 0.04 * rnd(), 0), stoneM); s.position.set(0.5 * Math.cos(a), 0.06, 0.5 * Math.sin(a)); s.castShadow = true; Ca.add(s); }
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 6), i % 2 ? logM : charM); l.rotation.z = Math.PI / 2 - 0.35; l.rotation.y = (i / 4) * Math.PI; l.position.y = 0.16; l.castShadow = true; Ca.add(l); }
  for (const [a, L] of [[Math.PI, 1.7], [0, 1.6], [Math.PI / 2, 1.5]] as [number, number][]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, L, 9), logM); l.rotation.z = Math.PI / 2; l.rotation.y = -a + Math.PI / 2; l.position.set(1.9 * Math.cos(a), 0.17, -1.9 * Math.sin(a)); l.castShadow = true; Ca.add(l); }
  const flameG = new THREE.Group(); Ca.add(flameG); const fTex = flameTex(), flames: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5 - 0.06 * i, 0.95 - 0.08 * i), new THREE.MeshBasicMaterial({ map: fTex, color: new THREE.Color("#ffffff").multiplyScalar(1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.position.set((rnd() - 0.5) * 0.18, 0.5, (rnd() - 0.5) * 0.18); m.rotation.y = (i / 5) * Math.PI; noink(m); flameG.add(m); flames.push(m); }
  noCollide(flameG);
  const fireL = new THREE.PointLight("#ff8a3a", 16, 14, 1.3); fireL.position.set(0, 0.8, 0); fireL.castShadow = false; Ca.add(fireL);
  const firePool = pool(Ca, 7, 7, [0, 0.02, 0], "#ff8a3a", 0.6), fireHalo = pool(Ca, 3.4, 3.4, [0, 0.8, 0], "#ff9a50", 0.5, true);
  const embers = box(Ca, [-0.3, 0.02, -0.3], [0.3, 0.06, 0.3], glow("#ff5a20", 1.4), false); noink(embers); noCollide(embers);
  const smoke: THREE.Mesh[] = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: soft, color: "#c8c0c8", transparent: true, opacity: 0.0, depthWrite: false, fog: false })); noink(m); noCollide(m); Ca.add(m); smoke.push(m); }
  const skyC = skyDome(Ca, 380), starsC = starsOf(Ca, 360, 380, 1.3); const sunC = sun(Ca, [0, 0, 0], 14);
  const sunDiscC = pool(Ca, 26, 26, [-38, 24, 330], "#fff0c8", 2.0, true), sunHaloC = pool(Ca, 150, 110, [-38, 24, 332], "#ff9a48", 0.8, true);
  const campBeams: ReturnType<typeof lightBeam>[] = []; for (let i = 0; i < 9; i++) { const x = (rnd() - 0.5) * 14, z = (rnd() - 0.5) * 12; campBeams.push(lightBeam(Ca, [x - 3, 16, z + 24], [x, 0, z], 0.7, 2.6, "#ffc070", 0.2)); }
  const campMist = mistSheets(Ca, Array.from({ length: 14 }, () => [(rnd() - 0.5) * 22, 0.6 + 1.2 * rnd(), (rnd() - 0.5) * 22, 8 + 6 * rnd()] as [number, number, number, number]));

  // ======================= HOME =======================
  const Ho = area("home");
  const wallM = lam("#ffffff", plasterTex("sWall", "#b8a690")), roomWall = lam("#ffffff", plasterTex("sWall2", "#8a8a9a")), floorM = lam("#ffffff", woodTex("sWood", "#6a4a34")), ceilM = lam("#5a4a40"), extM = lam("#ffffff", plasterTex("sExt", "#7a7470"));
  box(Ho, [-7, -0.05, -14], [7, 0, 0], floorM);
  box(Ho, [-12, -0.06, 0], [12, -0.01, 12], lam("#ffffff", floorTex()));
  box(Ho, [-7, 2.7, -14], [7, 2.85, 0], ceilM, false);
  // the front wall with the door opening (x -0.55..0.55, 2.15 high); the porch light
  box(Ho, [-7, 0, -0.15], [-0.55, 3.4, 0.05], extM); box(Ho, [0.55, 0, -0.15], [7, 3.4, 0.05], extM); box(Ho, [-0.55, 2.15, -0.15], [0.55, 3.4, 0.05], extM);
  box(Ho, [-7, 3.4, -0.4], [7, 3.6, 0.6], lam("#2a2428"));
  const porch = box(Ho, [-0.12, 2.4, 0.05], [0.12, 2.6, 0.15], glow("#ffc070", 2.4), false); noink(porch);
  pool(Ho, 3.5, 3.5, [0, 0.01, 1.2], "#ffb050", 0.45); pool(Ho, 2.4, 2.4, [0, 2.5, 0.2], "#ffc070", 0.4, true);
  const porchL = new THREE.PointLight("#ffb060", 4, 6, 1.4); porchL.position.set(0, 2.4, 0.8); Ho.add(porchL);
  const doorG = new THREE.Group(); doorG.position.set(-0.55, 0, -0.05); Ho.add(doorG);
  { const d = box(doorG, [0, 0, -0.04], [1.1, 2.15, 0.04], lam("#5a3a28")); d.castShadow = true; box(doorG, [0.92, 0.95, 0.04], [0.98, 1.05, 0.1], lam("#c8a050"), false); noCollide(doorG); }
  // the hall (x -0.8..0.8) to his door (z -9); the opening to the living room on the left (z -2..-6)
  box(Ho, [0.8, 0, -9], [0.95, 2.7, 0], wallM); box(Ho, [-0.95, 0, -2], [-0.8, 2.7, 0], wallM); box(Ho, [-0.95, 0, -9], [-0.8, 2.7, -6], wallM);
  box(Ho, [-0.95, 2.25, -6], [-0.8, 2.7, -2], wallM);
  box(Ho, [-0.8, 0, -9.15], [-0.45, 2.7, -9], wallM); box(Ho, [0.45, 0, -9.15], [0.8, 2.7, -9], wallM); box(Ho, [-0.45, 2.1, -9.15], [0.45, 2.7, -9], wallM);
  { const pic = box(Ho, [0.78, 1.3, -4.2], [0.8, 1.9, -3.4], lam("#3a3040"), false); pic.castShadow = false; }
  const hallLamp = box(Ho, [-0.15, 2.62, -3.15], [0.15, 2.7, -2.85], glow("#ffd090", 1.6), false); noink(hallLamp);
  const hallL = new THREE.PointLight("#ffbf78", 3.2, 7, 1.5); hallL.position.set(0, 2.4, -3); Ho.add(hallL);
  // the living room: sofa facing the TV on the far wall, a lamp in the corner
  box(Ho, [-7, 0, -6.6], [-0.95, 2.7, -6.45], wallM); box(Ho, [-7, 0, -1.55], [-0.95, 2.7, -1.4], wallM); box(Ho, [-7.1, 0, -6.6], [-6.9, 2.7, -1.4], wallM);
  const L0 = HOME.LIVING, sofaM = lam("#4a3a48");
  box(Ho, [L0[0] - 0.45, 0, L0[2] - 1.3], [L0[0] + 0.45, 0.45, L0[2] + 1.3], sofaM); box(Ho, [L0[0] + 0.3, 0.45, L0[2] - 1.3], [L0[0] + 0.5, 0.95, L0[2] + 1.3], sofaM);
  box(Ho, [L0[0] - 0.45, 0.45, L0[2] - 1.4], [L0[0] + 0.5, 0.7, L0[2] - 1.2], sofaM); box(Ho, [L0[0] - 0.45, 0.45, L0[2] + 1.2], [L0[0] + 0.5, 0.7, L0[2] + 1.4], sofaM);
  box(Ho, [-6.85, 0, L0[2] - 0.9], [-6.45, 0.6, L0[2] + 0.9], lam("#2a2226"));
  box(Ho, [-6.42, 0.62, HOME.TV[2] - 0.85], [-6.36, 1.5, HOME.TV[2] + 0.85], lam("#0a0a0e"));
  const tvM = new THREE.MeshBasicMaterial({ color: "#8ab0ff" }); const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.82), tvM); tv.position.set(-6.355, 1.06, HOME.TV[2]); tv.rotation.y = Math.PI / 2; noink(tv); Ho.add(tv);
  const tvL = new THREE.PointLight("#7aa0ff", 8, 9, 1.3); tvL.position.set(-5.6, 1.1, HOME.TV[2]); Ho.add(tvL);
  const tvPool = pool(Ho, 6, 4, [-5.0, 0.02, HOME.TV[2]], "#6a90ff", 0.25);
  { cyl(Ho, 0.02, 0.02, 1.5, lam("#2a2226"), [-6.4, 0.75, -6.0], 6); const sh = box(Ho, [-6.6, 1.5, -6.2], [-6.2, 1.8, -5.8], glow("#ffc890", 1.2), false); noink(sh); const ll = new THREE.PointLight("#ffb070", 2.2, 5, 1.5); ll.position.set(-6.3, 1.6, -5.6); Ho.add(ll); }
  // his room: a bed, a window with moonlight, a small shelf with a lamp (off)
  box(Ho, [-2.2, 0, -13.2], [-2.05, 2.7, -9.15], roomWall); box(Ho, [2.05, 0, -13.2], [2.2, 2.7, -9.15], roomWall); box(Ho, [-2.2, 0, -13.35], [2.2, 2.7, -13.2], roomWall);
  box(Ho, [-2.05, 0, -9.15], [-0.8, 2.7, -9.0], roomWall); box(Ho, [0.8, 0, -9.15], [2.05, 2.7, -9.0], roomWall);
  const B0 = HOME.BED; box(Ho, [B0[0] - 0.5, 0, B0[2] - 1.0], [B0[0] + 0.5, 0.45, B0[2] + 1.0], lam("#5a5468")); box(Ho, [B0[0] - 0.48, 0.45, B0[2] - 0.98], [B0[0] + 0.48, 0.55, B0[2] + 0.98], lam("#8a8aa8"));
  const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#5a70c8").multiplyScalar(1.3) }); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), winM); win.position.set(-0.6, 1.55, -13.19); noink(win); Ho.add(win);
  box(Ho, [-0.6 - 0.04, 0.95, -13.2], [-0.6 + 0.04, 2.15, -13.15], lam("#2a2430"), false); box(Ho, [-1.12, 1.52, -13.2], [-0.08, 1.58, -13.15], lam("#2a2430"), false);
  pool(Ho, 2.6, 2.0, [-0.6, 0.02, -12.2], "#8aa0ff", 0.25);
  const moonRoom = new THREE.PointLight("#8aa0ff", 2.6, 6, 1.5); moonRoom.position.set(-0.6, 1.6, -12.4); Ho.add(moonRoom);
  const homeSun = sun(Ho, [0, 0, -4], 9);
  noCollide(Ho.children.find((o) => o === tv)!);

  // ======================= apply =======================
  const areas: Record<string, THREE.Object3D> = { forest: Fo, camp: Ca, home: Ho };
  const apply = (state: string, t: number): SetLook => {
    const st = parse(state), name = st.name, n = st.n;
    for (const [k, g] of Object.entries(areas)) g.visible = k === name;
    if (name === "forest" || name === "camp") {
      const dawn = n("dawn", 0), dn = sm(dawn), wind = n("wind", 0.3), cx = n("cx", 0), cz = n("cz", 0), forest = name === "forest";
      const sky = forest ? skyF : skyC, stars = forest ? starsF : starsC, sd0 = forest ? sunDisc : sunDiscC, sh0 = forest ? sunHalo : sunHaloC, sn = forest ? sunF : sunC;
      sky.setColours(mixHex("#05060f", "#6a6aa8", dn), mixHex("#1a1838", "#ffb27a", dn)); stars.opacity = 1 - dn;
      if (forest) moon.m.color.copy(moon.base).multiplyScalar(1 - dn);
      // the sun rises low ahead (+z), from just under the trees to ~18 degrees
      const el = lerp(-2, 9, dn) * Math.PI / 180, sx = -38, sz = 330, sy = Math.tan(el) * Math.hypot(sx, sz) + 4;
      sd0.mesh.position.set(sx, sy, sz); sh0.mesh.position.set(sx, sy, sz + 2);
      sd0.m.color.copy(sd0.base).multiplyScalar(sm((dawn - 0.25) / 0.3) * (0.7 + 0.5 * dn)); sh0.m.color.copy(sh0.base).multiplyScalar(sm((dawn - 0.1) / 0.4));
      const flowK = lerp(0.62, 1.0, dn);
      (forest ? flowerM : campFlowerM).color.setRGB(flowK * lerp(0.75, 1.1, dn), flowK * lerp(0.8, 0.9, dn), flowK * lerp(1.15, 0.95, dn));
      const mistC = mixHex("#5a6098", "#ffd8b0", dn), mlist = forest ? mist : campMist;
      mlist.forEach((s) => { const x = s.x0 + 1.2 * Math.sin(0.06 * t + s.ph) + 0.5 * t * 0.05, d = Math.hypot(x - cx, s.m.position.z - cz);
        s.mat.color.set(mistC); s.mat.opacity = lerp(0.16, 0.12, dn) * sm((d - 5) / 6); s.m.visible = s.mat.opacity > 0.005; s.m.position.set(x, s.y0 + 1.4 * dn + 0.1 * Math.sin(0.2 * t + s.ph), s.m.position.z); });
      if (forest) {
        moonBeams.forEach((b, i) => b.setLevel(0.42 * (1 - dn) * (0.8 + 0.2 * Math.sin(t * 0.4 + i)))); goldBeams.forEach((b, i) => b.setLevel(0.24 * sm((dawn - 0.3) / 0.4) * (0.75 + 0.25 * Math.sin(t * 0.3 + i))));
        ML.intensity = 9 * (1 - 0.6 * dn);
        branches.forEach((b) => { const d = Math.abs(cz - b.z), part = sm((1.7 - d) / 1.1) * (cz > b.z - 0.4 ? 1 : 0.6);
          b.arm.rotation.z = 0.06 * wind * Math.sin(t * 2.3 + b.ph) + 0.03 * wind * Math.sin(t * 5.1 + b.ph * 2);
          b.arm.rotation.y = (b.side > 0 ? Math.PI : 0) + b.side * 0.05 * wind * Math.sin(t * 1.7 + b.ph) - b.side * part * 1.25; });
      } else {
        const fire = n("fire", 1), fl = 0.85 + 0.1 * Math.sin(t * 13.1) + 0.07 * Math.sin(t * 23.7 + 1) + 0.05 * Math.sin(t * 7.3);
        flameG.visible = fire > 0.01; flames.forEach((m, i) => { m.scale.set(1 + 0.08 * Math.sin(t * 11 + i), fl * (1 + 0.15 * Math.sin(t * 9 + i * 2)), 1); m.position.y = 0.48 * m.scale.y; });
        fireL.intensity = 16 * fire * fl; firePool.m.color.copy(firePool.base).multiplyScalar(fire * fl); fireHalo.m.color.copy(fireHalo.base).multiplyScalar(fire * fl);
        (embers.material as THREE.MeshBasicMaterial).color.set("#ff5a20").multiplyScalar(fire > 0.5 ? 1.4 : 0.35 + 0.1 * Math.sin(t * 2));
        smoke.forEach((m, i) => { const u = ((t * 0.18 + i / smoke.length) % 1); m.position.set(0.15 * Math.sin(u * 5 + i), 0.3 + u * 3.2, 0.1 * Math.cos(u * 4 + i)); m.scale.setScalar(0.5 + 1.6 * u);
          (m.material as THREE.MeshBasicMaterial).opacity = (1 - fire) * 0.22 * Math.sin(Math.PI * u); m.lookAt(m.position.x, m.position.y, 100); });
        campBeams.forEach((b, i) => b.setLevel(0.22 * sm((dawn - 0.3) / 0.4) * (0.75 + 0.25 * Math.sin(t * 0.3 + i))));
      }
      // moonlight from behind-left high (-z) at night; the low sun from ahead (+z) at dawn
      const from: V3 = [lerp(-0.35, -0.1, dn), lerp(0.75, 0.3, dn), lerp(-0.6, 1, dn)];
      light(sn, from, mixHex("#8a9ae8", "#ffb070", dn), lerp(0.55, 1.35, dn)); sn.aim([cx, 0, cz]);
      const lit: V3 = [lerp(0.68, 1.12, dn), lerp(0.72, 0.9, dn), lerp(1.08, 0.72, dn)];
      return look(lit, [lerp(0.11, 0.3, dn), lerp(0.11, 0.22, dn), lerp(0.22, 0.26, dn)], [mixHex("#0a0b1c", "#e8a888", dn), lerp(9, 16, dn), lerp(95, 170, dn)],
        dn > 0.5 ? GRADE_GOLD : GRADE_MOON, 1.0, [lerp(0.012, 0.03, dn), lerp(0.012, 0.022, dn), lerp(0.026, 0.02, dn)], [lerp(0.8, 1.05, dn), lerp(0.76, 0.86, dn), lerp(0.9, 0.72, dn)]);
    }
    // home
    const door = n("door", 0), tvF = 0.75 + 0.15 * Math.sin(t * 7.3) + 0.1 * Math.sin(t * 17.1 + 2) + (Math.sin(t * 1.3) > 0.7 ? 0.15 : 0);
    doorG.rotation.y = -1.75 * sm(door);
    tvM.color.set(Math.sin(t * 0.9) > 0 ? "#8ab0ff" : "#a8c0f0").multiplyScalar(0.9 + 0.5 * tvF); tvL.intensity = 8 * tvF; tvPool.m.color.copy(tvPool.base).multiplyScalar(tvF);
    light(homeSun, [0.3, 1, 0.2], "#8a90c0", 0.18);
    return look([0.98, 0.82, 0.66], [0.16, 0.13, 0.16], ["#140e12", 6, 30], GRADE_HOME, 0.96, [0.03, 0.022, 0.024]);
  };
  return { id: "strangers", root, offset, apply };
};
