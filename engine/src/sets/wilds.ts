// The night wilds (video 009, "The Poor One"): six areas far apart in one set; the state picks the area (the others are
// hidden). Deep night blues and blacks, warm amber light, fog, a sky full of stars with the Milky Way (its own shader).
//   "cliff"                          a rocky cliff edge over a valley of fog, far peaks, the Milky Way
//   "dunes:<wall>:<storm>:<clear>:<mat>"  rolling dunes under the stars; wall 0..1 a storm wall of sand rolling in from -z
//                                    (0 = far, 1 = on him), storm 0..1 its dust, wind and clouds, clear 0..1 the sky
//                                    washed clean afterwards; mat 0..1 the prayer mat unrolled on the top of the dune;
//                                    desert paths lined with stones meet at a crossroads (WILDS.CROSS)
//   "earth:<wet>:<grow>:<break>"     cracked dry earth; wet 0..1 the rain darkening it, grow 0..1 sprouts bursting up,
//                                    break 0..1 the clouds tearing and a shaft of warm light falling on him
//   "alley:<open>"                   a dark, wet, narrow alley; a door at its end opening (0..1), warm light pouring out
//   "mountain"                       a mountain path blocked by a huge boulder, a tree with fruit on a high branch
//   "room:<lamp>:<phone>"            his room at 3 am: a window (dark glass), a desk with a lamp and a laptop, a clock at
//                                    three; lamp 0..1 the desk lamp, phone 0..1 the cold glow of the phone in his hand
// Moving things (rain, dust, the umbrella, fog, shooting stars, the reflection and the shadow) come from the film
// (scenes/faqir/life.ts and timeline.ts). Nothing here depicts a being.
import * as THREE from "three";
import type { V3 } from "../camera/ease";
import type { GradeParams } from "../render/grade";
import { NOINK } from "../render/ink";
import { ctex, rep } from "../draw/paint";
import { StorySet, SetLook, mat, glow, box, cyl, sun } from "./common";

export const WILDS_AREAS: Record<string, V3> = { cliff: [0, 0, 0], dunes: [1000, 0, 0], earth: [2000, 0, 0], alley: [3000, 0, 0], mountain: [4000, 0, 0], room: [5000, 0, 0] };
/** the dunes' height (local x, z) */
export const duneH = (x: number, z: number) => 2.6 * Math.exp(-(x * x + z * z) / 260) + 1.4 * Math.sin(x * 0.09 + 1) * Math.sin(z * 0.07 + 0.4) + 0.5 * Math.sin(x * 0.21 + z * 0.13);
export const WILDS = {
  CLIFF_EDGE: 0,                                        // the cliff top is y = 0 for x < 0
  MAT: [0, 0, 0] as V3,                                 // the prayer mat on the top of the dune (y from duneH)
  CROSS: [62, 0, -34] as V3,                            // the crossroads
  STORM_P: [-46, 0, 36] as V3,                          // where the storm meets him
  CROSS_DIRS: [0.35, 1.95, 3.45, 4.95],
  BOULDER: [0, 1.45, -7] as V3, BOULDER_R: 1.75,
  FRUIT: [2.35, 3.05, 3.55] as V3, TREE: [3.1, 0, 3.9] as V3,
  DOOR_Z: -20,
  WINDOW_Z: -3, DESK: [2.55, 0, -0.9] as V3, CHAIR: [1.75, 0, -0.9] as V3,
};
/** deep night blue in the shadows, warm amber kept in the highlights */
export const GRADE_NIGHT_AMBER: GradeParams = { ky: [0, 0.05, 0.2, 0.5, 0.8, 0.945, 1], sat: [1.08, 1.08, 1.05], tintS: [0.055, -0.065], tintM: [0.012, -0.012], tintH: [-0.05, 0.05], vig: [0.42, 0.3] };

const filtered = (t: THREE.Texture) => { t.anisotropy = 16; return t; };
const sandTex = () => filtered(rep(ctex("wSand", 512, 512, (g, r) => {
  g.fillStyle = "#c9b08a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,244,220" : "90,64,40"},${0.07 * r()})`; g.fillRect(r() * 512, r() * 512, 2 + 3 * r(), 1 + 2 * r()); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(110,80,50,0.13)"; g.lineWidth = 2; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 24 * r(), 340, y - 24 * r(), 512, y + 10 * r()); g.stroke(); }
}), 80, 80));
const crackTex = () => filtered(rep(ctex("wCrack", 1024, 1024, (g, r) => {
  g.fillStyle = "#b39470"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,236,200" : "70,48,28"},${0.08 * r()})`; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
  // polygon plates: cracks between jittered grid cells (each cell edge drawn as a wobbly dark line)
  const N = 9, P: [number, number][][] = [];
  for (let j = 0; j <= N; j++) { P.push([]); for (let i = 0; i <= N; i++) P[j].push([i * 1024 / N + (i % N ? (r() - 0.5) * 70 : 0), j * 1024 / N + (j % N ? (r() - 0.5) * 70 : 0)]); }
  const crack = (a: [number, number], b: [number, number]) => { g.strokeStyle = "#2a1a10"; g.lineWidth = 5 + 4 * r(); g.beginPath(); g.moveTo(a[0], a[1]);
    for (let k = 1; k <= 6; k++) { const u = k / 6; g.lineTo(a[0] + (b[0] - a[0]) * u + (k < 6 ? (r() - 0.5) * 18 : 0), a[1] + (b[1] - a[1]) * u + (k < 6 ? (r() - 0.5) * 18 : 0)); } g.stroke(); };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { if (i < N) crack(P[j][i], P[j][i + 1]); if (j < N) crack(P[j][i], P[j + 1][i]); if (i < N && j < N && r() < 0.5) crack(P[j][i], P[j + 1][i + 1]); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = "rgba(42,26,16,0.7)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.stroke(); }
}), 14, 14));
const rockTex = () => filtered(rep(ctex("wRock", 512, 512, (g, r) => {
  g.fillStyle = "#5c564f"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2500; i++) { const k = r(); g.fillStyle = `rgba(${k < 0.5 ? "200,190,175" : "20,18,16"},${0.12 * r()})`; g.fillRect(r() * 512, r() * 512, 2 + 6 * r(), 2 + 4 * r()); }
  for (let i = 0; i < 50; i++) { g.strokeStyle = "rgba(20,18,16,0.35)"; g.lineWidth = 1.5; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 120, y + r() * 60); g.stroke(); }
}), 4, 4));
const stoneTex = () => filtered(rep(ctex("wAlley", 512, 512, (g, r) => {
  g.fillStyle = "#6a625a"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 10; row++) { let x = -r() * 60; while (x < 512) { const w = 50 + r() * 60, k = 0.8 + r() * 0.3; g.fillStyle = `rgb(${Math.round(106 * k)},${Math.round(98 * k)},${Math.round(90 * k)})`; g.fillRect(x + 2, row * 51.2 + 2, w - 4, 47); x += w; } }
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(20,16,14,${0.1 * r()})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
}), 2, 3));
const plankTex = () => filtered(rep(ctex("wPlank", 512, 512, (g, r) => {
  g.fillStyle = "#4a3426"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) { let x = -r() * 200; while (x < 512) { const w = 140 + r() * 160, k = 0.85 + r() * 0.25; g.fillStyle = `rgb(${Math.round(74 * k)},${Math.round(52 * k)},${Math.round(38 * k)})`; g.fillRect(x + 2, row * 64 + 2, w - 4, 60); x += w; } }
}), 3, 3));
const cityNightTex = () => ctex("wCityNight", 1024, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#050a18"); gr.addColorStop(1, "#1a2440"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  let x = 0; while (x < 1024) { const w = 40 + r() * 90, h = 120 + r() * 300; g.fillStyle = "#0a0e18"; g.fillRect(x, 512 - h, w, h);
    for (let i = 0; i < w * h / 260; i++) if (r() < 0.35) { g.fillStyle = r() < 0.75 ? "rgba(255,180,90,0.85)" : "rgba(170,210,255,0.7)"; g.fillRect(x + 4 + r() * (w - 8), 512 - h + 8 + r() * (h - 12), 4, 5); }
    x += w + 3; }
});
const clockTex = () => ctex("wClock", 256, 256, (g) => {
  g.fillStyle = "#e8e0d0"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = "#2a2420"; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 4 : 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
  g.lineCap = "round"; g.lineWidth = 11; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 62, 128); g.stroke();       // three o'clock
  g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 128 - 92); g.stroke();
});

/** the night sky: a deep gradient, three layers of stars (twinkling), the Milky Way (a soft band with dust lanes),
 *  clouds that can cover it, tear open (uTear around uSun) and flash with lightning, and a sandstorm's haze low down */
export const nightSky = (parent: THREE.Object3D, R = 450) => {
  const u = {
    uT: { value: 0 }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uStars: { value: 1 }, uMilky: { value: 1 },
    uCloud: { value: 0 }, uCloudCol: { value: new THREE.Color("#1a2232") }, uTear: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0.6, -1).normalize() },
    uSunCol: { value: new THREE.Color("#ffb060") }, uFlash: { value: 0 }, uHaze: { value: 0 }, uHazeCol: { value: new THREE.Color("#5a4a3a") }, uGlow: { value: new THREE.Color("#3a2a20") },
  };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uT, uStars, uMilky, uCloud, uTear, uFlash, uHaze; uniform vec3 uTop, uHor, uCloudCol, uSun, uSunCol, uHazeCol, uGlow; varying vec3 vD;
      float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), w.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), w.x), w.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 1.7; a *= 0.5; } return s; }
      float stars(vec3 d, float scale, float thr, float rad){
        vec3 p = d * scale, c = floor(p), f = fract(p) - 0.5; float h = h31(c); if (h < thr) return 0.0;
        vec3 o = vec3(h31(c + 7.1), h31(c + 3.3), h31(c + 9.9)) - 0.5; float r = length(f - o * 0.6);
        float tw = 0.65 + 0.35 * sin(uT * (2.0 + 3.0 * h31(c + 1.7)) + h * 40.0);
        return smoothstep(rad, 0.0, r) * tw * (0.4 + 0.6 * (h - thr) / (1.0 - thr)); }
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        vec3 col = mix(uHor, uTop, pow(clamp(y, 0.0, 1.0), 0.45));
        col = mix(col, uHor * 0.55, smoothstep(0.0, -0.2, y));
        col += uGlow * exp(-max(y, 0.0) * 9.0);                                      // a warm glow on the horizon
        // the Milky Way: a band around a tilted great circle, mottled, with dark dust lanes
        vec3 n = normalize(vec3(0.55, 0.35, 0.76)); float bd = dot(d, n);
        vec2 bp = vec2(atan(d.z, d.x) * 2.2, bd * 7.0);
        float band = exp(-bd * bd / 0.035) * (0.55 + 0.6 * fbm(bp * 2.5 + 3.0)), lane = smoothstep(0.42, 0.7, fbm(bp * 4.0 + 11.0)) * exp(-bd * bd / 0.006);
        float mw = max(0.0, band - 0.5 * lane) * uMilky * smoothstep(0.0, 0.25, y);
        col += mix(vec3(0.42, 0.5, 0.75), vec3(0.95, 0.8, 0.62), fbm(bp * 3.0)) * mw * 0.6;
        float s = stars(d, 260.0, 0.982, 0.3) * 1.5 + stars(d, 520.0, 0.972, 0.26) * (0.8 + 2.5 * mw) + stars(d, 120.0, 0.993, 0.24) * 2.4;
        col += vec3(1.0, 0.95, 0.86) * s * uStars * smoothstep(0.0, 0.12, y);
        // clouds (night storm): boiling, lit by the flash; uTear opens them around uSun
        float sd = max(dot(d, uSun), 0.0);
        vec2 cp = d.xz / (max(y, 0.0) + 0.25) * 1.3; float c = fbm(cp + vec2(uT * 0.05, -uT * 0.035) + fbm(cp * 1.7 - uT * 0.07));
        float dens = smoothstep(0.38, 0.72, c) * uCloud * (1.0 - uTear * smoothstep(0.6, 0.97, sd + 0.25 * c));
        vec3 cc = uCloudCol * (0.55 + 0.7 * c) + vec3(0.75, 0.82, 1.0) * uFlash * c * 1.5;
        col = mix(col, cc, dens);
        col += uSunCol * uTear * (pow(sd, 8.0) * 0.5 + pow(sd, 60.0) * 1.6) * (0.4 + 0.6 * uCloud);   // light through the gap
        col = mix(col, uHazeCol * (0.7 + 0.5 * fbm(vec2(atan(d.z, d.x) * 6.0 + uT * 0.4, y * 9.0))), uHaze * smoothstep(0.55, -0.05, y));
        col += vec3(0.6, 0.66, 0.8) * uFlash * 0.2;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 24), m); mesh.renderOrder = -1; mesh.frustumCulled = false; mesh.layers.set(NOINK); parent.add(mesh);
  return u;
};
type SkyU = ReturnType<typeof nightSky>;

/** a lumpy rock (icosahedron pushed about by a seeded hash) */
const rock = (p: THREE.Object3D, at: V3, r: number, m: THREE.Material, seed: number, sq: V3 = [1, 0.8, 1]) => {
  const g = new THREE.IcosahedronGeometry(r, 2), pa = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  const hh = (n: number) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i); const k = 0.78 + 0.32 * hh(Math.round(v.x * 7) * 13 + Math.round(v.y * 7) * 7 + Math.round(v.z * 7)); v.multiplyScalar(k); pa.setXYZ(i, v.x * sq[0], v.y * sq[1], v.z * sq[2]); }
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, m); mesh.position.set(...at); mesh.castShadow = mesh.receiveShadow = true; p.add(mesh); return mesh;
};
/** a fog bank: soft sprites (NOINK) */
const fogTex = () => ctex("wFog", 256, 256, (g, r) => { for (let i = 0; i < 26; i++) { const x = 40 + r() * 176, y = 70 + r() * 116, rad = 30 + 70 * r(); const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); } });
const fogBank = (p: THREE.Object3D, n: number, c: V3, spread: V3, size: number, col: string, op: number, seed: number) => {
  const tex = fogTex(), out: THREE.Sprite[] = []; let s = seed;
  const rr = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let i = 0; i < n; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: col, transparent: true, opacity: op, depthWrite: false, fog: false }));
    sp.position.set(c[0] + (rr() - 0.5) * spread[0], c[1] + (rr() - 0.5) * spread[1], c[2] + (rr() - 0.5) * spread[2]); sp.scale.setScalar(size * (0.7 + 0.6 * rr())); sp.layers.set(NOINK); p.add(sp); out.push(sp);
  }
  return out;
};

export const buildWilds = (offset: V3): StorySet => {
  const root = new THREE.Group(); root.position.set(...offset);
  const area = (name: string) => { const g = new THREE.Group(); g.name = name; g.position.set(...WILDS_AREAS[name]); root.add(g); return g; };
  const rockM = mat("#ffffff", { map: rockTex() }), rockD = mat("#3a3632");

  // =============================== CLIFF ===============================
  const C = area("cliff"), skyC = nightSky(C);
  box(C, [-60, -80, -40], [0, 0, 40], rockM);
  for (let i = 0; i < 26; i++) { const z = -30 + i * 2.4; rock(C, [-0.4 + 0.5 * Math.sin(i * 2.1), -0.6 - 0.4 * Math.sin(i * 1.3), z], 0.8 + 0.6 * Math.abs(Math.sin(i * 0.7)), rockM, i); }   // the broken edge
  for (const [x, z, r0] of [[-3.5, -2.5, 0.7], [-2.6, 2.8, 0.5], [-6, 1.2, 1.0], [-1.2, -4.2, 0.6]] as [number, number, number][]) rock(C, [x, r0 * 0.3, z], r0, rockM, x * 7 + z);
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22, d = 160 + 90 * Math.abs(Math.sin(i * 1.9)), h = 60 + 50 * Math.abs(Math.sin(i * 2.7));    // far peaks across the valley
    const pk = new THREE.Mesh(new THREE.ConeGeometry(55 + 30 * Math.sin(i), h, 7), mat("#1a2236")); pk.position.set(Math.cos(a) * d, -70 + h / 2, Math.sin(a) * d); C.add(pk); }
  const cFog = fogBank(C, 40, [70, -45, 0], [140, 14, 160], 70, "#8fa4c8", 0.55, 11);
  const moonC = sun(C, [0, 0, 0], 20);

  // =============================== DUNES ===============================
  const D = area("dunes"), skyD = nightSky(D);
  { const g = new THREE.PlaneGeometry(700, 700, 280, 280); g.rotateX(-Math.PI / 2); const pa = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pa.count; i++) pa.setY(i, duneH(pa.getX(i), pa.getZ(i))); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat("#ffffff", { map: sandTex() })); m.receiveShadow = true; D.add(m); }
  // the paths: lines of small stones running out from the crossroads; a cairn at the centre
  { const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), mat("#6a5e50"), 900), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
    for (const a of WILDS.CROSS_DIRS) for (let s = 2.2; s < 90 && k < 896; s += 0.9) for (const side of [-0.85, 0.85]) {
      const x = WILDS.CROSS[0] + Math.cos(a) * s - Math.sin(a) * side, z = WILDS.CROSS[2] + Math.sin(a) * s + Math.cos(a) * side, sc = 0.7 + 0.6 * Math.abs(Math.sin(s * 3.1 + side));
      e.set(s, side * s, 0); q4.setFromEuler(e); m4.compose(new THREE.Vector3(x, duneH(x, z) + 0.04, z), q4, new THREE.Vector3(sc, sc * 0.6, sc)); stones.setMatrixAt(k++, m4); }
    stones.count = k; stones.castShadow = true; D.add(stones);
    const pathM = new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.18, depthWrite: false });   // the trodden path (darker sand)
    for (const a of WILDS.CROSS_DIRS) { const g = new THREE.PlaneGeometry(1.5, 88, 1, 60); g.rotateX(-Math.PI / 2); g.translate(0, 0, -44); g.rotateY(-a - Math.PI / 2);
      const pa = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) + WILDS.CROSS[0], z = pa.getZ(i) + WILDS.CROSS[2]; pa.setXYZ(i, x, duneH(x, z) + 0.03, z); }
      const pm = new THREE.Mesh(g, pathM); pm.layers.set(NOINK); D.add(pm); }
    const cx = WILDS.CROSS[0], cz = WILDS.CROSS[2], cy = duneH(cx, cz);
    for (let i = 0; i < 5; i++) rock(D, [cx + 0.05 * i, cy + 0.12 + i * 0.22, cz], 0.34 - 0.05 * i, rockM, 40 + i, [1, 0.55, 1]); }
  // the prayer mat (unrolls along +x from the top of the dune)
  const matG = new THREE.Group(); { const y0 = duneH(0, 0); matG.position.set(-0.55, y0 + 0.02, 0); D.add(matG);
    const rug = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.7), mat("#7a2a20", { map: ctex("wRug", 256, 128, (g) => { g.fillStyle = "#7a2a20"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#d8a84a"; g.lineWidth = 6; g.strokeRect(10, 10, 236, 108);
      g.beginPath(); g.moveTo(190, 20); g.lineTo(236, 64); g.lineTo(190, 108); g.stroke(); g.fillStyle = "#2a4a5a"; g.fillRect(24, 24, 150, 80); }) }));
    rug.position.x = 0.55; matG.add(rug); }
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 12), mat("#7a2a20")); roll.rotation.x = Math.PI / 2; D.add(roll);
  // the storm wall: a towering curtain of sand (its own shader), rolling toward +z
  const wallU = { uT: { value: 0 }, uFlash: { value: 0 }, uA: { value: 0 } };
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(900, 120, 1, 1), new THREE.ShaderMaterial({ uniforms: wallU, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uT, uFlash, uA; varying vec2 vU;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 w = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), w.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), w.x), w.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = p * 2.07 + 1.3; a *= 0.5; } return s; }
      void main(){ vec2 p = vec2(vU.x * 60.0, vU.y * 8.0); float b = fbm(p + vec2(uT * 0.2, -uT * 0.55) + fbm(p * 1.6 + uT * 0.3) * 1.4);
        float top = 0.82 + 0.14 * fbm(vec2(vU.x * 30.0 + uT * 0.1, 1.0)); float a = smoothstep(top, top - 0.25, vU.y) * smoothstep(0.25, 0.6, b + 0.35 * (1.0 - vU.y));
        vec3 c = mix(vec3(0.24, 0.19, 0.15), vec3(0.78, 0.62, 0.46), b * (0.6 + 0.4 * vU.y)) + vec3(0.5, 0.55, 0.7) * uFlash * b;
        gl_FragColor = vec4(c, a * uA); }` }));
  wall.layers.set(NOINK); wall.renderOrder = 2; D.add(wall);
  const dFog = fogBank(D, 30, [0, 3, 0], [160, 4, 160], 26, "#5a6a8a", 0.22, 23);
  const moonD = sun(D, [0, 0, 0], 30);
  const lampD = new THREE.PointLight("#ffb060", 0, 9, 1.6); D.add(lampD);           // warm fill on him (amber)

  // =============================== EARTH ===============================
  const E = area("earth"), skyE = nightSky(E);
  const earthM = mat("#ffffff", { map: crackTex() }); box(E, [-120, -0.2, -120], [120, 0, 120], earthM);
  for (let i = 0; i < 14; i++) { const a = i * 0.45, d = 60 + 30 * Math.sin(i * 1.7); rock(E, [Math.cos(a) * d, 2, Math.sin(a) * d - 30], 8 + 4 * Math.sin(i), rockD, 70 + i, [1.8, 0.6, 1]); }
  // the sprouts: two small leaves each, rising from the cracks (scaled by `grow`, each with its own delay)
  const NS = 1400, sprG = new THREE.ConeGeometry(0.035, 0.2, 4); sprG.translate(0, 0.1, 0);
  const sprouts = new THREE.InstancedMesh(sprG, mat("#3f7f36"), NS * 2), sprData: { x: number; z: number; d: number; a: number; s: number }[] = [];
  { let s = 91; const rr = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < NS; i++) { const r0 = i < 500 ? 0.2 + 3.5 * Math.sqrt(rr()) : 2 + 22 * Math.sqrt(rr()), a = rr() * Math.PI * 2; sprData.push({ x: Math.cos(a) * r0 + (i < 500 ? 0.0 : 0), z: Math.sin(a) * r0 + (i < 500 ? 2.5 : 0), d: 0.6 * rr(), a: rr() * 6.28, s: 0.7 + 0.8 * rr() }); } }
  sprouts.layers.set(NOINK); E.add(sprouts);
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.5, 60, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffbf70"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  ray.position.set(0.4, 28, -0.5); ray.rotation.z = 0.12; ray.layers.set(NOINK); E.add(ray);
  const sunE = sun(E, [0, 0, 0], 20), spotE = new THREE.PointLight("#ffb868", 0, 12, 1.4); spotE.position.set(0.6, 5, -0.3); E.add(spotE);

  // =============================== ALLEY ===============================
  const A = area("alley"), skyA = nightSky(A);
  const alleyM = mat("#ffffff", { map: stoneTex() }), wetM = mat("#2a2c30", { map: stoneTex() });
  box(A, [-1.4, -0.1, -24], [1.4, 0, 8], wetM);
  box(A, [-4, 0, -24], [-1.4, 8, 8], alleyM); box(A, [1.4, 0, -24], [4, 7, 8], alleyM);
  box(A, [-1.4, 0, -23], [-0.6, 7, -20], alleyM); box(A, [0.6, 0, -23], [1.4, 7, -20], alleyM); box(A, [-0.6, 2.25, -23], [0.6, 7, -20], alleyM);   // the end wall around the doorway
  const doorP = new THREE.Group(); doorP.position.set(-0.58, 0, WILDS.DOOR_Z - 0.06); A.add(doorP);
  box(doorP, [0, 0.02, -0.04], [1.15, 2.24, 0.04], mat("#3a2418"));
  for (const y of [0.5, 1.6]) box(doorP, [0.1, y, 0.04], [1.05, y + 0.06, 0.07], mat("#24160e"));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), glow("#ffc27a", 2.2)); inside.position.set(0, 1.15, -21.8); A.add(inside);
  const doorL = new THREE.PointLight("#ffb060", 0, 22, 1.2); doorL.position.set(0, 1.6, WILDS.DOOR_Z + 0.6); A.add(doorL);
  for (const [x, z] of [[-1.15, -6], [1.1, -11], [-1.1, -15]] as [number, number][]) box(A, [x - 0.25, 0, z - 0.3], [x + 0.25, 0.6, z + 0.3], mat("#3a2a1e"));
  for (const x of [-1.38, 1.38]) cyl(A, 0.05, 0.05, 7, mat("#2a2a2e"), [x, 3.5, -3 + x * 2], 8);
  const winA = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), glow("#5fa0b0", 0.5)); winA.position.set(1.39, 4.5, -8); winA.rotation.y = -Math.PI / 2; A.add(winA);
  const aFog = fogBank(A, 12, [0, 1.2, -12], [2.4, 1.6, 20], 4, "#8090b0", 0.2, 31);
  const moonA = sun(A, [0, 0, -8], 14);

  // =============================== MOUNTAIN ===============================
  const M = area("mountain"), skyM = nightSky(M);
  box(M, [-60, -0.2, -80], [60, 0, 30], mat("#ffffff", { map: rockTex() }));
  for (let i = 0; i < 24; i++) { const s = i % 2 ? 1 : -1, z = 14 - i * 2.6; rock(M, [s * (4.2 + 1.5 * Math.abs(Math.sin(i * 1.3))), 1.2, z], 2.6 + Math.abs(Math.sin(i * 2.2)) * 1.4, rockM, 100 + i, [0.9, 1.3, 1]); }
  for (let i = 0; i < 8; i++) { const a = -2.4 + i * 0.6, d = 140 + 40 * Math.sin(i * 2.1), h = 80 + 40 * Math.abs(Math.sin(i * 1.7)); const pk = new THREE.Mesh(new THREE.ConeGeometry(60, h, 6), mat("#1c2438")); pk.position.set(Math.cos(a) * d, h / 2 - 10, Math.sin(a) * d - 60); M.add(pk); }
  rock(M, WILDS.BOULDER, WILDS.BOULDER_R, rockM, 7, [1.05, 0.92, 1]);
  { const T0 = WILDS.TREE, bark = mat("#3a2a1e"), leaf = mat("#2e4a2a");
    cyl(M, 0.13, 0.2, 2.6, bark, [T0[0], 1.3, T0[2]], 8);
    const br = (a: V3, b: V3, r0: number) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = v.length(); const m = cyl(M, r0 * 0.6, r0, L, bark, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], 6); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
    br([T0[0], 2.4, T0[2]], [WILDS.FRUIT[0] + 0.1, WILDS.FRUIT[1] + 0.25, WILDS.FRUIT[2]], 0.07); br([T0[0], 2.5, T0[2]], [T0[0] + 0.9, 3.6, T0[2] - 0.4], 0.07); br([T0[0], 2.3, T0[2]], [T0[0] + 0.2, 3.9, T0[2] + 0.6], 0.08);
    for (const [x, y, z, r0] of [[T0[0], 3.7, T0[2], 0.9], [T0[0] + 0.8, 3.6, T0[2] - 0.4, 0.7], [WILDS.FRUIT[0] + 0.15, WILDS.FRUIT[1] + 0.45, WILDS.FRUIT[2], 0.55], [T0[0] + 0.2, 4.1, T0[2] + 0.6, 0.6]] as [number, number, number, number][]) rock(M, [x, y, z], r0, leaf, x * 3 + y, [1, 0.8, 1]);
    for (const [dx, dy, dz] of [[0, 0, 0], [0.16, 0.05, 0.12], [-0.1, 0.08, -0.12]] as V3[]) { const fr = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), mat("#e8862a")); fr.position.set(WILDS.FRUIT[0] + dx, WILDS.FRUIT[1] + dy, WILDS.FRUIT[2] + dz); M.add(fr); } }
  const mFog = fogBank(M, 24, [0, 2, -40], [60, 6, 50], 18, "#7088b0", 0.28, 41);
  const moonM = sun(M, [0, 0, -3], 14), warmM = new THREE.PointLight("#ffb060", 0, 10, 1.5); warmM.position.set(-2.5, 3.0, 4); M.add(warmM);
  const warmB = new THREE.PointLight("#ffb060", 4.0, 9, 1.3); warmB.position.set(1.6, 2.6, -3.6); M.add(warmB);

  // =============================== ROOM ===============================
  const O = area("room");
  const wallM = mat("#8a8478"), floorM = mat("#ffffff", { map: plankTex() }), WZ = WILDS.WINDOW_Z;
  box(O, [-3.2, -0.1, -3.2], [3.2, 0, 3], floorM);
  box(O, [-3.2, 0, WZ - 0.2], [-2.6, 2.9, WZ], wallM); box(O, [-1.0, 0, WZ - 0.2], [3.2, 2.9, WZ], wallM);                 // the back wall around the window
  box(O, [-2.6, 0, WZ - 0.2], [-1.0, 0.85, WZ], wallM); box(O, [-2.6, 2.45, WZ - 0.2], [-1.0, 2.9, WZ], wallM);
  box(O, [-3.4, 0, -3.2], [-3.2, 2.9, 3], wallM); box(O, [3.2, 0, -3.2], [3.4, 2.9, 3], wallM); box(O, [-3.4, 2.9, -3.2], [3.4, 3.0, 3], mat("#5a564e"));
  for (const [a, b] of [[[-2.65, 0.82, WZ - 0.24], [-0.95, 0.9, WZ + 0.06]], [[-1.84, 0.85, WZ - 0.1], [-1.76, 2.45, WZ - 0.04]]] as [V3, V3][]) box(O, a, b, mat("#3a3028"));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ color: "#0a1428", transparent: true, opacity: 0.42, depthWrite: false })); glass.position.set(-1.8, 1.65, WZ - 0.1); glass.layers.set(NOINK); glass.renderOrder = 3; O.add(glass);
  const cityP = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: cityNightTex(), fog: false })); cityP.position.set(-2, 3, -26); cityP.layers.set(NOINK); O.add(cityP);
  const D0 = WILDS.DESK; box(O, [D0[0] - 0.4, 0.74, D0[2] - 0.75], [D0[0] + 0.4, 0.79, D0[2] + 0.75], mat("#5a3e2a"));
  for (const [dx, dz] of [[-0.35, -0.7], [0.35, -0.7], [-0.35, 0.7], [0.35, 0.7]]) box(O, [D0[0] + dx - 0.03, 0, D0[2] + dz - 0.03], [D0[0] + dx + 0.03, 0.74, D0[2] + dz + 0.03], mat("#3a281c"));
  box(O, [D0[0] - 0.3, 0.79, D0[2] - 0.25], [D0[0] + 0.05, 0.81, D0[2] + 0.25], mat("#2a2c30"));                          // the laptop base
  const scr = box(O, [D0[0] + 0.05, 0.8, D0[2] - 0.25], [D0[0] + 0.08, 1.12, D0[2] + 0.25], glow("#9ec8ff", 1.3)); scr.rotation.z = 0.18;
  for (let i = 0; i < 4; i++) { const pp = box(O, [D0[0] - 0.35, 0.79 + i * 0.006, D0[2] + 0.3 + 0.03 * i], [D0[0] - 0.05, 0.795 + i * 0.006, D0[2] + 0.62], mat("#e8e2d4")); pp.rotation.y = 0.15 * i; }
  cyl(O, 0.05, 0.04, 0.1, mat("#c8b8a0"), [D0[0] - 0.2, 0.84, D0[2] - 0.55], 10);
  cyl(O, 0.08, 0.1, 0.03, mat("#2a2420"), [D0[0] + 0.25, 0.805, D0[2] - 0.6], 10); cyl(O, 0.012, 0.012, 0.42, mat("#2a2420"), [D0[0] + 0.25, 1.02, D0[2] - 0.6], 6);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.14, 14, 1, true), glow("#ffb060", 1.6)); shade.position.set(D0[0] + 0.18, 1.22, D0[2] - 0.6); shade.rotation.z = 0.5; O.add(shade);
  const lampO = new THREE.PointLight("#ffaa55", 0, 7, 1.4); lampO.position.set(D0[0] + 0.05, 1.12, D0[2] - 0.55); O.add(lampO);
  const scrL = new THREE.PointLight("#8fb8ff", 0, 3.5, 1.6); scrL.position.set(D0[0] - 0.3, 1.0, D0[2]); O.add(scrL);
  box(O, [D0[0] - 1.05, 0.44, D0[2] - 0.22], [D0[0] - 0.6, 0.48, D0[2] + 0.22], mat("#2a2420"));                         // the chair (seat; he sits on it)
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshBasicMaterial({ map: clockTex(), color: new THREE.Color("#c8c0b0") })); clock.position.set(1.4, 2.1, WZ + 0.01); O.add(clock);
  const phoneL = new THREE.PointLight("#9cc4ff", 0, 3.2, 1.5); O.add(phoneL);
  const moonO = sun(O, [-1.5, 0, -1.5], 6);
  const roomSky = new THREE.Mesh(new THREE.SphereGeometry(60, 16, 8), new THREE.MeshBasicMaterial({ color: "#060a14", side: THREE.BackSide, fog: false })); roomSky.layers.set(NOINK); O.add(roomSky);

  // ---------------- apply ----------------
  const areas: Record<string, THREE.Object3D> = { cliff: C, dunes: D, earth: E, alley: A, mountain: M, room: O };
  const look = (lit: V3, shade0: V3, fog: [string, number, number], cardGain = 0.85, lift: V3 = [0.012, 0.016, 0.03]): SetLook =>
    ({ lit, shade: shade0, lift, sat: 1.0, charTint: [lit[0] * 0.92, lit[1] * 0.94, lit[2] * 0.97], cardGain, cardPointK: 1.6, pointK: 1.4, grade: GRADE_NIGHT_AMBER, fog });
  const sky = (u: SkyU, t: number, top: string, hor: string, glow0: string, stars: number, milky: number, cloud = 0, tear = 0, haze = 0, flash = 0) => {
    u.uT.value = t; u.uTop.value.set(top); u.uHor.value.set(hor); u.uGlow.value.set(glow0); u.uStars.value = stars; u.uMilky.value = milky; u.uCloud.value = cloud; u.uTear.value = tear; u.uHaze.value = haze; u.uFlash.value = flash; };
  const moon = (s: ReturnType<typeof sun>, from: V3, col: string, k: number) => { s.setFrom(from); s.light.color.set(col); s.light.intensity = k; };
  const drift = (fs: THREE.Sprite[], t: number, k: number) => fs.forEach((s, i) => { s.material.rotation = 0.05 * Math.sin(t * 0.2 + i); s.position.x += 0; s.material.opacity = k * (0.75 + 0.25 * Math.sin(t * 0.3 + i * 1.7)); });
  const sm = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
  const apply = (state: string, t: number): SetLook => {
    const [name, a0, b0, c0, d0] = state.split(":"), n = (v?: string, d = 0) => (v === undefined || v === "" ? d : Number(v));
    for (const [k, g] of Object.entries(areas)) g.visible = k === name;
    if (name === "cliff") {
      sky(skyC, t, "#050a1e", "#1e2c52", "#3a2a2a", 1.0, 1.0); drift(cFog, t, 0.55);
      moon(moonC, [0.5, 0.6, 0.4], "#8fb0e0", 0.75);
      return look([0.55, 0.64, 0.86], [0.1, 0.13, 0.2], ["#16223c", 30, 420], 0.85);
    }
    if (name === "dunes") {
      const wl = n(a0), storm = n(b0), clear = n(c0), mt = n(d0);
      sky(skyD, t, clear > 0.5 ? "#040a20" : "#060b1c", clear > 0.5 ? "#1c2a50" : "#1e2a44", "#4a3020", 1.0 - 0.9 * storm, 1.0 - 0.95 * storm + 0.15 * clear, 0.85 * storm, 0, 0.8 * storm * (1 - clear), storm > 0.3 ? Math.max(0, Math.sin(t * 9.0) - 0.93) * 8 * storm : 0);
      wall.position.set(0, 20, 40 - 330 * (1 - wl)); wallU.uT.value = t; wallU.uA.value = sm(wl * 4) * (1 - clear); wallU.uFlash.value = skyD.uFlash.value;
      drift(dFog, t, 0.22 + 0.4 * storm);
      matG.scale.set(Math.max(0.001, mt), 1, 1); roll.visible = mt < 0.98; const y0 = duneH(0, 0); roll.position.set(-0.55 + 1.1 * mt, y0 + 0.07, 0);
      moon(moonD, [0.35, 0.55, 0.5], "#8fb0e0", 0.8 - 0.45 * storm);
      return look([0.6 - 0.15 * storm, 0.66 - 0.17 * storm, 0.86 - 0.25 * storm], [0.12, 0.13, 0.19], storm > 0.05 ? ["#3a3430", 6 + 30 * (1 - storm), 60 + 300 * (1 - storm)] : ["#1a2440", 40, 500], 0.85);
    }
    if (name === "earth") {
      const wet = n(a0), grow = n(b0), brk = n(c0);
      (earthM as THREE.MeshLambertMaterial).color.setScalar(1 - 0.5 * wet);
      let k = 0;
      sprData.forEach((s0) => { const g0 = sm((grow - s0.d) / 0.4) * s0.s;
        for (const side of [-1, 1]) { e4.set(side * 0.55, s0.a, 0); q4.setFromEuler(e4); v4.set(s0.x, 0, s0.z); s4.setScalar(Math.max(0.0001, g0)); m4.compose(v4, q4, s4); sprouts.setMatrixAt(k++, m4); } });
      sprouts.instanceMatrix.needsUpdate = true; sprouts.visible = grow > 0;
      (ray.material as THREE.MeshBasicMaterial).opacity = 0.22 * brk; spotE.intensity = 5 * brk;
      sky(skyE, t, "#060c1e", "#1c2844", "#3a2a22", 0.6 * brk, 0.4 * brk, 0.9 - 0.1 * brk, brk, 0, brk < 0.05 ? Math.max(0, Math.sin(t * 7.0) - 0.95) * 10 * (1 - grow) : 0);
      skyE.uSun.value.set(0.05, 0.9, -0.4).normalize();
      moon(sunE, [0.1, 0.9, -0.4], brk > 0.01 ? "#ffc080" : "#7f9cc8", 0.45 + 1.3 * brk);
      return look([0.55 + 0.6 * brk, 0.6 + 0.35 * brk, 0.8 - 0.1 * brk], [0.11, 0.12, 0.17], ["#1c2236", 20, 220], 0.85);
    }
    if (name === "alley") {
      const op = n(a0), k = sm(op);
      doorP.rotation.y = -1.7 * k; doorL.intensity = 9 * k; (inside.material as THREE.MeshBasicMaterial).color.set("#ffc27a").multiplyScalar(0.2 + 2.4 * k);
      sky(skyA, t, "#050a1c", "#1a2440", "#2a2020", 0.8, 0.5); drift(aFog, t, 0.2);
      moon(moonA, [-0.3, 0.8, 0.2], "#7f9cc8", 0.55);
      return look([0.55 + 0.4 * k, 0.6 + 0.2 * k, 0.8], [0.1, 0.12, 0.17], ["#141c30", 6, 60], 0.85);
    }
    if (name === "mountain") {
      sky(skyM, t, "#050a1e", "#1c2a4c", "#3a2a24", 1.0, 0.9); drift(mFog, t, 0.3);
      moon(moonM, [0.45, 0.65, 0.35], "#8fb0e0", 0.85); warmM.intensity = 2.2;
      return look([0.62, 0.68, 0.88], [0.12, 0.14, 0.2], ["#18223c", 25, 260], 0.85);
    }
    const lamp = n(a0, 1), ph = n(b0);                                                   // the room at 3 am
    lampO.intensity = 3.2 * lamp; (shade.material as THREE.MeshBasicMaterial).color.set("#ffb060").multiplyScalar(0.3 + 1.4 * lamp); scrL.intensity = 1.2 * lamp;
    phoneL.intensity = 1.3 * ph;
    moon(moonO, [-0.3, 0.5, -1], "#6a8ac0", 0.6);
    return look([0.5 + 0.25 * lamp, 0.52 + 0.14 * lamp, 0.68], [0.12, 0.12, 0.16], ["#0c1222", 8, 40], 0.85);
  };
  root.userData.phoneLight = phoneL;
  return { id: "wilds", root, offset, apply };
};
