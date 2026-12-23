// Browser loader for the ESL-55 forest export (ESLF v1). No dependencies.
// Usage:
//   import { loadForest } from './predict.js';
//   const forest = await loadForest('/models/esl_forest_v1.bin');   // fetch + parse
//   const proba = forest.predictProba(vec300);                      // Float32Array(56)
//   const clip  = forest.predictClip(segments);                     // averages 10 segment vectors

export async function loadForest(src) {
  const buf = src instanceof ArrayBuffer ? src : await (await fetch(src)).arrayBuffer();
  const dv = new DataView(buf);
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
  if (magic !== 'ESLF') throw new Error('not an ESLF file');
  const version = dv.getUint16(4, true);
  const nTrees = dv.getUint16(6, true);
  const nClasses = dv.getUint16(8, true);
  const nFeatures = dv.getUint16(10, true);
  let off = 12;
  const u16 = (n) => { const a = new Uint16Array(n); for (let i = 0; i < n; i++) { a[i] = dv.getUint16(off, true); off += 2; } return a; };
  const u32 = (n) => { const a = new Uint32Array(n); for (let i = 0; i < n; i++) { a[i] = dv.getUint32(off, true); off += 4; } return a; };
  const f64 = (n) => { const a = new Float64Array(n); for (let i = 0; i < n; i++) { a[i] = dv.getFloat64(off, true); off += 8; } return a; };
  const trees = [];
  for (let t = 0; t < nTrees; t++) {
    const nInternal = dv.getUint32(off, true); off += 4;
    const nLeaves = dv.getUint32(off, true); off += 4;
    const feature = u16(nInternal);
    const threshold = f64(nInternal);
    const left = u32(nInternal);
    const right = u32(nInternal);
    const leafOffset = new Uint32Array(nLeaves);
    const leafClass = [];
    const leafProb = [];
    for (let l = 0; l < nLeaves; l++) {
      const n = dv.getUint8(off); off += 1;
      leafOffset[l] = leafClass.length;
      for (let e = 0; e < n; e++) {
        leafClass.push(dv.getUint8(off));
        leafProb.push(dv.getFloat32(off + 1, true));
        off += 5;
      }
    }
    trees.push({ nInternal, nLeaves, feature, threshold, left, right,
                 leafOffset, leafClass: Uint8Array.from(leafClass), leafProb: Float32Array.from(leafProb) });
  }
  return {
    version, nTrees, nClasses, nFeatures, bytes: buf.byteLength,
    predictProba(vec) {
      const acc = new Float32Array(nClasses);
      for (const t of trees) {
        let node = 0;
        while (node < t.nInternal) {
          node = vec[t.feature[node]] <= t.threshold[node] ? t.left[node] : t.right[node];
        }
        const l = node - t.nInternal;
        const start = t.leafOffset[l];
        const end = l + 1 < t.nLeaves ? t.leafOffset[l + 1] : t.leafClass.length;
        for (let i = start; i < end; i++) acc[t.leafClass[i]] += t.leafProb[i];
      }
      for (let c = 0; c < nClasses; c++) acc[c] /= nTrees;
      return acc;
    },
    predictClip(segments) {
      const acc = new Float32Array(nClasses);
      const good = segments.filter(Boolean);
      for (const s of good) {
        const p = this.predictProba(s);
        for (let c = 0; c < nClasses; c++) acc[c] += p[c];
      }
      for (let c = 0; c < nClasses; c++) acc[c] /= Math.max(1, good.length);
      let best = 0;
      for (let c = 1; c < nClasses; c++) if (acc[c] > acc[best]) best = c;
      return { proba: acc, index: best, confidence: acc[best] };
    },
  };
}
