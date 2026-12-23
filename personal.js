import { normaliseFrame, N_SEGMENTS } from './normalisation.js?v=20261223-2050';

// تواصل — تعلّم إشاراتك: بنخزّن متجهات الـ landmarks بتاعتك انت، على الجهاز بس.
// مفيش فيديو ومفيش رفع: أرقام بس في localStorage.

const KEY = 'tawasul.samples.v2';
const VEC = 300;
const POSE = 33;

/**
 * تطبيع بالمرجع الرسمي (normalisation.js) — نفس اللي الموديل اتدرب عليه.
 * المدخل هنا متجه مسطح ٣٠٠ رقم، فبنفكّه لـ pose + hands وبعدين ننادي المرجع.
 * لو الجسم مش مفهوم، المرجع بيرجّع null والفريم بيتشال (مش بيتصفّر).
 */
export function normalise(vec) {
  if (!vec) return null;
  const pose = [];
  for (let i = 0; i < 33; i++) {
    pose.push({ x: vec[i * 4], y: vec[i * 4 + 1], z: vec[i * 4 + 2], visibility: vec[i * 4 + 3] });
  }
  const hands = [];
  for (let h = 0; h < 2; h++) {
    const base = (33 + h * 21) * 4;
    const arr = [];
    let any = false;
    for (let i = 0; i < 21; i++) {
      const x = vec[base + i * 4], y = vec[base + i * 4 + 1], z = vec[base + i * 4 + 2];
      if (x || y || z) any = true;
      arr.push({ x, y, z });
    }
    hands.push(any ? arr : null);
  }
  return normaliseFrame(pose, hands, false);
}

/** متوسط مجموعة فريمات مقطّعة لـ ١٠ مقاطع، وبعدها متوسط واحد مطبّع. */
export function prototypeFrom(chunks) {
  const acc = new Float32Array(VEC);
  const good = chunks.map((c) => normalise(c)).filter(Boolean);
  if (!good.length) return null;
  for (const n of good) for (let i = 0; i < VEC; i++) acc[i] += n[i];
  for (let i = 0; i < VEC; i++) acc[i] /= good.length;
  return acc;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < VEC; i++) {
    if (i % 4 === 3) continue;                // الـ visibility مش جزء من المقارنة
    dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / Math.sqrt(na * nb);
}

/* ------------------------------------------------------------------ */
/* التخزين                                                             */
/* ------------------------------------------------------------------ */

export function loadAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : {};
  } catch (e) {
    return {};
  }
}

function saveAll(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

/** بيضيف عيّنة لعلامة معيّنة. بيرجّع عدد العيّنات بعد الإضافة. */
export function addSample(signId, label, chunks) {
  const all = loadAll();
  const proto = Array.from(prototypeFrom(chunks), (v) => Math.round(v * 1000) / 1000);
  const entry = all[signId] || { label, samples: [] };
  entry.label = label;
  entry.samples = entry.samples || [];
  entry.samples.push(proto);
  if (entry.samples.length > 4) entry.samples = entry.samples.slice(-4);
  all[signId] = entry;
  saveAll(all);
  return entry.samples.length;
}

export function removeSign(signId) {
  const all = loadAll();
  delete all[signId];
  saveAll(all);
}

export function taughtCount() {
  return Object.keys(loadAll()).length;
}

export function taughtSigns() {
  const all = loadAll();
  return Object.keys(all).map((id) => ({ id, label: all[id].label, samples: (all[id].samples || []).length }));
}

/**
 * أقرب علامة اتعلّمها منه. بيرجّع {signId, label, score} لو التشابه عالي، وإلا null.
 * العتبة عالية عن قصد: لو مش متأكد، التطبيق بيرجع للموديل الجاهز.
 */
export function matchPersonal(chunks, threshold = 0.93) {
  const all = loadAll();
  const ids = Object.keys(all);
  if (!ids.length || !chunks || !chunks.length) return null;
  const proto = prototypeFrom(chunks);
  let best = null, second = 0;
  for (const id of ids) {
    for (const s of all[id].samples || []) {
      const score = cosine(proto, Float32Array.from(s));
      if (!best || score > best.score) {
        if (best) second = Math.max(second, best.score);
        best = { signId: id, label: all[id].label, score };
      } else {
        second = Math.max(second, score);
      }
    }
  }
  if (!best || best.score < threshold) return null;
  // لازم يبان فرق واضح عن التاني، وإلا نعتبرها مش واضحة
  if (best.score - second < 0.02) return null;
  return best;
}

/* ------------------------------------------------------------------ */
/* غابة شخصية بتتدرب في المتصفح على عيّناته                            */
/* ------------------------------------------------------------------ */

const Q = 40;   // معامل التكميم: المتجه المطبّع بيتخزن Int8 بمعامل ٤٠

function quantise(vec) {
  const out = new Int8Array(vec.length);
  for (let i = 0; i < vec.length; i++) {
    let v = Math.round(vec[i] * Q);
    if (v > 127) v = 127; else if (v < -127) v = -127;
    out[i] = v;
  }
  return out;
}

function dequantise(arr) {
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] / Q;
  return out;
}

/** بيخزن عيّنة كمقاطع (١٠ × ٣٠٠) بدل متجه واحد، عشان التدريب يبقى له صفوف كفاية. */
export function addSampleChunks(signId, label, chunks) {
  const all = loadAll();
  const entry = all[signId] || { label, samples: [] };
  entry.label = label;
  entry.samples = entry.samples || [];
  const norm = chunks.slice(0, N_SEGMENTS).map((c) => normalise(c)).filter(Boolean);
  if (!norm.length) return 0;
  const proto = prototypeFrom(chunks);
  if (!proto) return 0;
  const rows = norm.map((c) => Array.from(quantise(c)));
  entry.samples.push({ p: Array.from(quantise(proto)), c: rows });
  if (entry.samples.length > 6) entry.samples = entry.samples.slice(-6);
  all[signId] = entry;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { return 0; }
  return entry.samples.length;
}

/** بيرجّع صفوف التدريب: كل صف متجه ٣٠٠ + رقم الصنف. */
export function trainingRows() {
  const all = loadAll();
  const ids = Object.keys(all);
  const rows = [];
  for (const id of ids) {
    for (const s of all[id].samples || []) {
      const chunks = (s.c && s.c.length) ? s.c : [s.p];
      for (const c of chunks) {
        if (c) rows.push({ x: dequantise(c), y: id });
      }
    }
  }
  return rows;
}

function gini(counts, total) {
  let g = 1;
  for (const k in counts) { const p = counts[k] / total; g -= p * p; }
  return g;
}

function buildTree(rows, classes, depth, opts) {
  const counts = {};
  for (const r of rows) counts[r.y] = (counts[r.y] || 0) + 1;
  const label = Object.keys(counts).reduce((a, b) => (counts[a] >= counts[b] ? a : b));
  if (depth <= 0 || rows.length < opts.minLeaf * 2 || Object.keys(counts).length === 1) {
    return { leaf: label };
  }
  let best = null;
  const nFeat = rows[0].x.length;
  const tries = Math.max(6, Math.round(nFeat * opts.featFrac));
  for (let t = 0; t < tries; t++) {
    const f = (Math.random() * nFeat) | 0;
    let lo = Infinity, hi = -Infinity;
    for (const r of rows) { const v = r.x[f]; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (hi - lo < 1e-6) continue;
    const thr = lo + Math.random() * (hi - lo);
    const l = [], r = [];
    for (const row of rows) (row.x[f] <= thr ? l : r).push(row);
    if (!l.length || !r.length) continue;
    const cl = {}; for (const row of l) cl[row.y] = (cl[row.y] || 0) + 1;
    const cr = {}; for (const row of r) cr[row.y] = (cr[row.y] || 0) + 1;
    const score = (l.length * gini(cl, l.length) + r.length * gini(cr, r.length)) / rows.length;
    if (!best || score < best.score) best = { score, f, thr, l, r };
  }
  if (!best) return { leaf: label };
  return {
    f: best.f,
    t: Math.round(best.thr * 1000) / 1000,
    l: buildTree(best.l, classes, depth - 1, opts),
    r: buildTree(best.r, classes, depth - 1, opts),
  };
}

function treeVote(node, x) {
  while (node.leaf === undefined) node = x[node.f] <= node.t ? node.l : node.r;
  return node.leaf;
}

export function trainForest(rows, opts = {}) {
  const options = { trees: 24, depth: 10, minLeaf: 2, featFrac: 0.12, ...opts };
  const classes = [...new Set(rows.map((r) => r.y))];
  const trees = [];
  for (let i = 0; i < options.trees; i++) {
    // bootstrap
    const sample = [];
    for (let k = 0; k < rows.length; k++) sample.push(rows[(Math.random() * rows.length) | 0]);
    trees.push(buildTree(sample, classes, options.depth, options));
  }
  return { classes, trees };
}

export function predictForest(forest, x) {
  const votes = {};
  for (const t of forest.trees) {
    const v = treeVote(t, x);
    votes[v] = (votes[v] || 0) + 1;
  }
  let best = null;
  for (const k in votes) if (!best || votes[k] > votes[best]) best = k;
  return { label: best, score: (votes[best] || 0) / (forest.trees.length || 1) };
}

const PKEY = 'tawasul.personal.forest.v1';

export function saveForest(forest) {
  try { localStorage.setItem(PKEY, JSON.stringify(forest)); return true; } catch (e) { return false; }
}

export function loadForest() {
  try {
    const raw = localStorage.getItem(PKEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

/** دقة تقديرية: بنسيب كل عيّنة بره التدريب ونتوقعها (leave-one-sample-out). */
export function measure(rows, maxFolds = 40) {
  if (rows.length < 6) return null;
  const folds = Math.min(maxFolds, rows.length);
  let correct = 0, total = 0;
  for (let i = 0; i < folds; i++) {
    const test = rows[i];
    const train = rows.filter((r, k) => k !== i);
    if (!train.some((r) => r.y === test.y)) continue;
    const f = trainForest(train, { trees: 12, depth: 8 });
    if (predictForest(f, test.x).label === test.y) correct++;
    total++;
  }
  return total ? correct / total : null;
}
