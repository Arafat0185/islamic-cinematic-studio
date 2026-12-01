// Video 011 "Close Friends": what moves on top of the sets, per frame (all NOINK: no outlines, no camera collision).
//  snow     soft flakes drifting down round the camera (the forest, the train, the snowy road)
//  steam    thin wisps rising from the tea (the room)
//  motes    warm specks floating in the sunrise light
//  birds    a few small dark birds crossing the blue-hour sky over the rooftops
import * as THREE from "three";
import type { Frame, SetId } from "../../story/story";
import { SET_OFFSET } from "../../story/story";
import { NOINK } from "../../render/ink";
import { FRIENDS_AREAS, ROOM } from "../../sets/friends";
import { FPS, shotOf } from "./timeline";

const fract = (x: number) => x - Math.floor(x);
const hsh = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const softTex = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };

export const buildLife = (roots: Partial<Record<SetId, THREE.Object3D>>) => {
  const soft = softTex(), R = roots.friends!;
  const pts = (n: number, colour: string, size: number, additive: boolean, opacity = 1) => {
    const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: soft, color: new THREE.Color(colour), size, transparent: true, opacity, depthWrite: false, fog: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.layers.set(NOINK); R.add(p); return { p, pos, g, m };
  };
  const NS = 2600, snow = pts(NS, "#f4f2ff", 0.06, false, 0.9);
  const NT = 160, steam = pts(NT, "#fff4e8", 0.035, false, 0.22);
  const NM = 500, motes = pts(NM, "#ffd8a0", 0.035, true, 0.9);
  const birds = Array.from({ length: 6 }, () => { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#0c1022", side: THREE.DoubleSide, fog: false });
    const wing = (s: number) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, s * 0.5, 0, -0.08, s * 0.12, 0, 0.1], 3)); const w = new THREE.Mesh(geo, m); g.add(w); return w; };
    const L = wing(-1), Rw = wing(1); g.scale.setScalar(1.6); g.traverse((o) => o.layers.set(NOINK)); R.add(g); return { g, L, R: Rw }; });
  const off = new THREE.Vector3(...SET_OFFSET.friends), cp = new THREE.Vector3();

  const update = (fr: Frame, f: number) => {
    const t = f / FPS, kind = shotOf(f).kind, c = fr.plan.cam, area = fr.state.split(":")[0];
    cp.set(...c.pos).sub(off);
    // ---- snow round the camera ----
    snow.p.visible = area === "snow" || area === "night";
    if (snow.p.visible) {
      const span = kind === "pullBack" ? 26 : 22;
      for (let i = 0; i < NS; i++) {
        const sp = 0.5 + 0.5 * hsh(i + 0.3), y = cp.y + 7 - fract(hsh(i) + t * sp / 9) * 12;
        const x = cp.x + (hsh(i + 1) - 0.5) * span + 0.4 * Math.sin(t * 0.6 + i), z = cp.z - 1 - hsh(i + 2) * span + 0.3 * Math.cos(t * 0.5 + i * 0.7);
        snow.pos.set([x, y, z], i * 3);
      }
      snow.g.attributes.position.needsUpdate = true; snow.m.size = kind === "pullBack" ? 0.07 : 0.06;
    }
    // ---- steam from the tea ----
    steam.p.visible = area === "room";
    if (steam.p.visible) {
      const A = FRIENDS_AREAS.room, cups: [number, number][] = [[ROOM.CUP0[0], ROOM.CUP0[2]], [0.26, -0.1], [0.02, -0.27], [-0.24, -0.14], [-0.25, 0.13], [-0.02, 0.27]];
      for (let i = 0; i < NT; i++) { const [x0, z0] = cups[i % cups.length], life = fract(hsh(i) + t * 0.35), y = ROOM.TABLE_H + 0.09 + life * 0.32;
        steam.pos.set([A[0] + x0 + 0.03 * Math.sin(t * 1.3 + i + life * 5), y, A[2] + z0 + 0.02 * Math.cos(t * 1.1 + i)], i * 3); }
      steam.g.attributes.position.needsUpdate = true; steam.m.opacity = 0.2;
    }
    // ---- motes in the sunrise ----
    motes.p.visible = area === "sunrise";
    if (motes.p.visible) {
      for (let i = 0; i < NM; i++) { const x = cp.x + (hsh(i) - 0.5) * 10, y = cp.y - 1.5 + hsh(i + 1) * 4 + 0.2 * Math.sin(t * 0.4 + i), z = cp.z - 1 - hsh(i + 2) * 9;
        motes.pos.set([x + 0.15 * Math.sin(t * 0.3 + i * 1.3), y, z], i * 3); }
      motes.g.attributes.position.needsUpdate = true;
    }
    // ---- birds over the rooftops (blue hour) ----
    const birdsOn = kind === "roofGlide" || kind === "groupOrbit" || kind === "benchWide";
    birds.forEach((b, i) => { b.g.visible = birdsOn; if (!birdsOn) return;
      const A = area === "field" ? FRIENDS_AREAS.field : FRIENDS_AREAS.road, u = fract(t * 0.035 + i * 0.13);
      b.g.position.set(A[0] - 40 + 80 * u + 2 * i, 14 + 1.5 * i + Math.sin(t * 0.9 + i) * 0.5, A[2] - 25 - 3 * i);
      b.g.rotation.y = -Math.PI / 2; const fl = 0.8 * Math.sin(t * 8 + i * 1.7); b.L.rotation.z = fl; b.R.rotation.z = -fl; });
  };
  return { update };
};
