// Video 013 "The Strangers": what moves on top of the sets, per frame (all NOINK: no outlines, no camera collision).
//  rain     soft rain starting in the forest (the wind shot onward), lit cold by the moon
//  sparks   sparks rising from the campfire at night
//  motes    gold specks in the dawn air (the forest, the cold camp) and warm ones in the masjid's lamplight
//  birds    birds taking off from the path ahead at dawn (the "birds" shot), and a few crossing the sky later
import * as THREE from "three";
import type { Frame, SetId } from "../../story/story";
import { SET_OFFSET } from "../../story/story";
import { NOINK } from "../../render/ink";
import { STRANGERS_AREAS, pathX } from "../../sets/strangers";
import { FRIENDS_AREAS } from "../../sets/friends";
import { FPS, EV, shotOf, rainAt, windAt, dawnAt } from "./timeline";

const fract = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const softTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };

export const buildLife = (roots: Partial<Record<SetId, THREE.Object3D>>) => {
  const soft = softTex(), R = roots.strangers!, RF = roots.friends!;
  const NR = 3000, rp = new Float32Array(NR * 6), rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rm = new THREE.LineBasicMaterial({ color: new THREE.Color("#c8d0f0"), transparent: true, opacity: 0.35, depthWrite: false, fog: false });
  const rain = new THREE.LineSegments(rg, rm); rain.frustumCulled = false; rain.layers.set(NOINK); R.add(rain);
  const pts = (root: THREE.Object3D, n: number, colour: string, size: number, additive: boolean, opacity = 1) => {
    const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color(colour), size, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.layers.set(NOINK); root.add(p); return { p, pos, g, m };
  };
  const sparks = pts(R, 160, "#ffb060", 0.035, true, 1);
  const motes = pts(R, 600, "#ffd8a0", 0.03, true, 0.9);
  const lampMotes = pts(RF, 300, "#ffcf90", 0.025, true, 0.8);
  const birds = Array.from({ length: 9 }, () => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#2a1a22", side: THREE.DoubleSide, fog: false });
    const wing = (s: number) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, s * 0.5, 0, -0.08, s * 0.12, 0, 0.1], 3)); const w = new THREE.Mesh(geo, m); g.add(w); return w; };
    const L = wing(-1), Rw = wing(1); g.traverse((o) => o.layers.set(NOINK)); R.add(g); return { g, L, R: Rw }; });
  const off = new THREE.Vector3(...SET_OFFSET.strangers), cp = new THREE.Vector3(), lk = new THREE.Vector3();
  const FO = STRANGERS_AREAS.forest, CA = STRANGERS_AREAS.camp;

  const update = (fr: Frame, f: number) => {
    const t = f / FPS, kind = shotOf(f).kind, c = fr.plan.cam, area = fr.set === "strangers" ? fr.state.split("|")[0] : fr.state.split(":")[0];
    cp.set(...c.pos).sub(off); lk.set(...c.look).sub(off);
    const fwd = lk.clone().sub(cp).setY(0).normalize(), dn = dawnAt(t), rk = area === "forest" ? rainAt(t) : 0, wind = windAt(t);
    // ---- rain: streaks in a box round the camera, slanting with the wind ----
    rain.visible = fr.set === "strangers" && rk > 0.02;
    if (rain.visible) {
      const n = Math.round(NR * Math.min(1, rk)), span = 14, len = 0.5, slant = 0.12 + 0.3 * wind;
      for (let i = 0; i < NR; i++) {
        if (i >= n) { rp.fill(0, i * 6, i * 6 + 6); continue; }
        const d = 0.8 + hsh(i + 2) * span, sx = (hsh(i + 1) - 0.5) * span * 1.1, y = cp.y + 5 - fract(hsh(i) + t * (1.0 + 0.4 * hsh(i + 5))) * 9;
        const x = cp.x + fwd.x * d + fwd.z * sx, z = cp.z + fwd.z * d - fwd.x * sx;
        rp.set([x, y, z, x + slant * len, y + len, z], i * 6);
      }
      rg.attributes.position.needsUpdate = true; rm.opacity = 0.3 * Math.min(1, rk + 0.2);
    }
    // ---- sparks over the campfire (night) ----
    sparks.p.visible = fr.set === "strangers" && area === "camp" && fr.state.includes("fire=1");
    if (sparks.p.visible) {
      for (let i = 0; i < 160; i++) { const life = fract(hsh(i) + t * (0.5 + 0.4 * hsh(i + 3))), sw = 0.25 * Math.sin(t * 2 + i) * life;
        sparks.pos.set([CA[0] + (hsh(i + 1) - 0.5) * 0.4 + sw, 0.4 + life * 3.2, CA[2] + (hsh(i + 2) - 0.5) * 0.4 + 0.3 * life * Math.cos(i)], i * 3); }
      sparks.g.attributes.position.needsUpdate = true; sparks.m.opacity = 0.9;
    }
    // ---- gold motes at dawn ----
    motes.p.visible = fr.set === "strangers" && (area === "forest" || area === "camp") && dn > 0.3;
    if (motes.p.visible) {
      for (let i = 0; i < 600; i++) { const x = cp.x + (hsh(i) - 0.5) * 10 + fwd.x * 5, y = 0.3 + hsh(i + 1) * 4 + 0.2 * Math.sin(t * 0.4 + i), z = cp.z + (hsh(i + 2) - 0.5) * 10 + fwd.z * 5;
        motes.pos.set([x + 0.15 * Math.sin(t * 0.3 + i * 1.3), y, z], i * 3); }
      motes.g.attributes.position.needsUpdate = true; motes.m.opacity = 0.65 * Math.min(1, (dn - 0.3) * 2);
    }
    // ---- warm motes in the masjid ----
    lampMotes.p.visible = fr.set === "friends" && area === "masjid";
    if (lampMotes.p.visible) {
      const M = FRIENDS_AREAS.masjid;
      for (let i = 0; i < 300; i++) lampMotes.pos.set([M[0] + (hsh(i) - 0.5) * 8 + 0.1 * Math.sin(t * 0.3 + i), 0.4 + hsh(i + 1) * 3.4 + 0.12 * Math.sin(t * 0.25 + i * 2), M[2] - 7 + (hsh(i + 2) - 0.5) * 10], i * 3);
      lampMotes.g.attributes.position.needsUpdate = true;
    }
    // ---- birds: up off the path ahead in the "birds" shot; a few crossing the sky in the other dawn forest shots ----
    const up = EV.birdsUp as number, flock = kind === "birds", crossing = !flock && area === "forest" && dn > 0.45 && kind !== "tiltUp";
    birds.forEach((b, i) => {
      b.g.visible = fr.set === "strangers" && (flock || (crossing && i < 5)); if (!b.g.visible) return;
      if (flock) { const z0 = -73.5 - 1.2 * hsh(i), x0 = pathX(z0) + (hsh(i + 9) - 0.5) * 2.2, s = Math.max(0, t - up - 0.12 * i), lift = s * s * 1.6 + s * 1.2;
        b.g.position.set(FO[0] + x0 + (hsh(i + 4) - 0.5) * 3 * s, 0.08 + lift, FO[2] + z0 + 2.6 * s);
        b.g.rotation.set(0, Math.PI + (hsh(i + 2) - 0.5) * 0.8, 0); b.g.scale.setScalar(0.5);
        const fl = s > 0 ? 0.9 * Math.sin(t * 15 + i * 1.7) : 0; b.L.rotation.z = fl; b.R.rotation.z = -fl;
      } else { const uu = fract(t * 0.025 + i * 0.13);
        b.g.position.set(cp.x - 60 + 120 * uu + 3 * i, 18 + 2 * i + Math.sin(t * 0.9 + i) * 0.6, cp.z + 40 + 5 * i); b.g.rotation.set(0, -Math.PI / 2, 0); b.g.scale.setScalar(1.6);
        const fl = 0.8 * Math.sin(t * 8 + i * 1.7); b.L.rotation.z = fl; b.R.rotation.z = -fl; }
    });
  };
  return { update };
};
