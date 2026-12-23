// الأفاتار ثلاثي الأبعاد: موديل بسيط مبني من أشكال هندسية + حركات إشارة مجهزة.
import * as THREE from './vendor/three.module.min.js';

const SKIN = 0xe3ae87;
const SHIRT = 0x2f8f86;
const SHIRT_DARK = 0x26766f;
const HAIR = 0x241b17;
const TROUSER = 0x16272c;

const REST = {
  rS: [0, 0, 0.14],
  rE: [-0.12, 0, 0],
  rW: [0, 0, 0],
  lS: [0, 0, -0.14],
  lE: [-0.12, 0, 0],
  lW: [0, 0, 0],
  head: [0, 0, 0],
  torso: [0, 0, 0],
};

const pose = (over) => ({ ...REST, ...over });

const waveSteps = (side, base, count, amp = 0.5) => {
  const steps = [];
  const key = side === 'r' ? 'rW' : 'lW';
  const dir = side === 'r' ? 1 : -1;
  for (let i = 0; i < count; i++) {
    steps.push({ to: pose({ ...base, [key]: [0, 0, dir * amp] }), dur: 150 });
    steps.push({ to: pose({ ...base, [key]: [0, 0, dir * -amp * 0.8] }), dur: 210 });
  }
  return steps;
};

export const ANIMATIONS = {
  // أهلاً: إيد يمين مرفوعة وبتلوّح
  hello: [
    { to: pose({ rS: [0, 0.08, 2.15], rE: [0, 0, 0.6], head: [0, 0.05, 0] }), dur: 380 },
    ...waveSteps('r', { rS: [0, 0.08, 2.15], rE: [0, 0, 0.6], head: [0, 0.05, 0] }, 3),
    { to: pose({ rS: [0, 0.08, 2.15], rE: [0, 0, 0.6], head: [0, 0.05, 0] }), dur: 150 },
    { to: pose({}), dur: 420 },
  ],

  // إزيك؟: الإيدين قدام والصدر مفتوح مع ميل الراس
  howareyou: [
    {
      to: pose({
        rS: [-0.95, 0.25, 0.2], rE: [-1.3, 0, 0],
        lS: [-0.95, -0.25, -0.2], lE: [-1.3, 0, 0],
        head: [-0.06, 0, 0.05],
      }),
      dur: 420,
    },
    {
      to: pose({
        rS: [-1.12, 0.22, 0.18], rE: [-1.1, 0, 0],
        lS: [-1.12, -0.22, -0.18], lE: [-1.1, 0, 0],
        head: [-0.1, 0, 0.06],
      }),
      dur: 320,
    },
    {
      to: pose({
        rS: [-0.95, 0.25, 0.2], rE: [-1.3, 0, 0],
        lS: [-0.95, -0.25, -0.2], lE: [-1.3, 0, 0],
        head: [-0.06, 0, 0.05],
      }),
      dur: 320,
    },
    { to: pose({}), dur: 400 },
  ],

  // شكرًا: الإيد للذقن وبعدين قدام مع انحناءة خفيفة
  thanks: [
    { to: pose({ rS: [-0.6, 0.1, 0.55], rE: [-2.1, 0, 0], head: [0.03, 0, 0] }), dur: 420 },
    {
      to: pose({
        rS: [-1.05, 0.06, 0.32], rE: [-0.9, 0, 0],
        torso: [0.1, 0, 0], head: [0.14, 0, 0],
      }),
      dur: 380,
    },
    { to: pose({ torso: [0.06, 0, 0], head: [0.08, 0, 0], rS: [-0.98, 0.06, 0.32], rE: [-0.95, 0, 0] }), dur: 220 },
    { to: pose({}), dur: 420 },
  ],

  // آسف: قبضة على الصدر بتلفّ في دايرة صغيرة
  sorry: [
    { to: pose({ rS: [-0.5, 0.14, 0.34], rE: [-2.15, 0, 0], head: [0.1, 0, 0] }), dur: 400 },
    { to: pose({ rS: [-0.5, 0.14, 0.34], rE: [-2.0, 0, 0.16], head: [0.12, 0, 0] }), dur: 220 },
    { to: pose({ rS: [-0.52, 0.14, 0.34], rE: [-2.22, 0, 0], head: [0.12, 0, 0] }), dur: 220 },
    { to: pose({ rS: [-0.5, 0.14, 0.34], rE: [-2.0, 0, -0.16], head: [0.12, 0, 0] }), dur: 220 },
    { to: pose({ rS: [-0.5, 0.14, 0.34], rE: [-2.15, 0, 0], head: [0.12, 0, 0] }), dur: 220 },
    { to: pose({}), dur: 400 },
  ],

  // أيوه: قبضة بتنزل وتطلع زي الراس ما بتوافق
  yes: [
    { to: pose({ rS: [-0.62, 0.08, 0.36], rE: [-1.95, 0, 0] }), dur: 340 },
    { to: pose({ rS: [-0.62, 0.08, 0.36], rE: [-1.55, 0, 0], head: [0.1, 0, 0] }), dur: 210 },
    { to: pose({ rS: [-0.62, 0.08, 0.36], rE: [-1.95, 0, 0], head: [0, 0, 0] }), dur: 210 },
    { to: pose({ rS: [-0.62, 0.08, 0.36], rE: [-1.55, 0, 0], head: [0.1, 0, 0] }), dur: 210 },
    { to: pose({ rS: [-0.62, 0.08, 0.36], rE: [-1.95, 0, 0], head: [0, 0, 0] }), dur: 210 },
    { to: pose({}), dur: 380 },
  ],

  // لأ: إيد مفتوحة بتتحرك يمين وشمال + راس بتنهي
  no: [
    { to: pose({ rS: [-0.85, 0.34, 0.34], rE: [-1.4, 0, 0] }), dur: 340 },
    { to: pose({ rS: [-0.85, -0.02, 0.34], rE: [-1.4, 0, 0], head: [0, 0.15, 0] }), dur: 200 },
    { to: pose({ rS: [-0.85, 0.34, 0.34], rE: [-1.4, 0, 0], head: [0, -0.15, 0] }), dur: 220 },
    { to: pose({ rS: [-0.85, -0.02, 0.34], rE: [-1.4, 0, 0], head: [0, 0.15, 0] }), dur: 220 },
    { to: pose({ rS: [-0.85, 0.18, 0.34], rE: [-1.4, 0, 0], head: [0, 0, 0] }), dur: 200 },
    { to: pose({}), dur: 380 },
  ],

  // محتاج مساعدة: قبضة على كف مفتوح وبيترفعوا سوا
  help: [
    {
      to: pose({
        lS: [-0.8, -0.2, -0.3], lE: [-1.5, 0, 0],
        rS: [-0.95, 0.16, 0.22], rE: [-1.8, 0, 0],
        head: [0.05, 0, 0],
      }),
      dur: 420,
    },
    {
      to: pose({
        lS: [-1.02, -0.2, -0.3], lE: [-1.3, 0, 0],
        rS: [-1.15, 0.16, 0.22], rE: [-1.55, 0, 0],
        head: [0.02, 0, 0],
      }),
      dur: 300,
    },
    {
      to: pose({
        lS: [-0.86, -0.2, -0.3], lE: [-1.45, 0, 0],
        rS: [-1.0, 0.16, 0.22], rE: [-1.72, 0, 0],
        head: [0.04, 0, 0],
      }),
      dur: 300,
    },
    { to: pose({}), dur: 400 },
  ],

  // استنى لحظة: كفين قدام بتدفع الهوا
  wait: [
    {
      to: pose({
        rS: [-0.95, 0.18, 0.3], rE: [-1.65, 0, 0],
        lS: [-0.95, -0.18, -0.3], lE: [-1.65, 0, 0],
        head: [-0.04, 0, 0],
      }),
      dur: 380,
    },
    {
      to: pose({
        rS: [-1.12, 0.16, 0.28], rE: [-1.45, 0, 0],
        lS: [-1.12, -0.16, -0.28], lE: [-1.45, 0, 0],
        head: [-0.06, 0, 0],
      }),
      dur: 280,
    },
    {
      to: pose({
        rS: [-0.98, 0.18, 0.3], rE: [-1.65, 0, 0],
        lS: [-0.98, -0.18, -0.3], lE: [-1.65, 0, 0],
        head: [-0.04, 0, 0],
      }),
      dur: 280,
    },
    { to: pose({}), dur: 400 },
  ],

  // أنا أصم: الإيد تلمس الودن وبعدين البوق وتنهي براسها
  deaf: [
    { to: pose({ rS: [-0.25, 0.35, 1.35], rE: [-2.35, 0, 0], head: [0, 0.06, 0] }), dur: 420 },
    { to: pose({ rS: [-0.55, 0.2, 0.5], rE: [-2.25, 0, 0], head: [0, 0.02, 0] }), dur: 340 },
    { to: pose({ rS: [-0.75, 0.12, 0.36], rE: [-1.85, 0, 0], head: [0, 0.15, 0] }), dur: 240 },
    { to: pose({ rS: [-0.75, 0.12, 0.36], rE: [-1.85, 0, 0], head: [0, -0.15, 0] }), dur: 240 },
    { to: pose({}), dur: 400 },
  ],

  // مع السلامة: إيدين مرفوعين وبيتلوّحوا
  bye: [
    {
      to: pose({
        rS: [0, 0.1, 2.15], rE: [0, 0, 0.55],
        lS: [0, -0.1, -2.15], lE: [0, 0, -0.55],
        head: [-0.04, 0, 0],
      }),
      dur: 420,
    },
    { to: pose({ rS: [0, 0.1, 2.15], rE: [0, 0, 0.8], lS: [0, -0.1, -2.15], lE: [0, 0, -0.3] }), dur: 240 },
    { to: pose({ rS: [0, 0.1, 2.15], rE: [0, 0, 0.3], lS: [0, -0.1, -2.15], lE: [0, 0, -0.8] }), dur: 240 },
    { to: pose({ rS: [0, 0.1, 2.15], rE: [0, 0, 0.8], lS: [0, -0.1, -2.15], lE: [0, 0, -0.3] }), dur: 240 },
    { to: pose({ rS: [0, 0.1, 2.15], rE: [0, 0, 0.55], lS: [0, -0.1, -2.15], lE: [0, 0, -0.55] }), dur: 200 },
    { to: pose({}), dur: 420 },
  ],
};

const JOINTS = ['rS', 'rE', 'rW', 'lS', 'lE', 'lW', 'head', 'torso'];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const clonePose = (p) => {
  const out = {};
  for (const k of JOINTS) out[k] = (p[k] || REST[k]).slice();
  return out;
};

function makeMaterials() {
  return {
    skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.78, metalness: 0.02 }),
    shirt: new THREE.MeshStandardMaterial({ color: SHIRT, roughness: 0.82, metalness: 0.02 }),
    shirtDark: new THREE.MeshStandardMaterial({ color: SHIRT_DARK, roughness: 0.85, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.92, metalness: 0 }),
    trouser: new THREE.MeshStandardMaterial({ color: TROUSER, roughness: 0.88, metalness: 0 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.35 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x8d4b45, roughness: 0.6 }),
  };
}

function buildCharacter(m) {
  const root = new THREE.Group();

  // جسم سفلي (بيبان جزء بسيط في الكادر)
  const hips = new THREE.Mesh(new THREE.CapsuleGeometry(0.128, 0.16, 8, 20), m.trouser);
  hips.position.y = 0.72;
  root.add(hips);

  const torso = new THREE.Group();
  torso.position.y = 1.15;
  root.add(torso);

  // قفص صدري مخروطي: كتف أعرض من الوسط
  const profile = [
    new THREE.Vector2(0.0, -0.385),
    new THREE.Vector2(0.05, -0.38),
    new THREE.Vector2(0.098, -0.35),
    new THREE.Vector2(0.118, -0.3),
    new THREE.Vector2(0.128, -0.16),
    new THREE.Vector2(0.136, 0.0),
    new THREE.Vector2(0.148, 0.13),
    new THREE.Vector2(0.152, 0.21),
    new THREE.Vector2(0.13, 0.26),
    new THREE.Vector2(0.075, 0.285),
    new THREE.Vector2(0.0, 0.29),
  ];
  const chest = new THREE.Mesh(new THREE.LatheGeometry(profile, 36), m.shirt);
  torso.add(chest);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.095, 0.05, 20), m.shirtDark);
  collar.position.y = 0.3;
  torso.add(collar);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.1, 16), m.skin);
  neck.position.y = 0.35;
  torso.add(neck);

  // الراس
  const head = new THREE.Group();
  head.position.y = 0.47;
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.124, 36, 26), m.skin);
  skull.scale.set(1.02, 1.02, 0.99);
  head.add(skull);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.131, 30, 22, 0, Math.PI * 2, 0, Math.PI * 0.46),
    m.hair
  );
  hair.position.set(0, 0.005, -0.007);
  hair.rotation.x = -0.12;
  head.add(hair);

  const earGeo = new THREE.SphereGeometry(0.026, 14, 12);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, m.skin);
    ear.position.set(sx * 0.12, -0.008, 0);
    ear.scale.set(0.5, 1, 0.75);
    head.add(ear);
  }

  const eyeGeo = new THREE.SphereGeometry(0.0155, 16, 12);
  const sparkGeo = new THREE.SphereGeometry(0.0045, 8, 6);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, m.eye);
    eye.position.set(sx * 0.044, 0.006, 0.112);
    eye.scale.set(1, 1.05, 0.6);
    head.add(eye);
    const spark = new THREE.Mesh(sparkGeo, m.white);
    spark.position.set(sx * 0.049, 0.014, 0.124);
    head.add(spark);
  }

  const browGeo = new THREE.BoxGeometry(0.04, 0.006, 0.01);
  for (const sx of [-1, 1]) {
    const brow = new THREE.Mesh(browGeo, m.hair);
    brow.position.set(sx * 0.044, 0.038, 0.112);
    brow.rotation.z = sx * -0.1;
    head.add(brow);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), m.skin);
  nose.position.set(0, -0.02, 0.119);
  nose.scale.set(0.9, 1, 0.9);
  head.add(nose);

  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0075, 10, 20, Math.PI * 0.85), m.mouth);
  mouth.position.set(0, -0.046, 0.107);
  mouth.rotation.z = Math.PI;
  head.add(mouth);

  // الذراعين
  const joints = { head, torso };

  const arm = (side) => {
    const s = side === 'r' ? 1 : -1;
    const shoulder = new THREE.Group();
    shoulder.position.set(s * 0.14, 0.24, 0);
    torso.add(shoulder);

    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.048, 20, 16), m.shirt);
    cap.scale.set(1, 1.05, 1);
    shoulder.add(cap);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.17, 8, 18), m.shirt);
    upper.position.y = -0.14;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.265;
    shoulder.add(elbow);

    const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), m.skin);
    elbow.add(elbowBall);

    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.15, 8, 18), m.skin);
    fore.position.y = -0.1;
    elbow.add(fore);

    const wrist = new THREE.Group();
    wrist.position.y = -0.215;
    elbow.add(wrist);

    const wristBall = new THREE.Mesh(new THREE.SphereGeometry(0.037, 14, 12), m.skin);
    wrist.add(wristBall);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.072, 0.034), m.skin);
    palm.position.y = -0.038;
    wrist.add(palm);

    const fingerGeo = new THREE.BoxGeometry(0.0135, 0.044, 0.027);
    for (let i = 0; i < 4; i++) {
      const finger = new THREE.Mesh(fingerGeo, m.skin);
      finger.position.set(-0.022 + i * 0.015, -0.092, 0.001);
      wrist.add(finger);
    }

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.032, 6, 10), m.skin);
    thumb.position.set(s * 0.036, -0.048, 0.005);
    thumb.rotation.z = s * 0.95;
    wrist.add(thumb);

    return { shoulder, elbow, wrist };
  };

  const right = arm('r');
  const left = arm('l');
  joints.rS = right.shoulder;
  joints.rE = right.elbow;
  joints.rW = right.wrist;
  joints.lS = left.shoulder;
  joints.lE = left.elbow;
  joints.lW = left.wrist;

  return { root, joints };
}

export function createAvatar(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);

  scene.add(new THREE.HemisphereLight(0xd6f2f4, 0x0b1c20, 1.2));

  const key = new THREE.DirectionalLight(0xfff2e2, 2.2);
  key.position.set(1.8, 2.8, 2.6);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x9ad9ff, 0.8);
  fill.position.set(-2.6, 1.4, 1.8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x59e8ca, 1.4);
  rim.position.set(-1.2, 2.4, -2.6);
  scene.add(rim);

  const materials = makeMaterials();
  const character = buildCharacter(materials);
  scene.add(character.root);

  const current = clonePose(REST);
  let from = clonePose(REST);
  let step = null;
  let elapsed = 0;
  let queue = [];
  let playing = false;
  let frozen = false;
  const clock = new THREE.Clock();

  function apply() {
    for (const key of JOINTS) {
      const joint = character.joints[key];
      if (!joint) continue;
      const v = current[key];
      joint.rotation.set(v[0], v[1], v[2]);
    }
  }

  function frameCamera(w, h) {
    const aspect = w / h;
    const vFov = (camera.fov * Math.PI) / 180;
    const halfH = 0.74; // نص ارتفاع الكادر المطلوب (من الوسط لتحت وفوق)
    const halfW = 0.56; // نص العرض المطلوب عشان الإيدين ما تتقطعش
    const dV = halfH / Math.tan(vFov / 2);
    const dH = halfW / Math.tan(vFov / 2) / aspect;
    const d = Math.max(dV, dH);
    camera.position.set(0, 1.36, d);
    camera.lookAt(0, 1.33, 0);
  }

  function resize() {
    const parent = canvas.parentElement;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    frameCamera(w, h);
    camera.updateProjectionMatrix();
  }

  function play(id) {
    const anim = ANIMATIONS[id];
    if (!anim) return false;
    queue = anim.map((s) => ({ to: clonePose(s.to), dur: s.dur }));
    step = null;
    playing = true;
    frozen = false;
    return true;
  }

  function showPose(target) {
    queue = [];
    step = null;
    playing = false;
    frozen = true;
    const p = clonePose(target);
    for (const key of JOINTS) current[key] = p[key].slice();
    apply();
  }

  function tick() {
    const dt = Math.min(0.05, clock.getDelta());
    elapsed += dt;

    if (!step && queue.length) {
      step = queue.shift();
      from = clonePose(current);
      step.t = 0;
    }

    if (step) {
      step.t += dt * 1000;
      const k = clamp(step.t / step.dur, 0, 1);
      const e = easeInOut(k);
      for (const key of JOINTS) {
        const a = from[key] || REST[key];
        const b = step.to[key] || REST[key];
        current[key] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
      }
      if (k >= 1) {
        step = null;
        if (!queue.length) playing = false;
      }
    } else if (!playing && !frozen) {
      // تنفّس وحركة خفيفة وقت السكون
      const t = elapsed;
      current.head = [Math.sin(t * 0.55) * 0.02, Math.sin(t * 0.37) * 0.05, 0];
      current.torso = [0, 0, Math.sin(t * 0.5) * 0.012];
      current.rS = [0, 0, REST.rS[2] + Math.sin(t * 0.9) * 0.015];
      current.lS = [0, 0, REST.lS[2] - Math.sin(t * 0.9) * 0.015];
      current.rE = REST.rE.slice();
      current.lE = REST.lE.slice();
    }

    apply();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  resize();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(canvas.parentElement);
  } else {
    window.addEventListener('resize', resize);
  }
  apply();
  requestAnimationFrame(tick);

  return { play, resize, showPose };
}
