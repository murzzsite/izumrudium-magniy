// 120 капсул: из горсти в 60 дней по две. Ортокамера в пикселях, позиции берутся из DOM-сетки.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('gl'), pin = canvas.parentElement;
const cells = [...document.querySelectorAll('#grid li')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  if (cells.length !== 60) throw new Error('grid');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3b5a2a, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-.6, .8, 1); scene.add(sun);
  const mesh = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(.5, 1.5, 8, 18),
    new THREE.MeshPhysicalMaterial({ color: 0x5c9c1c, roughness: .28, clearcoat: .7, clearcoatRoughness: .25 }), 120);
  mesh.frustumCulled = false; scene.add(mesh);

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = Array.from({ length: 120 }, () => ({ a: rnd() * Math.PI * 2, r: Math.sqrt(rnd()), h: rnd() - .5, rx: rnd() * 6.28, ry: rnd() * 6.28, rz: rnd() * 6.28, ph: rnd() * 6.28 }));
  let T = [], size = 10, heap = { x: 0, y: 0, rx: 0, ry: 0 };
  const measure = () => {
    const b = pin.getBoundingClientRect(), W = b.width, H = b.height;
    renderer.setSize(W, H, false);
    cam.right = W; cam.bottom = -H; cam.updateProjectionMatrix();
    const rects = cells.map(c => { const r = c.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, w: r.width, h: r.height }; });
    const c0 = rects[0];
    size = Math.max(5, Math.min(c0.w * .24, c0.h * .66 / 2.5));
    T = [];
    rects.forEach(r => [-1, 1].forEach(s => T.push({ x: r.x + s * size * .68, y: r.y + r.h * .08 })));
    const top = c0.y - c0.h / 2, bot = rects[59].y + c0.h / 2;
    heap = { x: W / 2, y: (top + bot) / 2, rx: Math.min(W * .32, 270), ry: Math.min((bot - top) * .42, 230) };
  };

  const o = new THREE.Object3D(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), eu = new THREE.Euler();
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const clamp = v => Math.min(1, Math.max(0, v));
  let cur = -1, visible = false, raf = 0;
  const draw = time => {
    const goal = window.__days ? window.__days.p : 1;
    cur = cur < 0 || reduce ? goal : cur + (goal - cur) * .16;
    const all = clamp((cur - .12) / .66), spin = reduce ? 0 : time * .00018 + cur * 3;
    for (let i = 0; i < 120; i++) {
      const p = P[i], day = i >> 1;
      const k = ease(clamp((all * 65 - day) / 5));
      const a = p.a + spin;
      const hx = heap.x + Math.cos(a) * p.r * heap.rx;
      const hy = heap.y + p.h * heap.ry * 1.5 + Math.sin(a) * p.r * heap.ry * .3 + (reduce ? 0 : Math.sin(time * .0011 + p.ph) * 5);
      const hz = Math.sin(a) * p.r * 200;
      const t = T[i], lift = Math.sin(k * Math.PI);
      o.position.set(hx + (t.x - hx) * k, -(hy + (t.y - hy) * k - lift * 60), hz * (1 - k) + lift * 220);
      q0.setFromEuler(eu.set(p.rx + spin, p.ry + spin * 1.4, p.rz)); q1.setFromEuler(eu.set(0, p.ph * (1 - k), 0));
      o.quaternion.copy(q0).slerp(q1, k);
      const big = Math.max(size * 1.4, 15);
      o.scale.setScalar(big + (size - big) * k);
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, cam);
  };
  const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && visible && !reduce && !document.hidden) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  document.documentElement.classList.remove('no-gl');
  const refresh = () => { measure(); draw(performance.now()); };
  refresh();
  new ResizeObserver(refresh).observe(pin);
  document.fonts && document.fonts.ready.then(refresh);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) { cur = -1; refresh(); start(); } else stop(); }).observe(pin);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  canvas.addEventListener('webglcontextlost', () => { stop(); document.documentElement.classList.add('no-gl'); });
} catch (e) {
  console.warn('3D недоступно, остаётся сетка', e);
  document.documentElement.classList.add('no-gl');
}
