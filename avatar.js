// الأفاتار: موديل بشري مجهّز (rigged glTF) وبنحرّك عضمه مباشرة للإشارات.
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const MODEL_URL = './assets/michelle.glb';
const MODEL_FACING = 0; // الموديل بيبص ناحية الكاميرا

// اتجاه كل عضم في الوضع الأساسي (وضع الإيد تحت)، الإحداثيات عالمية:
// x = يمين/شمال، y = فوق/تحت، z = قدام/ورا (ناحية الكاميرا = +z)
const BASE = {
  Spine: { rot: [0.02, 0, 0] },
  Spine1: { rot: [0.02, 0, 0] },
  Spine2: { rot: [0.02, 0, 0] },
  Neck: { rot: [-0.03, 0, 0] },
  Head: { rot: [0, 0, 0] },
  LeftArm: { dir: [0.24, -0.95, 0.06] },
  LeftForeArm: { dir: [0.12, -0.95, 0.22] },
  RightArm: { dir: [-0.24, -0.95, 0.06] },
  RightForeArm: { dir: [-0.12, -0.95, 0.22] },
  LeftHand: { rot: [0, 0, 0] },
  RightHand: { rot: [0, 0, 0] },
};

const FIST = (side) => {
  const out = {};
  for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
    for (let i = 1; i <= 3; i++) {
      out[`${side}Hand${finger}${i}`] = { local: [0, 0, -1.15] };
    }
  }
  out[`${side}HandThumb1`] = { local: [0, -0.5, -0.5] };
  out[`${side}HandThumb2`] = { local: [0, 0, -0.6] };
  return out;
};

const OPEN = (side) => {
  const out = {};
  for (const finger of ['Index', 'Middle', 'Ring', 'Pinky']) {
    for (let i = 1; i <= 3; i++) {
      out[`${side}Hand${finger}${i}`] = { local: [0, 0, 0.06] };
    }
  }
  out[`${side}HandThumb1`] = { local: [0, 0.25, 0] };
  return out;
};

const THUMB = (side) => {
  const out = FIST(side);
  out[`${side}HandThumb1`] = { local: [0, 0.35, 0] };
  out[`${side}HandThumb2`] = { local: [0, 0, 0.1] };
  return out;
};

const pose = (over) => ({ ...BASE, ...over });

/** حركة قصيرة من إطارين أو تلاتة. */
const A = (...frames) => frames.map(([over, dur]) => ({ to: pose(over), dur }));

export const ANIMATIONS = {
  // أهلاً: إيد مرفوعة وبتلوّح
  hello: [
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.35] }, LeftForeArm: { dir: [0.15, 0.95, 0.25] }, Head: { rot: [0, -0.08, 0] }, ...OPEN('Left') }), dur: 420 },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.35] }, LeftForeArm: { dir: [0.4, 0.88, 0.2] }, LeftHand: { rot: [0, 0, 0.45] }, Head: { rot: [0, -0.08, 0] }, ...OPEN('Left') }), dur: 180 },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.35] }, LeftForeArm: { dir: [-0.1, 0.92, 0.35] }, LeftHand: { rot: [0, 0, -0.4] }, Head: { rot: [0, -0.08, 0] }, ...OPEN('Left') }), dur: 230 },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.35] }, LeftForeArm: { dir: [0.4, 0.88, 0.2] }, LeftHand: { rot: [0, 0, 0.45] }, Head: { rot: [0, -0.08, 0] }, ...OPEN('Left') }), dur: 230 },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.35] }, LeftForeArm: { dir: [-0.1, 0.92, 0.35] }, LeftHand: { rot: [0, 0, -0.4] }, Head: { rot: [0, -0.08, 0] }, ...OPEN('Left') }), dur: 230 },
  ],

  // إزيك؟: الإيدين قدام مفتوحة والراس مايلة
  howareyou: [
    {
      to: pose({
        LeftArm: { dir: [0.5, -0.5, 0.6] }, LeftForeArm: { dir: [0.3, 0.15, 0.95] },
        RightArm: { dir: [-0.5, -0.5, 0.6] }, RightForeArm: { dir: [-0.3, 0.15, 0.95] },
        Head: { rot: [-0.08, 0, 0.06] }, ...OPEN('Left'), ...OPEN('Right'),
      }),
      dur: 450,
    },
    {
      to: pose({
        LeftArm: { dir: [0.45, -0.45, 0.7] }, LeftForeArm: { dir: [0.2, 0.3, 0.9] },
        RightArm: { dir: [-0.45, -0.45, 0.7] }, RightForeArm: { dir: [-0.2, 0.3, 0.9] },
        Head: { rot: [-0.12, 0, 0.08] }, ...OPEN('Left'), ...OPEN('Right'),
      }),
      dur: 340,
    },
    {
      to: pose({
        LeftArm: { dir: [0.5, -0.5, 0.6] }, LeftForeArm: { dir: [0.3, 0.15, 0.95] },
        RightArm: { dir: [-0.5, -0.5, 0.6] }, RightForeArm: { dir: [-0.3, 0.15, 0.95] },
        Head: { rot: [-0.08, 0, 0.06] }, ...OPEN('Left'), ...OPEN('Right'),
      }),
      dur: 320,
    },
    { to: pose({}), dur: 420 },
  ],

  // شكرًا: الإيد للذقن وبعدين قدام
  thanks: [
    { to: pose({ RightArm: { dir: [-0.32, -0.5, 0.4] }, RightForeArm: { dir: [0.05, 0.7, 0.5] }, Head: { rot: [0.04, 0, 0] }, ...OPEN('Right') }), dur: 430 },
    { to: pose({ RightArm: { dir: [-0.42, -0.45, 0.6] }, RightForeArm: { dir: [-0.1, 0.15, 0.9] }, Head: { rot: [0.14, 0, 0] }, Spine2: { rot: [0.08, 0, 0] }, ...OPEN('Right') }), dur: 400 },
    { to: pose({ RightArm: { dir: [-0.42, -0.5, 0.55] }, RightForeArm: { dir: [-0.1, 0.05, 0.95] }, Head: { rot: [0.08, 0, 0] }, Spine2: { rot: [0.05, 0, 0] }, ...OPEN('Right') }), dur: 240 },
    { to: pose({}), dur: 420 },
  ],

  // آسف: قبضة على الصدر بتلفّ في دايرة
  sorry: [
    { to: pose({ RightArm: { dir: [-0.3, -0.55, 0.35] }, RightForeArm: { dir: [0.45, 0.35, 0.5] }, Head: { rot: [0.12, 0, 0] }, ...FIST('Right') }), dur: 420 },
    { to: pose({ RightArm: { dir: [-0.28, -0.5, 0.38] }, RightForeArm: { dir: [0.5, 0.45, 0.45] }, Head: { rot: [0.14, 0, 0] }, ...FIST('Right') }), dur: 240 },
    { to: pose({ RightArm: { dir: [-0.32, -0.6, 0.32] }, RightForeArm: { dir: [0.4, 0.25, 0.55] }, Head: { rot: [0.14, 0, 0] }, ...FIST('Right') }), dur: 240 },
    { to: pose({ RightArm: { dir: [-0.28, -0.5, 0.38] }, RightForeArm: { dir: [0.5, 0.45, 0.45] }, Head: { rot: [0.14, 0, 0] }, ...FIST('Right') }), dur: 240 },
    { to: pose({}), dur: 400 },
  ],

  // أيوه: قبضة بتوافق مع الراس
  yes: [
    { to: pose({ RightArm: { dir: [-0.35, -0.55, 0.35] }, RightForeArm: { dir: [0.1, 0.55, 0.55] }, ...FIST('Right') }), dur: 360 },
    { to: pose({ RightArm: { dir: [-0.35, -0.6, 0.32] }, RightForeArm: { dir: [0.1, 0.35, 0.6] }, Head: { rot: [0.12, 0, 0] }, ...FIST('Right') }), dur: 220 },
    { to: pose({ RightArm: { dir: [-0.35, -0.55, 0.35] }, RightForeArm: { dir: [0.1, 0.55, 0.55] }, ...FIST('Right') }), dur: 220 },
    { to: pose({ RightArm: { dir: [-0.35, -0.6, 0.32] }, RightForeArm: { dir: [0.1, 0.35, 0.6] }, Head: { rot: [0.12, 0, 0] }, ...FIST('Right') }), dur: 220 },
    { to: pose({}), dur: 380 },
  ],

  // لأ: كف مفتوح بيتحرك يمين وشمال
  no: [
    { to: pose({ RightArm: { dir: [-0.45, -0.35, 0.55] }, RightForeArm: { dir: [-0.25, 0.4, 0.75] }, ...OPEN('Right') }), dur: 360 },
    { to: pose({ RightArm: { dir: [-0.2, -0.3, 0.75] }, RightForeArm: { dir: [0.05, 0.4, 0.8] }, Head: { rot: [0, 0.16, 0] }, ...OPEN('Right') }), dur: 220 },
    { to: pose({ RightArm: { dir: [-0.6, -0.3, 0.4] }, RightForeArm: { dir: [-0.5, 0.4, 0.6] }, Head: { rot: [0, -0.16, 0] }, ...OPEN('Right') }), dur: 240 },
    { to: pose({ RightArm: { dir: [-0.2, -0.3, 0.75] }, RightForeArm: { dir: [0.05, 0.4, 0.8] }, Head: { rot: [0, 0.16, 0] }, ...OPEN('Right') }), dur: 240 },
    { to: pose({}), dur: 380 },
  ],

  // محتاج مساعدة: قبضة على كف وبيترفعوا
  help: [
    {
      to: pose({
        LeftArm: { dir: [0.45, -0.6, 0.45] }, LeftForeArm: { dir: [0.2, -0.1, 0.95] },
        RightArm: { dir: [-0.35, -0.6, 0.5] }, RightForeArm: { dir: [-0.05, 0.3, 0.85] },
        Head: { rot: [0.06, 0, 0] }, ...OPEN('Left'), ...FIST('Right'),
      }),
      dur: 430,
    },
    {
      to: pose({
        LeftArm: { dir: [0.4, -0.4, 0.55] }, LeftForeArm: { dir: [0.15, 0.25, 0.9] },
        RightArm: { dir: [-0.3, -0.4, 0.6] }, RightForeArm: { dir: [-0.05, 0.45, 0.8] },
        Head: { rot: [0.03, 0, 0] }, ...OPEN('Left'), ...FIST('Right'),
      }),
      dur: 320,
    },
    {
      to: pose({
        LeftArm: { dir: [0.45, -0.6, 0.45] }, LeftForeArm: { dir: [0.2, -0.1, 0.95] },
        RightArm: { dir: [-0.35, -0.6, 0.5] }, RightForeArm: { dir: [-0.05, 0.3, 0.85] },
        Head: { rot: [0.05, 0, 0] }, ...OPEN('Left'), ...FIST('Right'),
      }),
      dur: 320,
    },
    { to: pose({}), dur: 420 },
  ],

  // استنى لحظة: كفين قدام
  wait: [
    {
      to: pose({
        LeftArm: { dir: [0.45, -0.4, 0.65] }, LeftForeArm: { dir: [0.2, 0.45, 0.8] },
        RightArm: { dir: [-0.45, -0.4, 0.65] }, RightForeArm: { dir: [-0.2, 0.45, 0.8] },
        Head: { rot: [-0.05, 0, 0] }, ...OPEN('Left'), ...OPEN('Right'),
      }),
      dur: 400,
    },
    {
      to: pose({
        LeftArm: { dir: [0.4, -0.35, 0.75] }, LeftForeArm: { dir: [0.15, 0.55, 0.75] },
        RightArm: { dir: [-0.4, -0.35, 0.75] }, RightForeArm: { dir: [-0.15, 0.55, 0.75] },
        Head: { rot: [-0.07, 0, 0] }, ...OPEN('Left'), ...OPEN('Right'),
      }),
      dur: 300,
    },
    { to: pose({}), dur: 420 },
  ],

  // أنا أصم: الإيد تلمس الودن وبعدين البوق
  deaf: [
    { to: pose({ RightArm: { dir: [-0.3, -0.9, 0.1] }, RightForeArm: { dir: [0.25, 0.95, 0.0] }, RightHand: { rot: [0, 0, 0.2] }, Head: { rot: [0, 0.06, 0] }, ...OPEN('Right') }), dur: 440 },
    { to: pose({ RightArm: { dir: [-0.3, -0.9, 0.1] }, RightForeArm: { dir: [0.48, 0.83, 0.23] }, RightHand: { rot: [0, 0, 0.1] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }), dur: 380 },
    { to: pose({ RightArm: { dir: [-0.3, -0.9, 0.1] }, RightForeArm: { dir: [0.25, 0.95, 0.0] }, RightHand: { rot: [0, 0, 0.2] }, Head: { rot: [0, 0.06, 0] }, ...OPEN('Right') }), dur: 300 },
    { to: pose({ RightArm: { dir: [-0.3, -0.9, 0.1] }, RightForeArm: { dir: [0.48, 0.83, 0.23] }, RightHand: { rot: [0, 0, 0.1] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }), dur: 300 },
  ],

  // مع السلامة: إيدين مرفوعين
  bye: [
    {
      to: pose({
        LeftArm: { dir: [0.68, 0.6, 0.3] }, LeftForeArm: { dir: [0.35, 0.9, 0.15] },
        RightArm: { dir: [-0.68, 0.6, 0.3] }, RightForeArm: { dir: [-0.35, 0.9, 0.15] },
        Head: { rot: [-0.04, 0, 0] }, ...OPEN('Left'), ...OPEN('Right'),
      }),
      dur: 430,
    },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.3] }, LeftForeArm: { dir: [0.55, 0.8, 0.1] }, RightArm: { dir: [-0.68, 0.6, 0.3] }, RightForeArm: { dir: [-0.15, 0.95, 0.2] }, ...OPEN('Left'), ...OPEN('Right') }), dur: 250 },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.3] }, LeftForeArm: { dir: [0.15, 0.95, 0.2] }, RightArm: { dir: [-0.68, 0.6, 0.3] }, RightForeArm: { dir: [-0.55, 0.8, 0.1] }, ...OPEN('Left'), ...OPEN('Right') }), dur: 250 },
    { to: pose({ LeftArm: { dir: [0.68, 0.6, 0.3] }, LeftForeArm: { dir: [0.35, 0.9, 0.15] }, RightArm: { dir: [-0.68, 0.6, 0.3] }, RightForeArm: { dir: [-0.35, 0.9, 0.15] }, ...OPEN('Left'), ...OPEN('Right') }), dur: 220 },
    { to: pose({}), dur: 430 },
  ],

  // ================= كلمات مفردة =================
  ana: A(
    [{ RightArm: { dir: [-0.18, -0.82, 0.25] }, RightForeArm: { dir: [0.35, 0.45, 0.55] }, Head: { rot: [0.04, 0, 0] }, ...OPEN('Right') }, 300],
    [{ RightArm: { dir: [-0.16, -0.8, 0.28] }, RightForeArm: { dir: [0.3, 0.4, 0.62] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }, 260],
    [{ RightArm: { dir: [-0.18, -0.82, 0.25] }, RightForeArm: { dir: [0.35, 0.45, 0.55] }, Head: { rot: [0.04, 0, 0] }, ...OPEN('Right') }, 220]
  ),
  anta: A(
    [{ RightArm: { dir: [-0.22, -0.6, 0.7] }, RightForeArm: { dir: [0.02, -0.05, 0.99] }, Head: { rot: [0.02, 0, 0] }, ...OPEN('Right') }, 300],
    [{ RightArm: { dir: [-0.22, -0.62, 0.68] }, RightForeArm: { dir: [0.02, -0.18, 0.98] }, Head: { rot: [0.02, 0, 0] }, ...OPEN('Right') }, 240]
  ),
  eh: A(
    [{ LeftArm: { dir: [0.42, -0.55, 0.45] }, LeftForeArm: { dir: [0.15, 0.35, 0.8] }, RightArm: { dir: [-0.42, -0.55, 0.45] }, RightForeArm: { dir: [-0.15, 0.35, 0.8] }, Spine2: { rot: [0.03, 0, 0] }, Head: { rot: [0.03, 0.05, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 320],
    [{ LeftArm: { dir: [0.48, -0.45, 0.45] }, LeftForeArm: { dir: [0.2, 0.5, 0.75] }, RightArm: { dir: [-0.48, -0.45, 0.45] }, RightForeArm: { dir: [-0.2, 0.5, 0.75] }, Spine2: { rot: [0.05, 0, 0] }, Head: { rot: [0.06, 0.05, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 280]
  ),
  fein: A(
    [{ RightArm: { dir: [-0.4, -0.4, 0.45] }, RightForeArm: { dir: [-0.05, 0.9, 0.25] }, RightHand: { rot: [0, 0, 0.25] }, Head: { rot: [0.03, 0.05, 0] }, ...OPEN('Right') }, 320],
    [{ RightArm: { dir: [-0.4, -0.4, 0.45] }, RightForeArm: { dir: [-0.05, 0.9, 0.25] }, RightHand: { rot: [0, 0.3, -0.2] }, Head: { rot: [0.03, 0.05, 0] }, ...OPEN('Right') }, 260],
    [{ RightArm: { dir: [-0.4, -0.4, 0.45] }, RightForeArm: { dir: [-0.05, 0.9, 0.25] }, RightHand: { rot: [0, -0.3, 0.25] }, Head: { rot: [0.03, 0.05, 0] }, ...OPEN('Right') }, 260]
  ),
  ayez: A(
    [{ LeftArm: { dir: [0.35, -0.6, 0.55] }, LeftForeArm: { dir: [0.1, 0.1, 0.95] }, RightArm: { dir: [-0.35, -0.6, 0.55] }, RightForeArm: { dir: [-0.1, 0.1, 0.95] }, ...OPEN('Left'), ...OPEN('Right') }, 340],
    [{ LeftArm: { dir: [0.22, -0.75, 0.3] }, LeftForeArm: { dir: [-0.1, 0.35, 0.75] }, RightArm: { dir: [-0.22, -0.75, 0.3] }, RightForeArm: { dir: [0.1, 0.35, 0.75] }, Spine2: { rot: [0.05, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 340],
    [{ LeftArm: { dir: [0.35, -0.6, 0.55] }, LeftForeArm: { dir: [0.1, 0.1, 0.95] }, RightArm: { dir: [-0.35, -0.6, 0.55] }, RightForeArm: { dir: [-0.1, 0.1, 0.95] }, ...OPEN('Left'), ...OPEN('Right') }, 240]
  ),
  mesh: A(
    [{ RightArm: { dir: [-0.2, -0.65, 0.45] }, RightForeArm: { dir: [0.35, 0.35, 0.75] }, RightHand: { rot: [0, 0, 0.6] }, Head: { rot: [0, 0.04, 0] }, ...OPEN('Right') }, 320],
    [{ RightArm: { dir: [-0.55, -0.5, 0.4] }, RightForeArm: { dir: [-0.45, 0.3, 0.7] }, RightHand: { rot: [0, 0, 0.6] }, Head: { rot: [0, -0.05, 0] }, ...OPEN('Right') }, 280]
  ),
  kwayes: A(
    [{ RightArm: { dir: [-0.32, -0.6, 0.45] }, RightForeArm: { dir: [-0.02, 0.5, 0.6] }, RightHand: { rot: [0, 0, 0.2] }, Head: { rot: [0.03, 0, 0] }, ...THUMB('Right') }, 340],
    [{ RightArm: { dir: [-0.34, -0.55, 0.5] }, RightForeArm: { dir: [-0.02, 0.65, 0.55] }, RightHand: { rot: [0, 0, 0.2] }, Head: { rot: [0.05, 0, 0] }, ...THUMB('Right') }, 300]
  ),
  hader: A(
    [{ RightArm: { dir: [-0.5, -0.35, 0.35] }, RightForeArm: { dir: [0.1, 0.9, 0.25] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }, 320],
    [{ RightArm: { dir: [-0.5, -0.4, 0.32] }, RightForeArm: { dir: [0.1, 0.85, 0.3] }, Head: { rot: [0.14, 0, 0] }, ...OPEN('Right') }, 260],
    [{ RightArm: { dir: [-0.5, -0.35, 0.35] }, RightForeArm: { dir: [0.1, 0.9, 0.25] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }, 220]
  ),
  momken: A(
    [{ RightArm: { dir: [-0.35, -0.5, 0.6] }, RightForeArm: { dir: [0, 0.2, 0.95] }, RightHand: { rot: [0.3, 0, 0] }, Head: { rot: [0.02, 0.04, 0] }, ...OPEN('Right') }, 340],
    [{ RightArm: { dir: [-0.3, -0.45, 0.68] }, RightForeArm: { dir: [0, 0.3, 0.92] }, RightHand: { rot: [0.45, 0, 0] }, Head: { rot: [0.04, 0.04, 0] }, ...OPEN('Right') }, 300]
  ),
  esm: A(
    [{ RightArm: { dir: [-0.15, -0.8, 0.3] }, RightForeArm: { dir: [0.4, 0.4, 0.55] }, Head: { rot: [0.04, 0, 0] }, ...OPEN('Right') }, 300],
    [{ RightArm: { dir: [-0.13, -0.78, 0.34] }, RightForeArm: { dir: [0.3, 0.35, 0.65] }, Head: { rot: [0.06, 0, 0] }, ...OPEN('Right') }, 220],
    [{ RightArm: { dir: [-0.15, -0.8, 0.3] }, RightForeArm: { dir: [0.4, 0.4, 0.55] }, Head: { rot: [0.04, 0, 0] }, ...OPEN('Right') }, 220]
  ),
  moya: A(
    [{ RightArm: { dir: [-0.2, -0.7, 0.4] }, RightForeArm: { dir: [0.35, 0.75, 0.3] }, RightHand: { rot: [0, 0, 0.2] }, Head: { rot: [0.06, 0, 0] }, ...OPEN('Right') }, 340],
    [{ RightArm: { dir: [-0.18, -0.72, 0.42] }, RightForeArm: { dir: [0.25, 0.85, 0.25] }, RightHand: { rot: [0, 0, 0.1] }, Head: { rot: [0.1, 0, 0] }, ...OPEN('Right') }, 300]
  ),
  akl: A(
    [{ RightArm: { dir: [-0.2, -0.75, 0.35] }, RightForeArm: { dir: [0.3, 0.65, 0.4] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }, 300],
    [{ RightArm: { dir: [-0.18, -0.72, 0.4] }, RightForeArm: { dir: [0.22, 0.8, 0.3] }, Head: { rot: [0.09, 0, 0] }, ...OPEN('Right') }, 240],
    [{ RightArm: { dir: [-0.2, -0.75, 0.35] }, RightForeArm: { dir: [0.3, 0.65, 0.4] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Right') }, 220],
    [{ RightArm: { dir: [-0.18, -0.72, 0.4] }, RightForeArm: { dir: [0.22, 0.8, 0.3] }, Head: { rot: [0.09, 0, 0] }, ...OPEN('Right') }, 240]
  ),
  shoghl: A(
    [{ LeftArm: { dir: [0.35, -0.55, 0.6] }, LeftForeArm: { dir: [-0.3, 0.3, 0.85] }, RightArm: { dir: [-0.35, -0.55, 0.6] }, RightForeArm: { dir: [0.3, 0.3, 0.85] }, ...FIST('Left'), ...FIST('Right') }, 320],
    [{ LeftArm: { dir: [0.3, -0.5, 0.65] }, LeftForeArm: { dir: [-0.25, 0.4, 0.8] }, RightArm: { dir: [-0.3, -0.5, 0.65] }, RightForeArm: { dir: [0.25, 0.4, 0.8] }, ...FIST('Left'), ...FIST('Right') }, 260],
    [{ LeftArm: { dir: [0.35, -0.55, 0.6] }, LeftForeArm: { dir: [-0.3, 0.3, 0.85] }, RightArm: { dir: [-0.35, -0.55, 0.6] }, RightForeArm: { dir: [0.3, 0.3, 0.85] }, ...FIST('Left'), ...FIST('Right') }, 240]
  ),
  wa2t: A(
    [{ LeftArm: { dir: [0.25, -0.7, 0.5] }, LeftForeArm: { dir: [-0.35, 0.25, 0.8] }, RightArm: { dir: [-0.3, -0.6, 0.55] }, RightForeArm: { dir: [0.5, 0.35, 0.5] }, Head: { rot: [0.1, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 340],
    [{ LeftArm: { dir: [0.25, -0.7, 0.5] }, LeftForeArm: { dir: [-0.35, 0.25, 0.8] }, RightArm: { dir: [-0.28, -0.58, 0.58] }, RightForeArm: { dir: [0.45, 0.45, 0.5] }, Head: { rot: [0.12, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 280],
    [{ LeftArm: { dir: [0.25, -0.7, 0.5] }, LeftForeArm: { dir: [-0.35, 0.25, 0.8] }, RightArm: { dir: [-0.3, -0.6, 0.55] }, RightForeArm: { dir: [0.5, 0.35, 0.5] }, Head: { rot: [0.1, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 240]
  ),
  kbeer: A(
    [{ LeftArm: { dir: [0.5, -0.4, 0.5] }, LeftForeArm: { dir: [0.3, 0.35, 0.75] }, RightArm: { dir: [-0.5, -0.4, 0.5] }, RightForeArm: { dir: [-0.3, 0.35, 0.75] }, Head: { rot: [0.03, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 300],
    [{ LeftArm: { dir: [0.68, -0.2, 0.5] }, LeftForeArm: { dir: [0.45, 0.4, 0.65] }, RightArm: { dir: [-0.68, -0.2, 0.5] }, RightForeArm: { dir: [-0.45, 0.4, 0.65] }, Head: { rot: [0.06, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 320]
  ),
  soghayar: A(
    [{ LeftArm: { dir: [0.5, -0.4, 0.5] }, LeftForeArm: { dir: [0.3, 0.35, 0.75] }, RightArm: { dir: [-0.5, -0.4, 0.5] }, RightForeArm: { dir: [-0.3, 0.35, 0.75] }, ...OPEN('Left'), ...OPEN('Right') }, 300],
    [{ LeftArm: { dir: [0.22, -0.55, 0.6] }, LeftForeArm: { dir: [0.1, 0.45, 0.85] }, RightArm: { dir: [-0.22, -0.55, 0.6] }, RightForeArm: { dir: [-0.1, 0.45, 0.85] }, Head: { rot: [0.06, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 320]
  ),
  felous: A(
    [{ RightArm: { dir: [-0.3, -0.6, 0.5] }, RightForeArm: { dir: [0.1, 0.35, 0.85] }, RightHand: { rot: [0, 0, 0.3] }, ...OPEN('Right') }, 300],
    [{ RightArm: { dir: [-0.3, -0.6, 0.5] }, RightForeArm: { dir: [0.1, 0.45, 0.8] }, RightHand: { rot: [0, 0, -0.1] }, ...OPEN('Right') }, 240],
    [{ RightArm: { dir: [-0.3, -0.6, 0.5] }, RightForeArm: { dir: [0.1, 0.35, 0.85] }, RightHand: { rot: [0, 0, 0.3] }, ...OPEN('Right') }, 240]
  ),
  doctor: A(
    [{ LeftArm: { dir: [0.25, -0.7, 0.5] }, LeftForeArm: { dir: [-0.3, 0.25, 0.85] }, RightArm: { dir: [-0.3, -0.65, 0.5] }, RightForeArm: { dir: [0.55, 0.3, 0.45] }, Head: { rot: [0.12, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 340],
    [{ LeftArm: { dir: [0.25, -0.7, 0.5] }, LeftForeArm: { dir: [-0.3, 0.25, 0.85] }, RightArm: { dir: [-0.28, -0.62, 0.52] }, RightForeArm: { dir: [0.5, 0.4, 0.45] }, Head: { rot: [0.14, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 300]
  ),
  beit: A(
    [{ LeftArm: { dir: [0.3, -0.6, 0.55] }, LeftForeArm: { dir: [-0.35, 0.45, 0.7] }, RightArm: { dir: [-0.3, -0.6, 0.55] }, RightForeArm: { dir: [0.35, 0.45, 0.7] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 340],
    [{ LeftArm: { dir: [0.26, -0.62, 0.58] }, LeftForeArm: { dir: [-0.3, 0.5, 0.72] }, RightArm: { dir: [-0.26, -0.62, 0.58] }, RightForeArm: { dir: [0.3, 0.5, 0.72] }, Head: { rot: [0.08, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 300]
  ),
  shwaya: A(
    [{ LeftArm: { dir: [0.3, -0.5, 0.6] }, LeftForeArm: { dir: [0.1, 0.4, 0.85] }, RightArm: { dir: [-0.3, -0.5, 0.6] }, RightForeArm: { dir: [-0.1, 0.4, 0.85] }, ...OPEN('Left'), ...OPEN('Right') }, 300],
    [{ LeftArm: { dir: [0.18, -0.55, 0.65] }, LeftForeArm: { dir: [0.05, 0.5, 0.85] }, RightArm: { dir: [-0.18, -0.55, 0.65] }, RightForeArm: { dir: [-0.05, 0.5, 0.85] }, Head: { rot: [0.05, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 300]
  ),
  naharda: A(
    [{ LeftArm: { dir: [0.35, -0.55, 0.6] }, LeftForeArm: { dir: [0.1, 0.3, 0.9] }, RightArm: { dir: [-0.35, -0.55, 0.6] }, RightForeArm: { dir: [-0.1, 0.3, 0.9] }, ...OPEN('Left'), ...OPEN('Right') }, 300],
    [{ LeftArm: { dir: [0.35, -0.65, 0.55] }, LeftForeArm: { dir: [0.1, 0.05, 0.95] }, RightArm: { dir: [-0.35, -0.65, 0.55] }, RightForeArm: { dir: [-0.1, 0.05, 0.95] }, Head: { rot: [0.08, 0, 0] }, ...OPEN('Left'), ...OPEN('Right') }, 300]
  ),
  bokra: A(
    [{ RightArm: { dir: [-0.4, -0.5, 0.4] }, RightForeArm: { dir: [0.1, 0.6, 0.5] }, RightHand: { rot: [0, 0, 0.2] }, ...THUMB('Right') }, 320],
    [{ RightArm: { dir: [-0.35, -0.35, 0.55] }, RightForeArm: { dir: [-0.1, 0.2, 0.9] }, RightHand: { rot: [0, 0, 0.2] }, Head: { rot: [0.04, 0, 0] }, ...THUMB('Right') }, 320]
  ),

};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

const lerpPose = (a, b, e) => {
  const out = {};
  const names = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const name of names) {
    const pa = a[name] || {};
    const pb = b[name] || {};
    const entry = {};
    if (pa.dir || pb.dir) {
      const da = pa.dir || [0, -1, 0];
      const db = pb.dir || [0, -1, 0];
      entry.dir = [
        da[0] + (db[0] - da[0]) * e,
        da[1] + (db[1] - da[1]) * e,
        da[2] + (db[2] - da[2]) * e,
      ];
    }
    if (pa.rot || pb.rot) {
      const ra = pa.rot || [0, 0, 0];
      const rb = pb.rot || [0, 0, 0];
      entry.rot = [ra[0] + (rb[0] - ra[0]) * e, ra[1] + (rb[1] - ra[1]) * e, ra[2] + (rb[2] - ra[2]) * e];
    }
    if (pa.local || pb.local) {
      const la = pa.local || [0, 0, 0];
      const lb = pb.local || [0, 0, 0];
      entry.local = [la[0] + (lb[0] - la[0]) * e, la[1] + (lb[1] - la[1]) * e, la[2] + (lb[2] - la[2]) * e];
    }
    out[name] = entry;
  }
  return out;
};

/** طول الحركة بالمللي ثانية — بيستخدمه التطبيق عشان يربط كلمة بكلمة. */
export function animationDuration(id) {
  const anim = ANIMATIONS[id];
  if (!anim) return 0;
  return anim.reduce((sum, s) => sum + (s.dur || 0), 0);
}

export function createAvatar(canvas, options = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);

  scene.add(new THREE.HemisphereLight(0xdff2f5, 0x0b1c20, 1.1));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.4);
  key.position.set(1.6, 2.6, 2.4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9ad9ff, 0.7);
  fill.position.set(-2.4, 1.2, 1.6);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0x59e8ca, 1.2);
  rim.position.set(-1.0, 2.2, -2.4);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);

  let bones = {};
  let boneOrder = [];
  let rest = {};
  let ready = false;
  let current = {};
  let from = {};
  let step = null;
  let queue = [];
  let playing = false;
  let frozen = false;
  let elapsed = 0;
  const clock = new THREE.Clock();
  const tmpQ = new THREE.Quaternion();
  const tmpV = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();

  function frameCamera(w, h) {
    const aspect = w / h;
    const vFov = (camera.fov * Math.PI) / 180;
    const halfH = 0.66;
    const halfW = 0.5;
    const dV = halfH / Math.tan(vFov / 2);
    const dH = halfW / Math.tan(vFov / 2) / aspect;
    const d = Math.max(dV, dH);
    camera.position.set(0, 1.42, d);
    camera.lookAt(0, 1.36, 0);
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

  function applyPose(target) {
    if (!ready) return;
    for (const bone of boneOrder) {
      bone.quaternion.copy(rest[bone.userData.poseName]);
    }
    root.updateMatrixWorld(true);

    for (const bone of boneOrder) {
      const entry = target[bone.userData.poseName];
      if (!entry) continue;

      if (entry.local) {
        bone.quaternion.multiply(tmpQ.setFromEuler(new THREE.Euler(entry.local[0], entry.local[1], entry.local[2], 'XYZ')));
        bone.updateWorldMatrix(false, false);
        continue;
      }

      // اتجاه عالمي مطلوب للعضم
      let worldRot = null;
      if (entry.dir) {
        const child = bone.children.find((c) => c.isBone) || bone.children[0];
        if (child) {
          bone.updateWorldMatrix(true, false);
          child.updateWorldMatrix(false, false);
          tmpV.setFromMatrixPosition(bone.matrixWorld);
          tmpV2.setFromMatrixPosition(child.matrixWorld);
          const dirNow = tmpV2.sub(tmpV).normalize();
          const dirWant = new THREE.Vector3(entry.dir[0], entry.dir[1], entry.dir[2]).normalize();
          worldRot = new THREE.Quaternion().setFromUnitVectors(dirNow, dirWant);
        }
      }
      if (entry.rot) {
        const r = new THREE.Quaternion().setFromEuler(new THREE.Euler(entry.rot[0], entry.rot[1], entry.rot[2], 'XYZ'));
        worldRot = worldRot ? r.multiply(worldRot) : r;
      }
      if (!worldRot) continue;

      bone.parent.updateWorldMatrix(true, false);
      const parentQ = bone.parent.getWorldQuaternion(new THREE.Quaternion());
      // localDelta = parentQ⁻¹ * worldRot * parentQ
      const localDelta = parentQ.clone().invert().multiply(worldRot).multiply(parentQ);
      bone.quaternion.premultiply(localDelta);
      bone.updateWorldMatrix(false, false);
    }
    root.updateMatrixWorld(true);
  }

  function play(id) {
    const anim = ANIMATIONS[id];
    if (!anim) return false;
    if (!ready) {
      const last = anim[Math.floor(anim.length / 2)];
      pendingPose = last.to;
      return true;
    }
    queue = anim.map((s) => ({ to: s.to, dur: s.dur }));
    step = null;
    playing = true;
    frozen = false;
    return true;
  }

  let pendingPose = null;

  function showPose(target) {
    queue = [];
    step = null;
    playing = false;
    frozen = true;
    current = target;
    if (ready) applyPose(target);
    else pendingPose = target;
  }

  function tick() {
    const dt = Math.min(0.05, clock.getDelta());
    elapsed += dt;

    if (ready) {
      if (!step && queue.length) {
        step = queue.shift();
        from = current;
        step.t = 0;
      }
      if (step) {
        step.t += dt * 1000;
        const k = clamp(step.t / step.dur, 0, 1);
        const e = easeInOut(k);
        current = lerpPose(from, step.to, e);
        applyPose(current);
        if (k >= 1) {
          step = null;
          if (!queue.length) playing = false;
        }
      } else if (!playing && !frozen) {
        const t = elapsed;
        const idle = { ...BASE };
        idle.Spine2 = { rot: [0.02, 0, Math.sin(t * 0.5) * 0.02] };
        idle.Head = { rot: [Math.sin(t * 0.5) * 0.02, Math.sin(t * 0.33) * 0.06, 0] };
        idle.LeftArm = { dir: [0.24 + Math.sin(t * 0.9) * 0.01, -0.95, 0.06] };
        idle.RightArm = { dir: [-0.24 - Math.sin(t * 0.9) * 0.01, -0.95, 0.06] };
        current = idle;
        applyPose(current);
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  const loader = new GLTFLoader();
  loader.load(
    MODEL_URL,
    (gltf) => {
      const model = gltf.scene;
      model.rotation.y = MODEL_FACING;
      model.traverse((o) => {
        if (o.isMesh || o.isSkinnedMesh) {
          o.frustumCulled = false;
          if (o.material) {
            o.material.envMapIntensity = 0.6;
          }
        }
      });

      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const height = Math.max(0.1, box.max.y - box.min.y);
      const scale = 1.72 / height;
      model.scale.setScalar(scale);
      model.updateMatrixWorld(true);
      box.setFromObject(model);
      model.position.y -= box.min.y;

      root.add(model);
      root.updateMatrixWorld(true);

      model.traverse((o) => {
        if (o.isBone) {
          const name = o.name.replace(/^mixamorig:?/, '');
          o.userData.poseName = name;
          bones[name] = o;
        }
      });
      boneOrder = Object.values(bones).sort((a, b) => depth(a) - depth(b));
      for (const bone of boneOrder) rest[bone.userData.poseName] = bone.quaternion.clone();

      ready = true;
      current = pendingPose || BASE;
      applyPose(current);
      options.onReady?.();
    },
    undefined,
    () => {
      options.onError?.();
    }
  );

  function depth(bone) {
    let d = 0;
    let p = bone.parent;
    while (p) {
      d += 1;
      p = p.parent;
    }
    return d;
  }

  resize();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(canvas.parentElement);
  } else {
    window.addEventListener('resize', resize);
  }
  requestAnimationFrame(tick);

  return {
    play,
    resize,
    showPose,
    get ready() {
      return ready;
    },
    bones: () => bones,
  };
}
