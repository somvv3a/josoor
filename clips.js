// تواصل — مقاطع الإشارة الحقيقية: مقطع واحد لكل إشارة، والشخصية المرسومة بتبقى البديل.
// المانيفست المتوقع: clips/manifest.json = [{ id, arabizi, ar, file, seconds }]

const BUILD = (typeof document !== 'undefined' && document.documentElement.getAttribute('data-build')) || '1';
const MANIFEST = `./clips/manifest.json?v=${BUILD}`;

let cache = null;

export async function loadClips() {
  if (cache) return cache;
  try {
    const res = await fetch(MANIFEST, { cache: 'force-cache' });
    if (!res.ok) throw new Error(String(res.status));
    const list = await res.json();
    cache = new Map();
    for (const item of list) {
      if (item && item.id) cache.set(item.id, item);
    }
  } catch (e) {
    cache = new Map();
  }
  return cache;
}

export function clipUrl(item) {
  const file = (item && item.file) || `${item.id}.mp4`;
  return `./clips/${file}?v=${BUILD}`;
}
