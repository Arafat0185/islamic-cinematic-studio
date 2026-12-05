// Video 012 "Leave It To Time": what moves on top of the set, per frame (all NOINK: no outlines, no camera collision).
//  rain     streaks of rain round the camera (the motorway, the lay-by), thinning as the rain eases; lit amber by the
//           lamps at night, gold at dawn; a fine mist of splashes on the road
//  leaves   leaves falling from the lone tree while it sheds (the time-lapse)
//  motes    warm specks in the sunrise air (the masjid, dawn on the motorway)
//  birds    a few dawn birds crossing the sky over the masjid
import * as THREE from "three";
import type { Frame, SetId } from "../../story/story";
import { SET_OFFSET } from "../../story/story";
import { NOINK } from "../../render/ink";
import { PEACE_AREAS } from "../../sets/peace";
import { FPS, shotOf, rainAt, dawnAt } from "./timeline";

const fract = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const softTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };

export const buildLife = (roots: Partial<Record<SetId, THREE.Object3D>>) => {
  const soft = softTex(), R = roots.peace!;
  // rain: short line segments
  const NR = 5000, rp = new Float32Array(NR * 6), rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rm = new THREE.LineBasicMaterial({ color: new THREE.Color("#c8d4e8"), transparent: true, opacity: 0.4, depthWrite: false, fog: false });
  const rain = new THREE.LineSegments(rg, rm); rain.frustumCulled = false; rain.layers.set(NOINK); R.add(rain);
  const pts = (n: number, colour: string, size: number, additive: boolean, opacity = 1) => {
    const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color(colour), size, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.layers.set(NOINK); R.add(p); return { p, pos, g, m };
  };
  const NS = 900, splash = pts(NS, "#d8e0f0", 0.05, true, 0.5);
  const NL = 220, leaves = pts(NL, "#c8722a", 0.22, false, 0.95);
  const NM = 500, motes = pts(NM, "#ffd8a0", 0.035, true, 0.9);
  const birds = Array.from({ length: 7 }, () => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#2a1a22", side: THREE.DoubleSide, fog: false });
    const wing = (s: number) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, s * 0.5, 0, -0.08, s * 0.12, 0, 0.1], 3)); const w = new THREE.Mesh(geo, m); g.add(w); return w; };
    const L = wing(-1), Rw = wing(1); g.scale.setScalar(1.8); g.traverse((o) => o.layers.set(NOINK)); R.add(g); return { g, L, R: Rw }; });
  const off = new THREE.Vector3(...SET_OFFSET.peace), cp = new THREE.Vector3(), lk = new THREE.Vector3();

  const update = (fr: Frame, f: number) => {
    const t = f / FPS, kind = shotOf(f).kind, c = fr.plan.cam, area = fr.state.split("|")[0];
    cp.set(...c.pos).sub(off); lk.set(...c.look).sub(off);
    const fwd = lk.clone().sub(cp).normalize();
    const inside = ["backSeat", "hands1", "hands2", "hands3", "handsGrip", "wipers", "mirror", "goldGlass"].includes(kind);
    const rk = area === "road" || area === "layby" ? (area === "layby" ? 1 : rainAt(t)) : 0, dn = dawnAt(t);
    // ---- rain streaks in a box in front of the camera; they fall with a little drift back (the car's speed) ----
    rain.visible = rk > 0.02;
    if (rain.visible) {
      const n = Math.round(NR * Math.min(1, rk)), span = 16, len = 0.55, slant = area === "road" ? 0.35 : 0.08;
      for (let i = 0; i < NR; i++) {
        if (i >= n) { rp.fill(0, i * 6, i * 6 + 6); continue; }
        const d = (inside ? 1.5 : 0.6) + hsh(i + 2) * span, sx = (hsh(i + 1) - 0.5) * span * 1.1, y = cp.y + 6 - fract(hsh(i) + t * (1.1 + 0.4 * hsh(i + 5))) * 10;
        const x = cp.x + fwd.x * d + fwd.z * sx, z = cp.z + fwd.z * d - fwd.x * sx;
        rp.set([x, y, z, x, y + len, z + slant * len], i * 6);
      }
      rg.attributes.position.needsUpdate = true;
      rm.color.set(dn > 0.2 ? "#ffd8a8" : "#c8d0e0"); rm.opacity = 0.32 * Math.min(1, rk + 0.2);
    }
    // ---- splashes on the road near the camera ----
    splash.p.visible = rain.visible && cp.y < 8;
    if (splash.p.visible) {
      for (let i = 0; i < NS; i++) { const life = fract(hsh(i) + t * 2.2), x = cp.x + (hsh(i + 1) - 0.5) * 14 + fwd.x * 6, z = cp.z + (hsh(i + 2) - 0.5) * 14 + fwd.z * 6;
        splash.pos.set([x, 0.03 + 0.06 * life * (1 - life) * 4, z], i * 3); }
      splash.g.attributes.position.needsUpdate = true; splash.m.opacity = 0.45 * rk;
    }
    // ---- leaves falling from the lone tree (while it sheds) ----
    const sh = shotOf(f), u = (f - sh.from) / Math.max(1, sh.to - sh.from);
    leaves.p.visible = kind === "treeLapse" && u > 0.05 && u < 0.55;
    if (leaves.p.visible) {
      const A = PEACE_AREAS.tree;
      for (let i = 0; i < NL; i++) { const life = fract(hsh(i) + t * 0.5), y = 7.5 - life * 7.4, sw = Math.sin(t * 3 + i) * 0.4;
        leaves.pos.set([A[0] + (hsh(i + 1) - 0.5) * 9 + sw + life * 2.5, y, A[2] + (hsh(i + 2) - 0.5) * 7], i * 3); }
      leaves.g.attributes.position.needsUpdate = true; leaves.m.color.set(u < 0.25 ? "#a8822a" : "#c8622a");
    }
    // ---- motes in the sunrise ----
    motes.p.visible = area === "masjid" || (area === "road" && dn > 0.4);
    if (motes.p.visible) {
      for (let i = 0; i < NM; i++) { const x = cp.x + (hsh(i) - 0.5) * 10 + fwd.x * 5, y = cp.y - 1.5 + hsh(i + 1) * 4 + 0.2 * Math.sin(t * 0.4 + i), z = cp.z + (hsh(i + 2) - 0.5) * 10 + fwd.z * 5;
        motes.pos.set([x + 0.15 * Math.sin(t * 0.3 + i * 1.3), y, z], i * 3); }
      motes.g.attributes.position.needsUpdate = true; motes.m.opacity = area === "masjid" ? 0.9 : 0.5 * dn;
    }
    // ---- dawn birds ----
    const birdsOn = area === "masjid" || kind === "dawnDrone";
    birds.forEach((b, i) => { b.g.visible = birdsOn; if (!birdsOn) return;
      const A = area === "masjid" ? PEACE_AREAS.masjid : PEACE_AREAS.road, uu = fract(t * 0.03 + i * 0.11);
      b.g.position.set(A[0] - 50 + 100 * uu + 2.5 * i, 16 + 2 * i + Math.sin(t * 0.9 + i) * 0.6, A[2] - 40 - 4 * i);
      b.g.rotation.y = -Math.PI / 2; const fl = 0.8 * Math.sin(t * 8 + i * 1.7); b.L.rotation.z = fl; b.R.rotation.z = -fl; });
  };
  return { update };
};
