"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const N = 110;
const SIZE = 10;

/** Nhiễu giá trị có hạt giống, để mỗi đỉnh luôn ra cùng một hình khối. */
function noise(seed: number) {
  const hash = (x: number, y: number) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const f = (t: number) => t * t * (3 - 2 * t);
    const u = f(x - xi), v = f(y - yi);
    const a = hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u;
    const b = hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u;
    return a * (1 - v) + b * v;
  };
}

function heights(seed: number, metres: number) {
  const n = noise(seed);
  const out = new Float32Array((N + 1) ** 2);
  let max = 0;
  for (let j = 0; j <= N; j++)
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * 2 - 1, y = (j / N) * 2 - 1;
      let r = 0, amp = 0.5, fr = 1.7;
      for (let o = 0; o < 6; o++) {
        r += (1 - Math.abs(n(x * fr + 40 + o * 9, y * fr + 40) * 2 - 1)) * amp;
        amp *= 0.48;
        fr *= 2.03;
      }
      const cone = Math.exp(-(x * x + y * y) * 2.4);
      const h = (r ** 1.6 * 0.75 + 0.12) * (0.28 + cone * 1.15);
      out[j * (N + 1) + i] = h;
      max = Math.max(max, h);
    }
  const scale = (metres / 3143) * 4.4;
  for (let k = 0; k < out.length; k++) out[k] = (out[k] / max) * scale;
  return out;
}

export default function Terrain({ metres, seed }: { metres: number; seed: number }) {
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<(m: number, s: number) => void>(null);

  useEffect(() => {
    const el = box.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // máy không có WebGL: phần chữ và danh sách đỉnh vẫn dùng được
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.append(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xa9cfe0, 0x12332d, 1.5));
    const sun = new THREE.DirectionalLight(0xffc56a, 4.2);
    sun.position.set(-6, 5, 3);
    scene.add(sun);

    const group = new THREE.Group();
    scene.add(group);
    const plane = new THREE.PlaneGeometry(SIZE, SIZE, N, N).rotateX(-Math.PI / 2);
    plane.setAttribute("color", new THREE.BufferAttribute(new Float32Array((N + 1) ** 2 * 3), 3));
    const top = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }));
    group.add(top);

    // Bốn mặt cắt bên
    const edge: number[] = [];
    const id = (i: number, j: number) => j * (N + 1) + i;
    for (let i = 0; i < N; i++) edge.push(id(i, N));
    for (let j = N; j > 0; j--) edge.push(id(N, j));
    for (let i = N; i > 0; i--) edge.push(id(i, 0));
    for (let j = 0; j <= N; j++) edge.push(id(0, j));
    const skirt = new THREE.BufferGeometry();
    skirt.setAttribute("position", new THREE.BufferAttribute(new Float32Array(edge.length * 6), 3));
    const idx: number[] = [];
    for (let k = 0; k < edge.length - 1; k++) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 2, k * 2 + 1, k * 2 + 3);
    skirt.setIndex(idx);
    const side = new THREE.Mesh(skirt, new THREE.MeshBasicMaterial({ color: 0x1d4a40, side: THREE.DoubleSide }));
    group.add(side);

    const pos = plane.getAttribute("position") as THREE.BufferAttribute;
    const col = plane.getAttribute("color") as THREE.BufferAttribute;
    const sp = skirt.getAttribute("position") as THREE.BufferAttribute;
    const low = new THREE.Color(0x2e6b4f), mid = new THREE.Color(0x8d8b5c), high = new THREE.Color(0xf6e7c4), c = new THREE.Color();
    let from = heights(seed, metres), to = from, t = 1;
    const cur = new Float32Array(from);
    const paint = () => {
      for (let k = 0; k < cur.length; k++) {
        pos.setY(k, cur[k]);
        const a = cur[k] / 4.4;
        if (a < 0.45) c.lerpColors(low, mid, a / 0.45);
        else c.lerpColors(mid, high, Math.min(1, (a - 0.45) / 0.4));
        col.setXYZ(k, c.r, c.g, c.b);
      }
      edge.forEach((k, n) => {
        sp.setXYZ(n * 2, pos.getX(k), cur[k], pos.getZ(k));
        sp.setXYZ(n * 2 + 1, pos.getX(k), -0.7, pos.getZ(k));
      });
      pos.needsUpdate = col.needsUpdate = sp.needsUpdate = true;
      plane.computeVertexNormals();
    };
    paint();
    plane.computeBoundingSphere();
    top.frustumCulled = side.frustumCulled = false;

    let rot = 0.6, vel = 0, drag = false, last = 0, visible = false, raf = 0, prev = 0;
    const frame = (now: number) => {
      const dt = Math.min(50, now - prev);
      prev = now;
      if (t < 1) {
        t = still ? 1 : Math.min(1, t + dt / 700);
        const e = 1 - (1 - t) ** 3;
        for (let k = 0; k < cur.length; k++) cur[k] = from[k] + (to[k] - from[k]) * e;
        paint();
      }
      if (!drag) {
        rot += vel + (still ? 0 : dt * 0.00012);
        vel *= 0.94;
      }
      group.rotation.y = rot;
      renderer.render(scene, camera);
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const dist = w / h < 1.1 ? 25 : 19;
      camera.position.set(0, dist * 0.42, dist);
      camera.lookAt(0, 1.3, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        prev = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);

    const down = (e: PointerEvent) => { drag = true; last = e.clientX; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      vel = (e.clientX - last) * 0.007;
      rot += vel;
      last = e.clientX;
    };
    const up = () => { drag = false; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    api.current = (m, s) => {
      from = new Float32Array(cur);
      to = heights(s, m);
      t = 0;
    };
    return () => {
      cancelAnimationFrame(raf);
      visible = false;
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      [plane, skirt, top.material, side.material].forEach((o) => o.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // Cảnh chỉ dựng một lần, đổi đỉnh đi qua api bên dưới.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { api.current?.(metres, seed); }, [metres, seed]);

  return <div ref={box} aria-hidden="true" className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing" />;
}
