// تواصل — التعرف على الإشارة في المتصفح: MediaPipe للـ landmarks + Random Forest في JS.
// مفيش سيرفر ومفيش رفع فيديو: كل حاجة بتشتغل على الجهاز.

import { loadForest } from './forest.js?v=20261223-2100';
import { normaliseFrame } from './normalisation.js?v=20261223-2100';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const POSE_MODEL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task';
const HAND_MODEL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export const VEC = 300;
export const POSE = 33;
export const HAND = 21;
export const CHUNKS = 10;       // نفس تقسيم التولكيت
export const WINDOW_MS = 2500;  // طول مقطع الإشارة
export const THRESHOLD = 0.35;  // قديم — سايبينه للتوافق بس، مش مستخدم في القرار
/* قرار القراءة: كلمة مش بتطلع غير لو الموديل واثق وكمان ثابت.
   أقل من ACCEPT_CONF أو الفرق عن التاني صغير = مفيش كلمة، بنطلب من المستخدم يقرّب. */
export const ACCEPT_CONF = 0.45;    // أقل من كده مفيش كلمة خالص — فوق الحالة اللي غلطت (٤١٪) ووسط توزيع الثقة الفعلي
export const ACCEPT_MARGIN = 0.15;  // لازم تكون الأولانية سابقة التانية بالفرق ده
export const CHUNK_AGREE = 0.6;     // ٦ من ١٠ مقاطع لازم يتفقوا على نفس الإشارة
export const NEAR_CONF = 0.30;      // بين ده و ACCEPT_CONF: بنعرض المرشحين بدل كلمة

/** ترتيب أعلى فئتين في متجه احتمالات. */
export function topTwo(scores) {
  let a = -1, b = -1;
  for (let i = 0; i < scores.length; i++) {
    if (a < 0 || scores[i] > scores[a]) { b = a; a = i; }
    else if (b < 0 || scores[i] > scores[b]) { b = i; }
  }
  return [a, b];
}

/**
 * قرار القراءة من احتمالات المقطع.
 * @param {Float32Array} scores  احتمالات الموديل على المقطع كله (٥٦ فئة)
 * @param {number[]} chunkTops  أعلى فئة لكل مقطع من العشرة
 * @returns {{action:'accept'|'near'|'none', classIndex:number, confidence:number, margin:number, agree:number, candidates:{classIndex:number,confidence:number}[]}}
 */
export function decideReading(scores, chunkTops) {
  const [first, second] = topTwo(scores);
  const confidence = scores[first] || 0;
  const margin = confidence - (second >= 0 ? scores[second] || 0 : 0);
  const agree = chunkTops.length ? chunkTops.filter((c) => c === first).length / chunkTops.length : 0;
  const candidates = [first, second]
    .filter((i) => i >= 0)
    .map((i) => ({ classIndex: i, confidence: scores[i] || 0 }));
  if (confidence >= ACCEPT_CONF && margin >= ACCEPT_MARGIN && agree >= CHUNK_AGREE) {
    return { action: 'accept', classIndex: first, confidence, margin, agree, candidates };
  }
  if (confidence >= NEAR_CONF) {
    return { action: 'near', classIndex: first, confidence, margin, agree, candidates };
  }
  return { action: 'none', classIndex: first, confidence, margin, agree, candidates };
}

/* ------------------------------------------------------------------ */
/* الموديل                                                             */
/* ------------------------------------------------------------------ */

export async function loadModel(url) {
  const forest = await loadForest(url);
  return {
    forest,
    nTrees: forest.nTrees,
    predictClip(segments) {
      const good = segments.filter(Boolean);
      if (!good.length) return { classIndex: 0, confidence: 0, scores: null };
      const acc = new Float32Array(forest.nClasses);
      for (const seg of good) {
        const p = forest.predictProba(seg);
        for (let i = 0; i < acc.length; i++) acc[i] += p[i];
      }
      let best = 0;
      for (let i = 0; i < acc.length; i++) {
        acc[i] /= good.length;
        if (acc[i] > acc[best]) best = i;
      }
      return { classIndex: best, confidence: acc[best], scores: acc };
    },
  };
}

export function compileModel(json) {
  const nClasses = json.classes.length;
  const trees = json.trees.map((t) => ({
    f: Int32Array.from(t.f),
    t: Float32Array.from(t.t),
    l: Int32Array.from(t.l),
    r: Int32Array.from(t.r),
    c: Int8Array.from(t.c),
  }));

  function treeVote(tree, x) {
    let node = 0;
    const f = tree.f, th = tree.t, l = tree.l, rr = tree.r;
    while (l[node] !== -1) node = x[f[node]] <= th[node] ? l[node] : rr[node];
    return tree.c[node];
  }

  /** متوسط احتمالات المقاطع، زي predict_proba().mean(axis=0) بالظبط. */
  function predictChunks(chunks) {
    const scores = new Float64Array(nClasses);
    for (const x of chunks) {
      for (const tree of trees) scores[treeVote(tree, x)] += 1;
    }
    let total = chunks.length * trees.length || 1;
    let best = 0;
    for (let i = 1; i < nClasses; i++) if (scores[i] > scores[best]) best = i;
    return { classIndex: best, confidence: scores[best] / total, scores };
  }

  return { predictChunks, nClasses };
}

/** تقسيم المواصفات الرسمية: ١٠ مقاطع متساوية بحدود floor (SPEC §3). */
export function chunkSegments(frames) {
  const T = frames.length;
  if (!T) return [];
  const out = [];
  for (let s = 0; s < CHUNKS; s++) {
    const a = Math.floor((s * T) / CHUNKS);
    const b = Math.max(a + 1, Math.floor(((s + 1) * T) / CHUNKS));
    const seg = frames.slice(a, b).filter(Boolean);
    if (!seg.length) continue;
    const mean = new Float32Array(VEC);
    for (const f of seg) for (let i = 0; i < VEC; i++) mean[i] += f[i];
    for (let i = 0; i < VEC; i++) mean[i] /= seg.length;
    out.push(mean);
  }
  return out;
}

/** متوسط المتجهات على ١٠ مقاطع — نفس chunk_means في السيرفر. */
export function chunkMeans(frames) {
  const n = frames.length;
  if (!n) return [];
  const size = Math.max(1, Math.floor(n / CHUNKS));
  const out = [];
  for (let start = 0; start < n; start += size) {
    const slice = frames.slice(start, start + size);
    const mean = new Float32Array(VEC);
    for (const f of slice) for (let i = 0; i < VEC; i++) mean[i] += f[i];
    for (let i = 0; i < VEC; i++) mean[i] /= slice.length;
    out.push(mean);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* الجلسة: كاميرا → landmarks → توقع                                   */
/* ------------------------------------------------------------------ */

let landmarkersPromise = null;

/** الموديلات بتتحمل مرة واحدة وبتفضل في الذاكرة لو الكاميرا اتقفلت واتفتحت تاني. */
function getLandmarkers(onStatus) {
  if (landmarkersPromise) return landmarkersPromise;
  landmarkersPromise = (async () => {
    const vision = await import(`${MP}/+esm`);
    const { FilesetResolver, PoseLandmarker, HandLandmarker } = vision;
    onStatus?.('بنجهّز الموديل…');
    const fileset = await FilesetResolver.forVisionTasks(`${MP}/wasm`);
  const make = async (Cls, modelAssetPath, extra) => {
    for (const delegate of ['GPU', 'CPU']) {
      try {
        return await Cls.createFromOptions(fileset, {
          baseOptions: { modelAssetPath, delegate },
          runningMode: 'VIDEO',
          ...extra,
        });
      } catch (e) {
        if (delegate === 'CPU') throw e;
      }
    }
    return null;
  };
    const pose = await make(PoseLandmarker, POSE_MODEL, { numPoses: 1 });
    const hands = await make(HandLandmarker, HAND_MODEL, { numHands: 2 });
    return { pose, hands };
  })().catch((err) => {
    landmarkersPromise = null;
    throw err;
  });
  return landmarkersPromise;
}

export async function createSignSession({ video, onStatus, onSign, onNear, onTick, onCoverage, blend }) {
  const { pose, hands } = await getLandmarkers(onStatus);

  let running = false;
  let frames = [];
  let windowStart = 0;
  let cooldownUntil = 0;
  let pendingRecord = null;

  function coverageOf(poseRes, handRes) {
    const p = poseRes.landmarks && poseRes.landmarks[0];
    const vis = (i) => !!(p && p[i] && (p[i].visibility === undefined || p[i].visibility > 0.5));
    const hands = (handRes.landmarks || []).length;
    const handPts = (handRes.landmarks || []).reduce((n, h) => n + h.length, 0);
    return {
      shoulders: vis(11) && vis(12),
      wrists: vis(15) || vis(16),
      hands,
      handPts,
      ok: vis(11) && vis(12) && hands > 0,
    };
  }

  function frameVector(poseRes, handRes) {
    const v = new Float32Array(VEC);
    const p = poseRes.landmarks && poseRes.landmarks[0];
    if (p) {
      for (let i = 0; i < p.length && i < POSE; i++) {
        v[i * 4] = p[i].x; v[i * 4 + 1] = p[i].y; v[i * 4 + 2] = p[i].z; v[i * 4 + 3] = p[i].visibility || 0;
      }
    }
    const hs = (handRes.landmarks || []).slice(0, 2);
    hs.forEach((hand, h) => {
      const base = (POSE + h * HAND) * 4;
      for (let i = 0; i < hand.length && i < HAND; i++) {
        v[base + i * 4] = hand[i].x; v[base + i * 4 + 1] = hand[i].y; v[base + i * 4 + 2] = hand[i].z; v[base + i * 4 + 3] = 0;
      }
    });
    return v;
  }

  function step() {
    if (!running) return;
    requestAnimationFrame(step);
    if (video.readyState < 2 || video.videoWidth === 0) return;
    const ts = performance.now();
    let pr = null, hr = null;
    try {
      pr = pose.detectForVideo(video, ts);
      hr = hands.detectForVideo(video, ts);
    } catch (e) {
      return;
    }
    const cover = coverageOf(pr, hr);
    const handBox = (() => {
      const hs = (hr && hr.landmarks) || [];
      if (!hs.length) return null;
      let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
      for (const h of hs) for (const p of h) {
        if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x;
        if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y;
      }
      return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
    })();
    frames.push({ v: frameVector(pr, hr), c: cover, hb: handBox, n: normaliseFrame(pr.landmarks?.[0] || [], hr.landmarks || [], false) });
    onTick?.({ frames: frames.length, cover, left: Math.max(0, WINDOW_MS - (ts - windowStart)) });
    if (ts - windowStart < WINDOW_MS) return;

    const captured = frames;
    frames = [];
    windowStart = ts;

    // وضع التعليم: بنرجّع المقطع بدل ما نتوقع
    if (pendingRecord) {
      const resolve = pendingRecord;
      pendingRecord = null;
      const n2 = captured.length || 1;
      const boxes = captured.map((f) => f.hb).filter(Boolean);
      const inFrame = boxes.filter((b) => b.x0 > 0.02 && b.y0 > 0.02 && b.x1 < 0.98 && b.y1 < 0.98).length;
      const sizes = boxes.map((b) => Math.max(b.w, b.h)).sort((a, b) => a - b);
      const median = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 0;
      const cov = {
        shoulders: captured.filter((f) => f.c.shoulders).length / n2,
        hands: captured.filter((f) => f.c.hands > 0).length / n2,
        handInFrame: inFrame / n2,
        handSize: median,
      };
      cov.reason = cov.shoulders < 0.6 ? 'shoulders'
        : cov.hands < 0.5 ? 'nohands'
        : cov.handInFrame < 0.6 ? 'edge'
        : median < 0.08 ? 'far'
        : null;
      cov.ok = cov.reason === null;
      resolve({ chunks: chunkMeans(captured.map((f) => f.v)), coverage: cov });
      return;
    }

    if (ts < cooldownUntil) return;

    // بنتأكد إن الكتفين والإيدين باينين قبل أي توقع
    const n = captured.length || 1;
    const poseFrac = captured.filter((f) => f.n).length / n;
    const handFrac = captured.filter((f) => f.c.hands > 0).length / n;
    const boxes = captured.map((f) => f.hb).filter(Boolean);
    const inFrame = boxes.filter((b) => b.x0 > 0.02 && b.y0 > 0.02 && b.x1 < 0.98 && b.y1 < 0.98).length;
    const handInFrame = boxes.length ? inFrame / n : 0;
    if (poseFrac < 0.5 || handFrac < 0.2) {
      onCoverage?.({ shoulders: poseFrac, hands: handFrac, ok: false });
      onStatus?.('قرّب إيدك شوية وخلّي كتفك وإيديك في الكادر.');
      return;
    }
    if (handInFrame < 0.5) {
      onCoverage?.({ shoulders: poseFrac, hands: handFrac, ok: false });
      onStatus?.('إيدك طالعة بره الكادر — خلّي كفك كله باين قدام الكاميرا.');
      return;
    }
    onCoverage?.({ shoulders: poseFrac, hands: handFrac, ok: true });

    const chunks = chunkSegments(captured.map((f) => f.n));
    if (!chunks.length) return;
    const out = session.predict(chunks);
    // ثبات داخل النافذة: كل مقطع لوحده بيرشّح إيه؟
    const chunkTops = chunks.map((c) => session.predict([c]).classIndex);
    // خلط مع الغابة الشخصية (لو اتدرّبت): بتزيد وزن الإشارات اللي اتعلّمت منه
    let scores = out.scores;
    if (typeof blend === 'function') {
      try { scores = blend(out.scores, chunkTops, chunks) || out.scores; } catch (e) { scores = out.scores; }
    }
    const d = decideReading(scores, chunkTops);
    if (d.action === 'accept') {
      cooldownUntil = ts + 3200;
      onSign?.({ classIndex: d.classIndex, confidence: d.confidence, chunks: chunks.length, frames: captured.length, means: chunks });
    } else if (d.action === 'near') {
      cooldownUntil = ts + 1400;
      onNear?.({ candidates: d.candidates, confidence: d.confidence, margin: d.margin, agree: d.agree });
    } else {
      onStatus?.('مش شايفة إشارة. قرّب إيدك وخلّي إيديك قدام الكاميرا.');
    }
  }

  const session = {
    predict: null,
    async start(model) {
      session.predict = (chunks) => model.predictChunks(chunks);
      running = true;
      frames = [];
      windowStart = performance.now();
      cooldownUntil = 0;
      onStatus?.('الكاميرا شغالة. إشير قدامها.');
      step();
    },
    stop() { running = false; pendingRecord = null; },
    /** بيسجّل مقطع واحد ٢.٥ ثانية ويرجّعه (لتعليم الإشارة). */
    record() {
      return new Promise((resolve) => {
        frames = [];
        windowStart = performance.now();
        pendingRecord = resolve;
      });
    },
    get running() { return running; },
  };
  return session;
}
