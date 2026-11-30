// Video 010 "Live As You Wish": what moves on top of the sets, per frame (all NOINK: no outlines, no camera collision).
//  soil     clods falling from the shovels into the grave (the third hit), and falling past the lens on the drop
//  embers   rising from below in the fire, a few from the crack of light
//  rain     light rain round the camera at the lamp (part 2), catching the lamp's light
//  crows    a few dark birds crossing the grey sky over the graveyard
import * as THREE from "three";
import type { Frame, SetId } from "../../story/story";
import { SET_OFFSET } from "../../story/story";
import { NOINK } from "../../render/ink";
import { BURIAL_AREAS } from "../../sets/burial";
import { FPS, shotOf } from "./timeline";

const fract = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const softTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };

export const buildLife = (roots: Partial<Record<SetId, THREE.Object3D>>) => {
  const soft = softTex(), R = roots.burial!;
  const pts = (n: number, colour: string, size: number, additive: boolean, opacity = 1) => {
    const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color(colour), size, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.layers.set(NOINK); R.add(p); return { p, pos, g, m };
  };
  // soil clods (dark, normal blending) and embers (hot, additive)
  const soil = pts(700, "#2a1e16", 0.07, false, 0.95);
  const embers = pts(900, "#ffa040", 0.045, true);
  // rain at the lamp
  const NR = 1100, rp = new Float32Array(NR * 6), rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: new THREE.Color("#c8d4e6"), transparent: true, opacity: 0.38, depthWrite: false, fog: false })); rain.frustumCulled = false; rain.layers.set(NOINK); R.add(rain);
  // crows: small dark flapping shapes (two triangles each)
  const crows = Array.from({ length: 5 }, () => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#121214", side: THREE.DoubleSide, fog: false });
    const wing = (s: number) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, s * 0.5, 0, -0.1, s * 0.15, 0, 0.12], 3)); const w = new THREE.Mesh(geo, m); g.add(w); return w; };
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), m); body.scale.set(1, 0.6, 2.2); g.add(body);
    const L = wing(-1), Rw = wing(1); g.scale.setScalar(2.2); g.layers.set(NOINK); g.traverse((o) => o.layers.set(NOINK)); R.add(g); return { g, L, R: Rw }; });
  const off = new THREE.Vector3(...SET_OFFSET.burial), cp = new THREE.Vector3();
  const ga = BURIAL_AREAS.grave, la = BURIAL_AREAS.lamp;

  const update = (fr: Frame, f: number) => {
    const t = f / FPS, sh = shotOf(f), kind = sh.kind, tl = (f - sh.from) / FPS, c = fr.plan.cam, inG = fr.set === "burial" && fr.state.startsWith("grave");
    cp.set(...c.pos).sub(off);
    // ---- soil ----
    const soilOn = inG && (kind === "hitSoil" || kind === "graveDrop" || kind === "hitLower");
    soil.p.visible = soilOn;
    if (soilOn) {
      for (let i = 0; i < 700; i++) {
        if (kind === "graveDrop") { const y = cp.y + 3 - fract(hsh(i) + t * 1.4 + hsh(i + 3) * 0.3) * 9; soil.pos.set([ga[0] + (hsh(i + 1) - 0.5) * 1.0, y, ga[2] + (hsh(i + 2) - 0.5) * 0.9], i * 3); continue; }
        // shovel loads thrown in from the mound side: clods arc in and drop onto the shroud
        const load = i % 4, t0 = 0.12 + load * 0.16 + (kind === "hitLower" ? 1.0 : 0), u = (tl - t0) / 0.55;
        if (u < 0 || u > 1.2 || (kind === "hitLower" && i > 120)) { soil.pos.set([0, -1000, 0], i * 3); continue; }
        const x = (hsh(i) - 0.5) * 1.4, z0 = -0.9 - hsh(i + 1) * 0.3, z1 = (hsh(i + 2) - 0.5) * 0.5, uu = Math.min(1, u);
        const y = 0.9 + 0.5 * Math.sin(Math.PI * Math.min(uu, 0.35) / 0.7) - 2.8 * Math.max(0, uu - 0.2) * Math.max(0, uu - 0.2) * 2.5;
        soil.pos.set([ga[0] + x, ga[1] + Math.max(-1.55, y), ga[2] + z0 + (z1 - z0) * uu], i * 3);
      }
      soil.g.attributes.position.needsUpdate = true; soil.m.size = kind === "graveDrop" ? 0.05 : 0.07;
    }
    // ---- embers ----
    const fireK = inG ? Number(fr.state.split(":")[5]) : 0, crackK = inG ? Number(fr.state.split(":")[3]) : 0, eK = Math.max(fireK, 0.25 * crackK);
    embers.p.visible = eK > 0.02;
    if (embers.p.visible) {
      const n = Math.floor(900 * eK);
      for (let i = 0; i < 900; i++) {
        if (i >= n) { embers.pos.set([0, -1000, 0], i * 3); continue; }
        const sp = 0.8 + 1.6 * hsh(i + 0.4), life = fract(hsh(i) + t * sp / 3.2), y = -1.8 + life * 3.6;
        embers.pos.set([ga[0] + (hsh(i + 1) - 0.5) * 2.1 + 0.15 * Math.sin(t * 3 + i), ga[1] + y, ga[2] + (hsh(i + 2) - 0.5) * 0.95 + 0.1 * Math.sin(t * 2.3 + i * 0.7)], i * 3);
      }
      embers.g.attributes.position.needsUpdate = true; embers.m.opacity = 0.9;
    }
    // ---- rain at the lamp ----
    rain.visible = kind === "lampRain";
    if (rain.visible) {
      for (let i = 0; i < NR; i++) { const x = cp.x + (hsh(i) - 0.5) * 10, z = cp.z - 0.5 - hsh(i + 0.5) * 8, sp = 7 + 2 * hsh(i + 0.3), y = la[1] + 6 - fract(t * sp / 6 + hsh(i + 0.7)) * 6;
        rp.set([x, y, z, x - 0.04, y - 0.28, z], i * 6); }
      rg.attributes.position.needsUpdate = true;
    }
    // ---- crows over the graveyard (part 1 wide shots) ----
    const crowOn = inG && (kind === "skyCrash" || kind === "whirl" || kind === "crowd360" || kind === "whipFaces");
    crows.forEach((cr, i) => { cr.g.visible = crowOn; if (!crowOn) return;
      const u = fract(t * 0.05 + i * 0.21), x = ga[0] - 30 + 60 * u, y = 8 + 3 * i + Math.sin(t * 0.8 + i) * 0.6, z = ga[2] - 14 - 5 * i;
      cr.g.position.set(x, y, z); cr.g.rotation.y = -Math.PI / 2; const fl = 0.9 * Math.sin(t * 9 + i * 1.3); cr.L.rotation.z = fl; cr.R.rotation.z = -fl; });
  };
  return { update };
};
