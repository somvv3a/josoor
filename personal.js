// تواصل — تعلّم إشاراتك: بنخزّن متجهات الـ landmarks بتاعتك انت، على الجهاز بس.
// مفيش فيديو ومفيش رفع: أرقام بس في localStorage.

const KEY = 'tawasul.samples.v1';
const VEC = 300;
const POSE = 33;

/**
 * تطبيع: نقطة الصفر في نص الكتفين، والمقياس عرض الكتفين. بيرجّع متجه ٣٠٠ رقم.
 * ملاحظة: ده المكان الوحيد اللي بيتغيّر فيه التطبيع. لما توصل مواصفات الموديل الجديد،
 * الدالة دي بتتبدل بزيها، وباقي الكود ما بيتغيّرش.
 */
export function normalise(vec) {
  const out = new Float32Array(VEC);
  const l = 11 * 4, r = 12 * 4;               // كتف شمال ويمين
  const ok = (i) => Number.isFinite(vec[i]) && (vec[i] !== 0 || vec[i + 1] !== 0);
  const hasShoulders = ok(l) && ok(r);
  const ox = hasShoulders ? (vec[l] + vec[r]) / 2 : 0.5;
  const oy = hasShoulders ? (vec[l + 1] + vec[r + 1]) / 2 : 0.5;
  let scale = 1;
  if (hasShoulders) {
    const dx = vec[l] - vec[r];
    const dy = vec[l + 1] - vec[r + 1];
    const d = Math.hypot(dx, dy);
    scale = d > 0.01 ? 1 / d : 1;
  }
  for (let i = 0; i < VEC; i += 4) {
    out[i] = (vec[i] - ox) * scale;
    out[i + 1] = (vec[i + 1] - oy) * scale;
    out[i + 2] = vec[i + 2] * scale;
    out[i + 3] = vec[i + 3];                  // visibility زي ما هي
  }
  return out;
}

/** متوسط مجموعة فريمات مقطّعة لـ ١٠ مقاطع، وبعدها متوسط واحد مطبّع. */
export function prototypeFrom(chunks) {
  const acc = new Float32Array(VEC);
  for (const c of chunks) {
    const n = normalise(c);
    for (let i = 0; i < VEC; i++) acc[i] += n[i];
  }
  for (let i = 0; i < VEC; i++) acc[i] /= chunks.length || 1;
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
