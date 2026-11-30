// The burial (video 010, "Live As You Wish"): seven areas far apart in one set; the state picks the area (the others are
// hidden). Part 1 is cold, grey and overcast (a desaturated grade); fire-orange only in the grave's "fire" moment; warm
// lamp light only in part 2. Nothing here depicts a being; there is no gore (the body is a plain white shroud).
//   "grave:<lower>:<fill>:<crack>:<garden>:<fire>:<deep>"
//          a cold graveyard under an overcast sky: headstones, bare trees, a far wall, the dug mound with shovels, and an
//          open grave (along x, centred at the origin). lower 0..1 the shroud lowered from the rim to the floor on its
//          straps; fill 0..1 soil heaped onto it; crack 0..1 a crack of orange light in the grave's floor; garden 0..1
//          soft warm light opening inside the grave, grass and small flowers spreading over its walls; fire 0..1
//          red-orange light flooding up from below (embers come from the film); deep 1 = the floor gone, the walls
//          running down into darkness (the camera's drop)
//   "house:<mode>"   his empty home on a grey day; mode "bed" (the empty, made bed), "shoes" (small shoes by the door),
//                    "swing" (the yard: a swing moving with nobody on it), "old" (a chair by the window)
//   "riches:<sweep>" a long dark table of riches under one hard light: watches, keys, cards, cash, a phone;
//                    sweep 0..1 everything swept off the far edge into darkness (from -x to +x)
//   "void:<tl>"      a dark void (tl = the shot's own time, s): a phone, a car, banknotes and a watch tumbling slowly down into the dark
//   "lake"           a grey lake at dusk, mist, a low far shore, a rock at the water's edge (LAKE.ROCK)
//   "masjid"         a quiet masjid at night lit by hanging lanterns: columns and pointed arches, rows on the carpet,
//                    the mihrab niche, the open door onto the night
//   "lamp"           a night lane in light rain: a stone wall, wet cobbles, one warm lamp
import * as THREE from "three";
import type { V3 } from "../camera/ease";
import type { GradeParams } from "../render/grade";
import { NOINK } from "../render/ink";
import { ctex, rep } from "../draw/paint";
import { StorySet, SetLook, mat, glow, box, cyl, sun, skyDome, lightBeam } from "./common";

export const BURIAL_AREAS: Record<string, V3> = { grave: [0, 0, 0], house: [1000, 0, 0], riches: [2000, 0, 0], void: [3000, 0, 0], lake: [4000, 0, 0], masjid: [5000, 0, 0], lamp: [6000, 0, 0] };
export const GRAVE = { L: 2.3, W: 1.05, D: 1.8 };
export const HOUSE = { BED: [-1.2, 0, -2.2] as V3, DOOR_X: 2.9, SHOES: [2.45, 0, -0.4] as V3, SWING: [20, 0, -3] as V3, CHAIR: [0.6, 0, -2.2] as V3 };
export const LAKE = { ROCK: [0, 0, 0] as V3, ROCK_H: 0.46 };
export const MASJID = { DOOR_Z: 2, MIHRAB_Z: -14, SUJUD: [0, 0, -6.5] as V3 };
export const LAMP = { POST: [0.9, 0, -1.3] as V3, STAND: [0.2, 0, -0.6] as V3 };
/** cold, desaturated, contrasty (part 1) */
export const GRADE_COLD: GradeParams = { ky: [0, 0.03, 0.17, 0.5, 0.84, 0.96, 1], sat: [0.62, 0.6, 0.6], tintS: [0.03, -0.012], tintM: [0.008, -0.004], tintH: [-0.012, 0.004], vig: [0.5, 0.28] };
/** the fire: hot, saturated */
export const GRADE_FIRE: GradeParams = { ky: [0, 0.04, 0.2, 0.52, 0.84, 0.96, 1], sat: [1.25, 1.2, 1.1], tintS: [-0.03, 0.04], tintM: [-0.02, 0.03], tintH: [-0.02, 0.02], vig: [0.55, 0.26] };
/** part 2: muted, a little warm in the highlights */
export const GRADE_CALM: GradeParams = { ky: [0, 0.05, 0.22, 0.52, 0.8, 0.94, 1], sat: [0.85, 0.85, 0.9], tintS: [0.035, -0.02], tintM: [0.0, 0.0], tintH: [-0.025, 0.025], vig: [0.46, 0.3] };

const filt = (t: THREE.Texture) => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; return t; };
const grassTex = () => filt(rep(ctex("bGrass", 512, 512, (g, r) => {
  g.fillStyle = "#59604f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "120,128,104" : "40,44,36"},${0.25 + 0.3 * r()})`; g.lineWidth = 1.2; const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - 6 - 8 * r()); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(60,52,42,0.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + 26 * r(), 4 + 10 * r(), r() * 3, 0, Math.PI * 2); g.fill(); }
}), 24, 24));
const soilTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,96,74" : "18,12,8"},${0.15 + 0.25 * r()})`; g.fillRect(r() * 512, r() * 512, 2 + 5 * r(), 2 + 4 * r()); }
  for (let i = 0; i < 26; i++) { g.strokeStyle = "rgba(70,52,36,0.6)"; g.lineWidth = 1.5 + 2 * r(); g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 50; y += 10 + 20 * r(); g.lineTo(x, y); } g.stroke(); } // roots
  for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(150,140,128,0.5)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + 6 * r(), 2 + 4 * r(), r() * 3, 0, Math.PI * 2); g.fill(); } // stones
}), 2, 2));
const plankTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(0,0,0,${0.08 + 0.1 * r()})`; g.fillRect(0, j * 64, 512, 64); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, j * 64, 512, 2); }
  for (let i = 0; i < 400; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? "255,230,200" : "0,0,0"},0.06)`; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 6); g.stroke(); }
}), 3, 3));
const carpetTex = () => filt(rep(ctex("bCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#6e2226"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 4; j++) { g.fillStyle = "#8a6a3a"; g.fillRect(0, j * 128, 512, 8); g.fillStyle = "#4e171a"; g.fillRect(0, j * 128 + 8, 512, 4);
    for (let i = 0; i < 4; i++) { g.strokeStyle = "rgba(200,160,90,0.5)"; g.lineWidth = 3; g.beginPath(); const x = i * 128 + 64, y = j * 128 + 20; g.moveTo(x - 40, y + 100); g.lineTo(x - 40, y + 40); g.quadraticCurveTo(x - 40, y + 6, x, y); g.quadraticCurveTo(x + 40, y + 6, x + 40, y + 40); g.lineTo(x + 40, y + 100); g.stroke(); } }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${0.06 * r()})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
}), 6, 8));
const archTex = () => ctex("bArch", 256, 512, (g) => {
  g.fillStyle = "#cbb89a"; g.fillRect(0, 0, 256, 512);
  g.globalCompositeOperation = "destination-out"; g.beginPath(); g.moveTo(30, 512); g.lineTo(30, 250); g.quadraticCurveTo(30, 120, 128, 60); g.quadraticCurveTo(226, 120, 226, 250); g.lineTo(226, 512); g.closePath(); g.fill();
  g.globalCompositeOperation = "source-over"; g.strokeStyle = "#8a6a3a"; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 512); g.lineTo(30, 250); g.quadraticCurveTo(30, 120, 128, 60); g.quadraticCurveTo(226, 120, 226, 250); g.lineTo(226, 512); g.stroke();
});
const crackTex = () => ctex("bCrack", 512, 128, (g, r) => {
  g.clearRect(0, 0, 512, 128); g.strokeStyle = "rgba(255,170,60,1)"; g.lineCap = "round";
  for (const w of [14, 6, 2.5]) { g.lineWidth = w; g.globalAlpha = w > 10 ? 0.25 : 1; g.beginPath(); let y = 64; g.moveTo(0, y); for (let x = 0; x <= 512; x += 24) { y = 64 + (Math.sin(x * 0.07) * 18 + (r() - 0.5) * 22); g.lineTo(x, y); } g.stroke(); }
});
const gardenTex = () => ctex("bGarden", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = 512 - Math.pow(r(), 0.6) * 512, h = 10 + 26 * r(); g.strokeStyle = `rgba(${70 + 60 * r()},${130 + 70 * r()},${60 + 30 * r()},0.9)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - h / 2, x + (r() - 0.5) * 14, y - h); g.stroke(); }
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = r() * 512, c = ["#f4e6b0", "#f6f0e6", "#f2c4a0", "#e8d070"][i % 4]; for (let k = 0; k < 5; k++) { g.fillStyle = c; g.beginPath(); g.arc(x + 4 * Math.cos(k * 1.26), y + 4 * Math.sin(k * 1.26), 3, 0, Math.PI * 2); g.fill(); } g.fillStyle = "#e0a030"; g.beginPath(); g.arc(x, y, 2, 0, Math.PI * 2); g.fill(); }
});
const waterTex = () => filt(rep(ctex("bWater", 512, 512, (g, r) => {
  g.fillStyle = "#5c6670"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "190,198,204" : "30,36,44"},${0.12 + 0.2 * r()})`; g.fillRect(r() * 512, r() * 512, 20 + 60 * r(), 1.5); }
}), 10, 30));
const cobbleTex = () => filt(rep(ctex("bCobble", 512, 512, (g, r) => {
  g.fillStyle = "#15171b"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const x = i * 51 + (j % 2) * 25, y = j * 51; g.fillStyle = `rgb(${40 + 20 * r()},${42 + 20 * r()},${48 + 22 * r()})`; g.beginPath(); g.ellipse(x + 25, y + 25, 22, 20, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "rgba(200,210,230,0.12)"; g.beginPath(); g.ellipse(x + 20, y + 18, 8, 5, 0, 0, Math.PI * 2); g.fill(); }
}), 8, 8));
const stoneTex = (key: string, base: string) => filt(rep(ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, j * 64, 512, 3); for (let i = 0; i < 4; i++) g.fillRect(i * 128 + (j % 2) * 64, j * 64, 3, 64); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "0,0,0"},${0.05 * r()})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
}), 6, 2));

export const buildBurial = (offset: V3): StorySet => {
  const root = new THREE.Group(); root.position.set(...offset);
  const area = (k: string) => { const g = new THREE.Group(); g.position.set(...BURIAL_AREAS[k]); root.add(g); return g; };
  const lam = (c: string, map?: THREE.Texture) => mat(c, map ? { map } : {});
  let sd = 31; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const noink = (o: THREE.Object3D) => { o.traverse((x) => x.layers.set(NOINK)); return o; };

  // ======================= GRAVE =======================
  const G = area("grave"), { L, W, D } = GRAVE, S = 40;
  const ground = lam("#ffffff", grassTex()), wallM = lam("#ffffff", soilTex("bSoil", "#6a5440")), soilM = lam("#ffffff", soilTex("bSoil2", "#5a4634"));
  box(G, [-S, -0.05, -S], [S, 0, -W / 2], ground); box(G, [-S, -0.05, W / 2], [S, 0, S], ground);
  box(G, [-S, -0.05, -W / 2], [-L / 2, 0, W / 2], ground); box(G, [L / 2, -0.05, -W / 2], [S, 0, W / 2], ground);
  const DEEP = 9;
  box(G, [-L / 2, -DEEP, -W / 2 - 0.05], [L / 2, 0, -W / 2], wallM, false); box(G, [-L / 2, -DEEP, W / 2], [L / 2, 0, W / 2 + 0.05], wallM, false);
  box(G, [-L / 2 - 0.05, -DEEP, -W / 2], [-L / 2, 0, W / 2], wallM, false); box(G, [L / 2, -DEEP, -W / 2], [L / 2 + 0.05, 0, W / 2], wallM, false);
  const floor = box(G, [-L / 2, -D - 0.05, -W / 2], [L / 2, -D, W / 2], wallM, false);
  // the dug mound behind, shovels in it
  const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), soilM); heap.scale.set(1.5, 0.75, 0.8); heap.position.set(0, 0, -W / 2 - 1.0); heap.castShadow = heap.receiveShadow = true; G.add(heap);
  const wood = lam("#5a4632"), steel = lam("#5c6066");
  for (const [x, z, ry, rz] of [[-0.8, -1.5, 0.3, 0.35], [0.7, -1.8, -0.4, -0.3]] as [number, number, number, number][]) {
    const sh = new THREE.Group(); sh.position.set(x, 0.55, z); sh.rotation.set(0.1, ry, rz); G.add(sh);
    cyl(sh, 0.018, 0.02, 1.3, wood, [0, 0.4, 0], 6); box(sh, [-0.12, -0.45, -0.015], [0.12, -0.15, 0.015], steel);
  }
  // headstones (plain, no writing), kerbs, bare trees, the far wall, overcast sky
  const stone = lam("#9a9c98"), stoneD = lam("#6c6e6a");
  for (let row = 0; row < 7; row++) for (let i = 0; i < 18; i++) {
    const x = -17 + i * 2.0 + (row % 2) * 1.0 + (rnd() - 0.5) * 0.3, z = (row < 3 ? -4.5 - row * 2.6 : 5 + (row - 3) * 2.6) + (rnd() - 0.5) * 0.4;
    if (Math.abs(x) < 4.5 && Math.abs(z) < 6) continue;
    const h = 0.4 + 0.35 * rnd(), w = 0.28 + 0.12 * rnd();
    const st = box(G, [x - w / 2, 0, z - 0.07], [x + w / 2, h, z + 0.07], rnd() < 0.5 ? stone : stoneD); st.rotation.z = (rnd() - 0.5) * 0.1;
    box(G, [x - 0.45, 0, z + 0.07], [x + 0.45, 0.08, z + 1.5], soilM, false);
  }
  const bark = lam("#1c1a19");
  for (const [x, z, h] of [[-7, -9, 6], [6.5, -11, 7], [-12, 4, 5.5], [11, 3, 6], [-3, -17, 7.5], [14, -14, 6.5], [-16, -12, 6]] as V3[]) {
    cyl(G, 0.12, 0.2, h, bark, [x, h / 2, z], 8);
    for (let k = 0; k < 7; k++) { const br = cyl(G, 0.02, 0.07, 1.9, bark, [x, h * (0.5 + 0.07 * k), z], 5); br.rotation.z = (k % 2 ? 1 : -1) * (0.6 + 0.12 * k); br.rotation.y = k * 1.2; br.position.x += Math.sin(br.rotation.z) * -0.85; }
  }
  box(G, [-S, 0, -24.3], [S, 1.6, -23.8], lam("#5a5c5a"));
  const skyG = skyDome(G, 180);
  const sunG = sun(G, [0, 0, 0], 9);
  // the shroud on two straps; the soil heaped onto it
  const shroud = new THREE.Group(); G.add(shroud);
  const cloth = lam("#e8e4da");
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 1.35, 6, 14), cloth); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.82); body.castShadow = body.receiveShadow = true; shroud.add(body);
  for (const x of [-0.6, -0.05, 0.5]) { const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 18), lam("#b9b2a2")); tie.rotation.y = Math.PI / 2; tie.position.x = x; tie.scale.set(1, 1, 0.84); shroud.add(tie); }
  const straps = [-0.45, 0.45].map((x) => { const s = box(G, [-0.025, 0, -0.01], [0.025, 1, 0.01], lam("#2c2a26"), false); s.position.x = x; return s; });
  const pile = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), soilM); pile.scale.set(1.05, 0.001, 0.48); G.add(pile);
  // the crack of orange light in the grave's floor; the garden; the fire
  const crackM = new THREE.MeshBasicMaterial({ map: crackTex(), color: new THREE.Color("#ff9a3a").multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.95, 0.3), crackM); crack.rotation.x = -Math.PI / 2; crack.position.set(0, -D + 0.012, 0.34); noink(crack); G.add(crack);
  const crackL = new THREE.PointLight("#ff8a30", 0, 4, 1.6); crackL.position.set(0, -D + 0.3, 0); G.add(crackL);
  const gTex = gardenTex();
  const gardenMs: THREE.MeshBasicMaterial[] = [];
  const gplane = (w: number, h: number, pos: V3, ry: number, rx = 0) => { const m = new THREE.MeshLambertMaterial({ map: gTex, transparent: true, opacity: 0, depthWrite: false, alphaTest: 0.02 }) as unknown as THREE.MeshBasicMaterial; gardenMs.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(...pos); p.rotation.set(rx, ry, 0); noink(p); G.add(p); return p; };
  gplane(L, D, [0, -D / 2, -W / 2 + 0.01], 0); gplane(L, D, [0, -D / 2, W / 2 - 0.01], Math.PI); gplane(W, D, [-L / 2 + 0.01, -D / 2, 0], Math.PI / 2); gplane(W, D, [L / 2 - 0.01, -D / 2, 0], -Math.PI / 2);
  gplane(L, W, [0, -D + 0.02, 0], 0, -Math.PI / 2);
  const gardenL = new THREE.PointLight("#ffd9a0", 0, 6, 1.4); gardenL.position.set(0.3, -0.7, 0); G.add(gardenL);
  const gardenGlow = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.4, 1.6), new THREE.MeshBasicMaterial({ map: ctex("bGlow", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,240,210,1)"); gr.addColorStop(1, "rgba(255,240,210,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }),
    color: "#ffe2b0", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  gardenGlow.position.set(0, -0.9, -W / 2 + 0.03); noink(gardenGlow); G.add(gardenGlow);
  const fireMs: THREE.MeshBasicMaterial[] = [];
  const fplane = (w: number, h: number, pos: V3, ry: number) => { const m = new THREE.MeshBasicMaterial({ map: ctex("bFireGrad", 64, 256, (g) => { const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "rgba(255,220,120,1)"); gr.addColorStop(0.35, "rgba(255,110,30,0.85)"); gr.addColorStop(1, "rgba(120,20,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); }),
    transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }); fireMs.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(...pos); p.rotation.y = ry; noink(p); G.add(p); };
  fplane(L, 2.6, [0, -D + 1.0, -W / 2 + 0.02], 0); fplane(L, 2.6, [0, -D + 1.0, W / 2 - 0.02], Math.PI); fplane(W, 2.6, [-L / 2 + 0.02, -D + 1.0, 0], Math.PI / 2); fplane(W, 2.6, [L / 2 - 0.02, -D + 1.0, 0], -Math.PI / 2);
  const fireLs = [[-0.6, 0.4], [0.6, -0.3], [0, 0]].map(([x, z]) => { const l = new THREE.PointLight("#ff6a20", 0, 9, 1.3); l.position.set(x, -D + 0.2, z); G.add(l); return l; });
  const pitFill = new THREE.PointLight("#9aa6b8", 0, 4, 1.5); pitFill.position.set(0, -0.6, 0); G.add(pitFill);

  // ======================= HOUSE =======================
  const H = area("house");
  const floorM = lam("#ffffff", plankTex("bPlank", "#6a5444")), wallH = lam("#b8b4aa");
  box(H, [-4, -0.05, -3], [4, 0, 3], floorM); box(H, [-4, 0, -3.1], [4, 3, -3], wallH); box(H, [-4.1, 0, -3], [-4, 3, 3], wallH); box(H, [3, 0, -3], [3.1, 3, 3], wallH, false);
  box(H, [-4, 3, -3], [4, 3.05, 3], lam("#9a968e"), false);
  const winM = glow("#c4ccd6", 1.15); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), winM); win.position.set(0.6, 1.6, -2.98); H.add(win);
  box(H, [-0.25, 0.85, -3], [1.45, 0.9, -2.9], lam("#d8d2c4")); box(H, [0.58, 0.9, -3], [0.62, 2.3, -2.95], lam("#d8d2c4"));
  // the bed: made, empty
  const B = HOUSE.BED;
  box(H, [B[0] - 1.0, 0, B[2] - 0.75], [B[0] + 1.0, 0.35, B[2] + 0.75], lam("#5a4030"));
  box(H, [B[0] - 0.98, 0.35, B[2] - 0.72], [B[0] + 0.98, 0.55, B[2] + 0.72], lam("#e6e2da"));
  box(H, [B[0] - 0.3, 0.55, B[2] - 0.74], [B[0] + 1.0, 0.6, B[2] + 0.74], lam("#5c6a7a"));
  box(H, [B[0] - 0.95, 0.55, B[2] - 0.55], [B[0] - 0.55, 0.68, B[2] + 0.55], lam("#f0ece4"));
  box(H, [B[0] - 1.05, 0, B[2] - 0.8], [B[0] - 0.95, 1.1, B[2] + 0.8], lam("#4a3426"));
  // the door (side wall) and the small shoes by it; a chair by the window
  box(H, [2.95, 0, -1.0], [3.0, 2.1, 0.0], lam("#6a4a34"));
  const shoe = (x: number, z: number, c: string, s: number) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); H.add(g); box(g, [-0.05, 0, -0.03], [0.07, 0.045, 0.03], lam(c)); box(g, [-0.05, 0.045, -0.028], [0.01, 0.07, 0.028], lam(c)); box(g, [-0.055, 0, -0.033], [0.075, 0.012, 0.033], lam("#f4f0e8")); };
  const SH = HOUSE.SHOES; shoe(SH[0], SH[2] - 0.05, "#c8483a", 1.6); shoe(SH[0] + 0.02, SH[2] + 0.07, "#c8483a", 1.6); shoe(SH[0] - 0.3, SH[2] + 0.25, "#e0b040", 1.3); shoe(SH[0] - 0.28, SH[2] + 0.36, "#e0b040", 1.3);
  box(H, [SH[0] - 0.9, 0, SH[2] + 0.6], [SH[0] - 0.4, 0.04, SH[2] + 0.9], lam("#7a6a58"), false);
  const C0 = HOUSE.CHAIR; box(H, [C0[0] - 0.25, 0.42, C0[2] - 0.25], [C0[0] + 0.25, 0.47, C0[2] + 0.25], wood); box(H, [C0[0] - 0.27, 0.47, C0[2] - 0.25], [C0[0] - 0.22, 1.0, C0[2] + 0.25], wood);
  for (const [dx, dz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) box(H, [C0[0] + dx - 0.02, 0, C0[2] + dz - 0.02], [C0[0] + dx + 0.02, 0.42, C0[2] + dz + 0.02], wood);
  const houseL = new THREE.PointLight("#c8d0dc", 1.4, 9, 1.4); houseL.position.set(0.6, 2.0, -1.8); H.add(houseL);
  const sunH = sun(H, [0, 0, 0], 8);
  // the yard: a swing, a fence, a bare tree, grass
  const SW = HOUSE.SWING;
  box(H, [SW[0] - 25, -0.05, SW[2] - 30], [SW[0] + 25, 0, SW[2] + 20], ground);
  const frame = lam("#3a3632");
  for (const sx of [-1.2, 1.2]) for (const sz of [-0.5, 0.5]) { const leg = cyl(H, 0.04, 0.05, 2.7, frame, [SW[0] + sx, 1.3, SW[2] + sz * 0.6], 6); leg.rotation.x = sz * 0.36; }
  cyl(H, 0.045, 0.045, 2.6, frame, [SW[0], 2.55, SW[2]], 8).rotation.z = Math.PI / 2;
  const swing = new THREE.Group(); swing.position.set(SW[0], 2.55, SW[2]); H.add(swing);
  for (const sx of [-0.28, 0.28]) cyl(swing, 0.008, 0.008, 2.0, lam("#8a8478"), [sx, -1.0, 0], 4);
  box(swing, [-0.32, -2.04, -0.12], [0.32, -1.99, 0.12], lam("#7a3a2e"));
  for (let i = 0; i < 18; i++) box(H, [SW[0] - 9 + i, 0, SW[2] - 6], [SW[0] - 8.92 + i, 1.0, SW[2] - 5.94], lam("#6a645c"));
  box(H, [SW[0] - 9, 0.75, SW[2] - 6.02], [SW[0] + 9, 0.82, SW[2] - 5.95], lam("#6a645c"));
  cyl(H, 0.12, 0.2, 6, bark, [SW[0] + 4, 3, SW[2] - 3], 8);
  for (let k = 0; k < 6; k++) { const br = cyl(H, 0.02, 0.06, 2.0, bark, [SW[0] + 4, 3.4 + 0.4 * k, SW[2] - 3], 5); br.rotation.z = (k % 2 ? 1 : -1) * (0.7 + 0.1 * k); br.rotation.y = k; br.position.x += Math.sin(br.rotation.z) * -0.9; }
  const skyH = skyDome(H, 120);
  skyH.mesh.position.set(SW[0], 0, SW[2]);

  // ======================= RICHES =======================
  const R = area("riches");
  box(R, [-4, 0.74, -0.7], [4, 0.8, 0.7], lam("#ffffff", plankTex("bDark", "#6a4a34")));
  for (const x of [-3.8, 3.8]) for (const z of [-0.6, 0.6]) box(R, [x - 0.05, 0, z - 0.05], [x + 0.05, 0.74, z + 0.05], lam("#1c140e"));
  box(R, [-30, -0.05, -30], [30, 0, 30], lam("#0c0c0e"), false);
  const gold = lam("#d8a840"), black = lam("#16181c"), silver = lam("#b8bcc4"), green = lam("#5f7a52"), blue = lam("#2a4a8a");
  type Item = { o: THREE.Object3D; x: number; z: number; y: number; ry: number };
  const items: Item[] = [];
  const add = (o: THREE.Object3D, x: number, z: number) => { const y = 0.8; o.position.set(x, y, z); o.rotation.y = rnd() * 6; R.add(o); items.push({ o, x, z, y, ry: o.rotation.y }); };
  for (let i = 0; i < 46; i++) {
    const x = -3.6 + 7.2 * (i + rnd() * 0.6) / 46, z = (rnd() - 0.5) * 1.0, kind = i % 6, g = new THREE.Group();
    if (kind === 0) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 18), rnd() < 0.5 ? gold : silver); ring.rotation.x = Math.PI / 2; ring.position.y = 0.012; g.add(ring); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 18), glow("#e8e4d8", 0.9)); face.position.y = 0.016; g.add(face);
      box(g, [-0.02, 0, 0.05], [0.02, 0.01, 0.16], black); box(g, [-0.02, 0, -0.16], [0.02, 0.01, -0.05], black); }
    else if (kind === 1) { box(g, [-0.043, 0, -0.027], [0.043, 0.004, 0.027], [gold, black, blue, silver][i % 4]); }
    else if (kind === 2) { const k = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.005, 5, 12), silver); k.rotation.x = Math.PI / 2; g.add(k); box(g, [0.02, 0, -0.008], [0.09, 0.004, 0.008], silver); box(g, [0.09, 0, -0.012], [0.14, 0.012, 0.012], black); }
    else if (kind === 3) { box(g, [-0.08, 0, -0.035], [0.08, 0.05, 0.035], green); box(g, [-0.012, 0, -0.037], [0.012, 0.052, 0.037], lam("#d8d0b8")); }
    else if (kind === 4) { box(g, [-0.04, 0, -0.08], [0.04, 0.01, 0.08], black); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.145), glow("#7aa8e8", 1.1)); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.011; g.add(scr); }
    else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.005, 12), gold); g.add(c); const c2 = c.clone(); c2.position.set(0.03, 0.005, 0.01); g.add(c2); }
    g.scale.setScalar(1.6); add(g, x, z);
  }
  const spotR = new THREE.SpotLight("#e8ecf4", 30, 14, 0.75, 0.6, 1.2); spotR.position.set(0, 5, 1.2); spotR.target.position.set(0, 0.8, 0); R.add(spotR, spotR.target);
  const sunR = sun(R, [0, 0.8, 0], 6);

  // ======================= VOID =======================
  const V = area("void");
  const voidSky = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 vD; void main(){ float k = smoothstep(-0.9, 0.8, vD.y); gl_FragColor = vec4(mix(vec3(0.01,0.01,0.014), vec3(0.3,0.31,0.34), k), 1.0); }" }));
  voidSky.layers.set(NOINK); V.add(voidSky);
  const falling: { o: THREE.Object3D; p: V3; sp: number; spin: V3; ph: number }[] = [];
  const fall = (o: THREE.Object3D, p: V3, sp: number) => { V.add(o); falling.push({ o, p, sp, spin: [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], ph: rnd() * 6 }); };
  { const car = new THREE.Group(); const paint = lam("#8a1e22");
    box(car, [-2.1, 0.25, -0.85], [2.1, 0.85, 0.85], paint); box(car, [-1.1, 0.85, -0.78], [1.0, 1.35, 0.78], paint);
    box(car, [-1.05, 0.88, -0.8], [0.95, 1.3, 0.8], glow("#5a6a7a", 0.8));
    for (const [x, z] of [[-1.35, -0.86], [1.35, -0.86], [-1.35, 0.86], [1.35, 0.86]]) { const w0 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16), black); w0.rotation.x = Math.PI / 2; w0.position.set(x, 0.34, z); car.add(w0); }
    for (const z of [-0.6, 0.6]) box(car, [2.08, 0.6, z - 0.15], [2.12, 0.72, z + 0.15], glow("#fff4d8", 1.6));
    car.scale.setScalar(0.5); fall(car, [-0.5, 2.9, -2.6], 0.5); }
  { const ph = new THREE.Group(); box(ph, [-0.38, -0.78, -0.04], [0.38, 0.78, 0.04], black); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.42), glow("#86b4f0", 1.2)); s.position.z = 0.042; ph.add(s); fall(ph, [0.85, 2.0, -0.8], 0.6); }
  { const w0 = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 24), gold); w0.add(ring); const f0 = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), glow("#f0ecdc", 0.9)); w0.add(f0); fall(w0, [-0.6, 1.9, -0.4], 0.45); }
  for (let i = 0; i < 26; i++) { const n0 = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.15), new THREE.MeshLambertMaterial({ color: "#7a9a6a", side: THREE.DoubleSide })); fall(n0, [(rnd() - 0.5) * 4, 0.5 + rnd() * 4, -0.5 - rnd() * 4], 0.35 + 0.3 * rnd()); }
  const voidL = new THREE.DirectionalLight("#dfe6f0", 1.6); voidL.position.set(1, 3, 2); V.add(voidL); const voidL2 = new THREE.PointLight("#b8c4d4", 2, 12, 1.2); voidL2.position.set(0, 4, 0); V.add(voidL2);

  // ======================= LAKE =======================
  const K = area("lake");
  box(K, [-40, -0.05, -1.2], [40, 0, 20], lam("#ffffff", soilTex("bShore", "#5e5a52")));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshLambertMaterial({ map: waterTex(), color: "#9aa4ae" })); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.06, -151); noink(water); K.add(water);
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), lam("#5a5856")); rock.scale.set(1.2, 0.84, 1.0); rock.position.set(0, 0, 0); rock.castShadow = rock.receiveShadow = true; K.add(rock);
  for (let i = 0; i < 14; i++) { const r0 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + 0.3 * rnd(), 0), lam("#4a4846")); r0.position.set((rnd() - 0.5) * 16, 0, -0.6 - rnd() * 0.8); r0.scale.y = 0.5; K.add(r0); }
  const hills = new THREE.Mesh(new THREE.PlaneGeometry(600, 40), new THREE.MeshBasicMaterial({ map: ctex("bHills", 1024, 128, (g, r) => { g.clearRect(0, 0, 1024, 128); g.fillStyle = "#2c3036"; g.beginPath(); g.moveTo(0, 128); let y = 90; for (let x = 0; x <= 1024; x += 16) { y = Math.max(40, Math.min(110, y + (r() - 0.5) * 14)); g.lineTo(x, y); } g.lineTo(1024, 128); g.fill(); }),
    transparent: true, fog: false, color: "#8a9098" })); hills.position.set(0, 6, -280); noink(hills); K.add(hills);
  const skyK = skyDome(K, 380);
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), new THREE.MeshBasicMaterial({ map: ctex("bMist", 64, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(200,206,212,0)"); gr.addColorStop(0.6, "rgba(200,206,212,0.55)"); gr.addColorStop(1, "rgba(200,206,212,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 128); }),
    transparent: true, depthWrite: false, fog: false, color: "#aab0b8" })); mist.position.set(0, 3, -90); noink(mist); K.add(mist);
  const sunK = sun(K, [0, 0, 0], 6);

  // ======================= MASJID =======================
  const M = area("masjid");
  box(M, [-6, -0.05, -14.5], [6, 0, 2.5], lam("#ffffff", carpetTex()));
  const lime = lam("#ffffff", stoneTex("bLime", "#c8b496"));
  box(M, [-6.2, 0, -14.6], [-6, 7, 2.5], lime); box(M, [6, 0, -14.6], [6.2, 7, 2.5], lime); box(M, [-6, 0, -14.7], [6, 7, -14.5], lime);
  box(M, [-6, 0, 2.5], [-1.0, 7, 2.7], lime); box(M, [1.0, 0, 2.5], [6, 7, 2.7], lime); box(M, [-1.0, 2.8, 2.5], [1.0, 7, 2.7], lime);
  box(M, [-6, 7, -14.6], [6, 7.2, 2.7], lam("#3a2a1e"), false);
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3), glow("#1a2438", 1)); outside.position.set(0, 1.4, 2.75); outside.rotation.y = Math.PI; M.add(outside);
  const aTex = archTex();
  for (const x of [-3, 3]) for (let z = -12; z <= 0; z += 3) {
    cyl(M, 0.22, 0.25, 4.2, lime, [x, 2.1, z], 12);
    const ar = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), new THREE.MeshLambertMaterial({ map: aTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); ar.position.set(x, 4.0, z - 1.5); ar.rotation.y = Math.PI / 2; ar.scale.set(1, 1, 1); M.add(ar);
  }
  const mih = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshBasicMaterial({ map: ctex("bMihrab", 128, 256, (g) => { g.fillStyle = "#2a1e14"; g.beginPath(); g.moveTo(10, 256); g.lineTo(10, 110); g.quadraticCurveTo(10, 40, 64, 10); g.quadraticCurveTo(118, 40, 118, 110); g.lineTo(118, 256); g.fill(); g.strokeStyle = "#d8a850"; g.lineWidth = 7; g.stroke(); }), transparent: true }));
  mih.position.set(0, 1.6, -14.48); M.add(mih);
  const lanterns: THREE.PointLight[] = [];
  for (const x of [-3, 0, 3]) for (const z of [-11, -6, -1]) {
    const y = 3.0; cyl(M, 0.006, 0.006, 4, lam("#2a2a2a"), [x, y + 2, z], 4);
    box(M, [x - 0.13, y - 0.2, z - 0.13], [x + 0.13, y + 0.2, z + 0.13], glow("#ffc070", 2.2), false);
    if (x === 0 || z === -6) { const l = new THREE.PointLight("#ffb058", 5, 10, 1.4); l.position.set(x, y - 0.3, z); M.add(l); lanterns.push(l); }
  }
  const sunM = sun(M, [0, 0, -6], 9);

  // ======================= LAMP (night lane, light rain) =======================
  const N = area("lamp");
  box(N, [-30, -0.05, -3], [30, 0, 20], new THREE.MeshPhongMaterial({ map: cobbleTex(), shininess: 60, specular: new THREE.Color("#666a72") }));
  box(N, [-30, 0, -3.4], [30, 4.2, -3], lam("#ffffff", stoneTex("bWall", "#4a4640")));
  for (const x of [-9, -5, 7, 11]) { const w0 = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), glow("#d8a860", 0.7)); w0.position.set(x, 2.6, -2.98); N.add(w0); }
  const P0 = LAMP.POST; cyl(N, 0.06, 0.08, 3.4, lam("#1c1e22"), [P0[0], 1.7, P0[2]], 8);
  box(N, [P0[0] - 0.05, 3.3, P0[2] - 0.05], [P0[0] - 0.55, 3.36, P0[2] + 0.05], lam("#1c1e22"));
  box(N, [P0[0] - 0.68, 2.95, P0[2] - 0.13], [P0[0] - 0.42, 3.3, P0[2] + 0.13], glow("#ffcf88", 2.6), false);
  const lampL = new THREE.PointLight("#ffb860", 9, 9, 1.3); lampL.position.set(P0[0] - 0.55, 2.85, P0[2]); N.add(lampL);
  lightBeam(N, [P0[0] - 0.55, 2.95, P0[2]], [P0[0] - 0.55, 0, P0[2] + 0.2], 0.3, 2.6, "#ffd0a0", 0.16);
  const skyN = skyDome(N, 160);
  const sunN = sun(N, [0, 0, 0], 6);

  // ======================= apply =======================
  const areas: Record<string, THREE.Object3D> = { grave: G, house: H, riches: R, void: V, lake: K, masjid: M, lamp: N };
  const sm = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
  const look = (lit: V3, shade: V3, fog: [string, number, number], grade: GradeParams, sat = 0.75, lift: V3 = [0.02, 0.022, 0.026]): SetLook =>
    ({ lit, shade, lift, sat, charTint: [lit[0] * 0.95, lit[1] * 0.96, lit[2] * 0.98], cardGain: 0.85, cardPointK: 1.4, pointK: 1.3, grade, fog });
  const light = (s: ReturnType<typeof sun>, from: V3, c: string, k: number) => { s.setFrom(from); s.light.color.set(c); s.light.intensity = k; };
  const apply = (state: string, t: number): SetLook => {
    const parts = state.split(":"), name = parts[0], n = (i: number, d = 0) => (parts[i] === undefined || parts[i] === "" ? d : Number(parts[i]));
    for (const [k, g] of Object.entries(areas)) g.visible = k === name;
    if (name === "grave") {
      const lower = n(1), fill = n(2), crk = n(3), gar = n(4), fire = n(5), deep = n(6);
      // lower 0..0.3: carried over the pit from the ground beside it (z 0.95); 0.3..1: lowered on the straps to the floor
      const sz = 0.95 * (1 - sm(lower / 0.3)), sy = 0.2 + (-D + 0.2 - 0.2) * sm((lower - 0.3) / 0.7);
      shroud.position.set(0, sy, sz); shroud.visible = deep < 0.5;
      straps.forEach((s0) => { s0.visible = sy < 0.1 && lower < 0.98 && deep < 0.5; s0.position.y = sy; s0.position.z = sz; s0.scale.y = Math.max(0.01, 0.1 - sy); });
      pile.position.set(0, sy - 0.05, sz); pile.scale.y = 0.001 + 0.42 * fill; pile.visible = fill > 0.01;
      floor.visible = deep < 0.5;
      crackM.opacity = crk * (0.8 + 0.2 * Math.sin(t * 23)); crackL.intensity = 4 * crk;
      const gk = sm(gar); gardenMs.forEach((m) => (m.opacity = gk)); gardenL.intensity = 5 * gk; (gardenGlow.material as THREE.MeshBasicMaterial).opacity = 0.55 * gk;
      const fk = sm(fire), fl = 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 7.3);
      fireMs.forEach((m) => (m.opacity = 0.75 * fk * fl)); fireLs.forEach((l, i) => (l.intensity = 14 * fk * (0.75 + 0.25 * Math.sin(t * (9 + 3 * i) + i))));
      pitFill.intensity = deep > 0.5 ? 1.5 : 2.0 * (1 - fk) * (1 - gk);
      skyG.setColours(fk > 0.5 ? "#2a1410" : "#5a6068", fk > 0.5 ? "#4a2418" : "#8a9096");
      light(sunG, [0.3, 1.0, 0.5], "#d8dde4", 0.9 * (1 - 0.7 * fk));
      if (fk > 0.05) return look([1.0 + 0.4 * fk, 0.62 + 0.1 * fk, 0.4], [0.22, 0.08, 0.04], ["#3a1a10", 4, 30], GRADE_FIRE, 1.05, [0.05, 0.02, 0.01]);
      if (gk > 0.05) return look([0.9 + 0.4 * gk, 0.86 + 0.3 * gk, 0.74 + 0.1 * gk], [0.3 + 0.1 * gk, 0.28 + 0.08 * gk, 0.26], ["#2a2620", 6, 40], GRADE_CALM, 0.9, [0.03, 0.028, 0.024]);
      return look([1.05, 1.07, 1.12], [0.42, 0.44, 0.5], ["#7a8086", 10, 80], GRADE_COLD, 0.6, [0.04, 0.042, 0.048]);
    }
    if (name === "house") {
      const mode = parts[1] ?? "bed";
      swing.rotation.x = mode === "swing" ? 0.42 * Math.sin(t * 2.1) : 0;
      skyH.setColours("#80868e", "#a6aab0"); light(sunH, [0.4, 0.9, 0.6], "#d4d8de", mode === "swing" ? 0.8 : 0.5);
      houseL.intensity = mode === "swing" ? 0 : 1.5;
      return look([1.0, 1.02, 1.08], [0.4, 0.42, 0.48], ["#7a8088", 8, mode === "swing" ? 70 : 40], GRADE_COLD, 0.6, [0.035, 0.037, 0.042]);
    }
    if (name === "riches") {
      const sw = n(1);
      for (const it of items) { const k = Math.max(0, (sw * 1.25 - (it.x + 3.8) / 7.6 * 1.0) / 0.25); const e = Math.min(k, 3);
        it.o.position.set(it.x + 0.4 * e, it.y + 0.25 * e - 1.6 * e * e, it.z - 1.1 * e); it.o.rotation.set(1.6 * e, it.ry + 2 * e, 0.9 * e); it.o.visible = it.o.position.y > -3; }
      light(sunR, [0.2, 1, 0.3], "#d0d6de", 0.35);
      return look([1.45, 1.45, 1.5], [0.3, 0.3, 0.34], ["#050506", 6, 22], GRADE_COLD, 0.75, [0.02, 0.02, 0.024]);
    }
    if (name === "void") {
      const tl = n(1);                                                                      // the shot's own time (s)
      for (const f of falling) { const y = f.p[1] - f.sp * tl; f.o.position.set(f.p[0] + 0.2 * Math.sin(t * 0.7 + f.ph), y, f.p[2]); f.o.rotation.set(f.spin[0] * tl * 1.4 + f.ph, f.spin[1] * tl * 1.4, f.spin[2] * tl * 1.4); }
      return look([1.35, 1.36, 1.42], [0.36, 0.37, 0.42], ["#0a0a0c", 8, 30], GRADE_COLD, 0.75, [0.03, 0.03, 0.034]);
    }
    if (name === "lake") {
      skyK.setColours("#6a727e", "#c4bcac"); light(sunK, [-0.3, 0.35, -1], "#c8b8a0", 0.6);
      (water.material as THREE.MeshLambertMaterial).map!.offset.set(0, (t * 0.004) % 1);
      return look([1.0, 1.0, 1.03], [0.4, 0.42, 0.46], ["#9a9ea2", 30, 300], GRADE_CALM, 0.7, [0.035, 0.036, 0.04]);
    }
    if (name === "masjid") {
      lanterns.forEach((l, i) => (l.intensity = 5 * (0.94 + 0.06 * Math.sin(t * 2.3 + i * 1.7))));
      light(sunM, [0.2, 1, 0.4], "#ffcf98", 0.25);
      return look([0.95, 0.76, 0.52], [0.16, 0.11, 0.08], ["#1a120c", 10, 40], GRADE_CALM, 0.9, [0.03, 0.022, 0.015]);
    }
    skyN.setColours("#05080f", "#141c2a"); light(sunN, [-0.3, 0.8, 0.4], "#6a7a98", 0.25);
    lampL.intensity = 9 * (0.97 + 0.03 * Math.sin(t * 13));
    return look([0.62, 0.55, 0.48], [0.07, 0.08, 0.11], ["#0a0e16", 8, 45], GRADE_CALM, 0.85, [0.015, 0.016, 0.022]);
  };
  return { id: "burial", root, offset, apply };
};
