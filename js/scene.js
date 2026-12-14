import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('blocks');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 15);

  const key = new THREE.DirectionalLight(0xffffff, 1.8); key.position.set(-6, 8, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fd0ea, 0.9); rim.position.set(7, -2, -4); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x0b2a2a, 0.5));

  try { await Promise.race([document.fonts.load('700 150px Fraunces'), new Promise(r => setTimeout(r, 1500))]); } catch (e) { /* fallback font */ }

  // alphabet block faces drawn on a canvas, like painted wooden toy blocks
  const face = (bg, edge, letter, ink) => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = edge; g.lineWidth = 14; g.beginPath();
    if (g.roundRect) g.roundRect(30, 30, 196, 196, 26); else g.rect(30, 30, 196, 196);
    g.stroke();
    if (letter) {
      g.fillStyle = ink; g.font = '700 150px Fraunces, Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(letter, 128, 140);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const blockMats = (bg, edge, ink, letters) => letters.map(l => new THREE.MeshPhysicalMaterial({
    map: face(bg, edge, l, ink), roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25,
  }));
  const glossy = (color, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, ...extra });

  const C = { coral: '#ff6b4a', butter: '#ffcf5c', sky: '#8fd0ea', teal: '#13857b', white: '#f6f3ee', mint: '#9ed3cb' };
  const group = new THREE.Group(); scene.add(group);
  const items = [];
  const add = (mesh, pos, rot, float = 0.22, spin = 0.12) => {
    mesh.position.set(...pos); mesh.rotation.set(...rot);
    mesh.userData = { base: new THREE.Vector3(...pos), rot: new THREE.Euler(...rot), ph: Math.random() * Math.PI * 2, float, spin, sp: 0.5 + Math.random() * 0.5 };
    group.add(mesh); items.push(mesh); return mesh;
  };
  const box = s => new RoundedBoxGeometry(s, s, s, 5, s * 0.14);

  // order of box faces: +x, -x, +y, -y, +z (front), -z
  add(new THREE.Mesh(box(1.9), blockMats(C.coral, '#ffb39f', '#ffffff', ['A', 'A', '1', '2', 'A', 'A'])), [-1.7, 1.25, 0.4], [0.18, 0.42, -0.08]);
  add(new THREE.Mesh(box(1.75), blockMats(C.butter, '#ffe7a6', '#7a5200', ['B', 'B', '3', '4', 'B', 'B'])), [0.55, -0.05, 0.9], [-0.12, -0.38, 0.1]);
  add(new THREE.Mesh(box(1.6), blockMats(C.sky, '#cdebf6', '#ffffff', ['A', 'A', '5', '6', 'A', 'A'])), [2.65, 1.55, -0.2], [0.25, -0.62, 0.14]);
  add(new THREE.Mesh(box(0.9), blockMats(C.white, '#e6e0d6', C.teal, ['', '', '', '', '+', ''])), [3.4, -1.55, 0.6], [0.5, 0.6, 0.2], 0.3, 0.3);
  add(new THREE.Mesh(box(0.7), blockMats(C.mint, '#d9f0ec', '#0b2a2a', ['', '', '', '', '', ''])), [-3.35, -0.85, -0.6], [0.6, 0.3, 0.4], 0.3, 0.35);
  // stacking rings and play balls
  add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.26, 32, 80), glossy(C.coral)), [-0.6, -2.05, -0.4], [1.1, 0.3, 0], 0.26, 0.25);
  add(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.22, 32, 80), glossy(C.butter)), [3.9, 0.35, -1.2], [0.4, 0.9, 0], 0.3, 0.3);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 48), glossy(C.teal)), [1.55, -2.1, 0.2], [0, 0, 0], 0.32, 0);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 40), glossy(C.white)), [-2.6, 2.75, -1.2], [0, 0, 0], 0.35, 0);
  add(new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.7, 12, 32), glossy(C.sky)), [0.9, 2.7, -1.6], [0.3, 0, 0.9], 0.28, 0.2);

  // soft contact shadow under the cluster
  const sh = document.createElement('canvas'); sh.width = sh.height = 128;
  const sg = sh.getContext('2d'); const grd = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.35)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.position.set(0.4, -3.3, -1); shadow.rotation.x = -Math.PI / 2.4; group.add(shadow);

  let narrow = false;
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    narrow = w < 760;
    const halfW = Math.tan(THREE.MathUtils.degToRad(17.5)) * 15 * camera.aspect;
    if (narrow) { group.scale.setScalar(Math.min(0.5, halfW / 4.4)); group.userData.base = new THREE.Vector3(-0.15, 2.45, 0); }
    else { group.scale.setScalar(Math.min(0.88, halfW / 9)); group.userData.base = new THREE.Vector3(Math.min(halfW * 0.55, 5.2), 0.35, 0); }
    group.position.copy(group.userData.base);
  }
  layout();
  new ResizeObserver(layout).observe(canvas);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  // entrance
  if (window.gsap && !reduce) items.forEach((m, i) => window.gsap.from(m.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 1.4, delay: 0.25 + i * 0.07, ease: 'elastic.out(1, 0.6)' }));

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    items.forEach(m => {
      const u = m.userData;
      m.position.y = u.base.y + Math.sin(t * u.sp + u.ph) * u.float;
      m.position.x = u.base.x + Math.cos(t * u.sp * 0.7 + u.ph) * u.float * 0.4;
      m.rotation.x = u.rot.x + Math.sin(t * 0.4 + u.ph) * u.spin;
      m.rotation.y = u.rot.y + t * u.spin * 0.35;
    });
    group.rotation.y = mouse.x * 0.5;
    group.rotation.x = mouse.y * 0.3;
    const sy = Math.min(scrollY, innerHeight * 1.2);
    group.position.y = group.userData.base.y + sy * 0.006;
    group.position.z = -sy * 0.004;
    renderer.render(scene, camera);
  }
  if (reduce) { frame(); return; }
  renderer.setAnimationLoop(() => { if (visible) frame(); });
}
start();
