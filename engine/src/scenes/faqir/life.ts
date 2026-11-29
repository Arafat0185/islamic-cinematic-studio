// Video 009 "The Poor One": what moves on top of the sets, per frame (all NOINK: no outlines, no camera collision).
//  rain        streaks falling round the camera (the rainy street, the cracked earth, the alley), slanting in the wind,
//              with small splashes flickering on the ground
//  sand        dust streaming sideways through the storm, thick as the wall arrives, settling afterwards
//  umbrella    ripped from his hand by the wind, tumbling away into the dark
//  star        a shooting star over the Milky Way at the end
//  phone       the phone's cold light placed at his hand
import * as THREE from "three";
import type { Frame, SetId } from "../../story/story";
import { SET_OFFSET } from "../../story/story";
import { NOINK } from "../../render/ink";
import { WILDS, duneH, WILDS_AREAS } from "../../sets/wilds";
import { FPS, EV, shotOf, W } from "./timeline";

const fract = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const softTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };

export const buildLife = (roots: Partial<Record<SetId, THREE.Object3D>>) => {
  const soft = softTex();
  // ---- rain (one per set that has rain) ----
  const NR = 1400;
  const mkRain = (parent: THREE.Object3D) => {
    const pos = new Float32Array(NR * 6), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: new THREE.Color("#a8c4e0"), transparent: true, opacity: 0.5, depthWrite: false, fog: false })); l.frustumCulled = false; l.layers.set(NOINK); parent.add(l);
    const sp = new Float32Array(120 * 3), sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const spl = new THREE.Points(sg, new THREE.PointsMaterial({ map: soft, color: new THREE.Color("#c8dcff"), size: 0.07, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); spl.frustumCulled = false; spl.layers.set(NOINK); parent.add(spl);
    return { l, pos, g, spl, sp, sg };
  };
  const rains: Partial<Record<SetId, ReturnType<typeof mkRain>>> = {};
  for (const id of ["city", "wilds", "hospital"] as SetId[]) if (roots[id]) rains[id] = mkRain(roots[id]!);
  // ---- blowing sand (dunes) ----
  const ND = 2600, dp = new Float32Array(ND * 3), dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dustM = new THREE.PointsMaterial({ map: soft, color: new THREE.Color("#a08870"), size: 0.09, transparent: true, opacity: 0.0, depthWrite: false, fog: false });
  const dust = new THREE.Points(dg, dustM); dust.frustumCulled = false; dust.layers.set(NOINK); roots.wilds?.add(dust);
  const puffs: THREE.Sprite[] = [];
  for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: "#6a5a4a", transparent: true, opacity: 0, depthWrite: false, fog: false })); s.layers.set(NOINK); roots.wilds?.add(s); puffs.push(s); }
  // ---- the umbrella ----
  const umb = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: "#14161c", side: THREE.DoubleSide });
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.28, 10, 1, true), m); canopy.position.y = 0.4; umb.add(canopy);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 6), new THREE.MeshBasicMaterial({ color: "#2a2a2a" })); umb.add(shaft);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 10, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a2a1e" })); hook.position.y = -0.43; umb.add(hook); }
  umb.traverse((o) => o.layers.set(NOINK)); umb.visible = false; roots.wilds?.add(umb);
  // ---- the shooting star ----
  const st = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: (() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 16; const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.92, "rgba(255,250,235,0.9)"); gr.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = gr; g.fillRect(0, 6, 256, 4); return new THREE.CanvasTexture(cv); })(),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  st.layers.set(NOINK); st.visible = false; roots.wilds?.add(st);
  const off = (id: SetId) => new THREE.Vector3(...SET_OFFSET[id]);
  const cp = new THREE.Vector3();

  const update = (fr: Frame, f: number) => {
    const t = f / FPS, kind = shotOf(f).kind, c = fr.plan.cam;
    // ---- rain ----
    const rainK: Record<string, number> = { mRain: 1, earthRain: 1, sprouts: 0.7, lightBreak: 0.25, doorOpen: 0.35, mHospital: 0 };
    for (const [id, R] of Object.entries(rains) as [SetId, ReturnType<typeof mkRain>][]) {
      const k = id === fr.set ? rainK[kind] ?? 0 : 0; R.l.visible = R.spl.visible = k > 0; if (k <= 0) continue;
      cp.set(...c.pos).sub(off(id)); const ground = id === "city" ? 0 : 0, slant = kind === "mRain" ? 0.25 : 0.12;
      const n = Math.floor(NR * k), len = kind === "earthRain" || kind === "sprouts" ? 0.32 : 0.55;
      for (let i = 0; i < NR; i++) {
        if (i >= n) { R.pos.fill(0, i * 6, i * 6 + 6); continue; }
        const x = cp.x + (hsh(i) - 0.5) * 16, z = cp.z + (hsh(i + 0.5) - 0.5) * 16, sp = 9 + 3 * hsh(i + 0.3), y = ground + 9 - fract(t * sp / 9 + hsh(i + 0.7)) * 9;
        R.pos.set([x, y, z, x - slant * len, y - len, z], i * 6); }
      R.g.attributes.position.needsUpdate = true; R.l.material.opacity = 0.42;
      for (let i = 0; i < 120; i++) { const j = i + Math.floor(t * 30) * 131; R.sp.set([cp.x + (hsh(j) - 0.5) * 9, ground + 0.02, cp.z - 1 - hsh(j + 0.2) * 7], i * 3); }
      R.sg.attributes.position.needsUpdate = true;
    }
    // ---- sand ----
    const storm = fr.set === "wilds" && fr.state.startsWith("dunes:") ? Number(fr.state.split(":")[2]) : 0;
    dust.visible = storm > 0.02; puffs.forEach((p) => (p.visible = storm > 0.02));
    if (storm > 0.02) {
      cp.set(...c.pos).sub(off("wilds"));
      for (let i = 0; i < ND; i++) { const sp = 6 + 8 * hsh(i + 0.1), span = 30, x = cp.x - span / 2 + fract(hsh(i) + t * sp / span) * span;
        dp.set([x, cp.y - 2 + hsh(i + 0.4) * 6 + 0.3 * Math.sin(t * 3 + i), cp.z - 14 + hsh(i + 0.8) * 16], i * 3); }
      dg.attributes.position.needsUpdate = true; dustM.opacity = 0.75 * Math.min(1, storm * 1.3);
      puffs.forEach((p, i) => { const sp = 4 + 4 * hsh(i + 2), x = cp.x - 20 + fract(hsh(i + 3) + t * sp / 40) * 40; p.position.set(x, cp.y - 1 + hsh(i + 5) * 5, cp.z - 6 - hsh(i + 6) * 20); p.scale.setScalar(5 + 6 * hsh(i + 7)); p.material.opacity = 0.35 * storm; });
    }
    // ---- the umbrella, ripped away ----
    const tu = t - EV.release; umb.visible = kind === "umbrellaGone" && tu >= 0;
    if (umb.visible) { const S0 = WILDS.STORM_P, base = new THREE.Vector3(...W("umbrellaGone", "dunes", [S0[0] + 0.15, duneH(S0[0], S0[2]) + 2.05, S0[2]])).sub(off("wilds"));
      umb.position.set(base.x + 5.5 * tu + 1.2 * tu * tu, base.y + 2.4 * tu - 0.35 * tu * tu, base.z - 3.0 * tu); umb.rotation.set(2.4 * tu, 0.7 * tu, 1.2 + 3.1 * tu); }
    // ---- the shooting star ----
    const ts = (t - 55.3) / 0.9; st.visible = kind === "stars" && ts > 0 && ts < 1;
    if (st.visible) { const a = new THREE.Vector3(...W("stars", "dunes", [-90, 210, -380])).sub(off("wilds")), dir = new THREE.Vector3(1, -0.35, 0.1).normalize();
      st.position.copy(a).addScaledVector(dir, 140 * ts); st.scale.set(60, 1.2, 1); st.lookAt(new THREE.Vector3(...c.pos).sub(off("wilds"))); st.rotation.z = -0.33;
      (st.material as THREE.MeshBasicMaterial).opacity = Math.sin(Math.PI * ts); }
    // ---- the phone's light at his hand ----
    const pl = roots.wilds?.userData.phoneLight as THREE.PointLight | undefined;
    if (pl && kind === "phone") pl.position.set(0.62, 1.32, -1.25);
    void WILDS_AREAS;
  };
  return { update };
};
