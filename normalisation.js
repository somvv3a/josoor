// ESL-55 landmark normalisation - must match esl_norm.py exactly.
// Input: one frame from MediaPipe Tasks Vision.
//   pose  : array of 33 {x,y,z,visibility}   (PoseLandmarker, runningMode VIDEO)
//   hands : array of up to 2 arrays of 21 {x,y,z}  (HandLandmarker, numHands 2)
// Output: Float32Array(300) = [pose 33*4][hand0 21*4][hand1 21*4], or null if the body is unusable.

export const N_SEGMENTS = 10;
export const VEC = 300;

const okPose = (p) => p && p.visibility > 0.3 && !(p.x === 0 && p.y === 0 && p.visibility === 0);

export function normaliseFrame(pose, hands, mirror = false) {
  const p = pose.map(l => [l.x, l.y, l.z ?? 0, l.visibility ?? 0]);
  const h = [0, 1].map(k => {
    const src = hands[k];
    if (!src) return null;
    return src.map(l => [l.x, l.y, l.z ?? 0, 0]);   // hand visibility is 0 in training data
  });

  let ox, oy, scale = 0;
  if (okPose(pose[11]) && okPose(pose[12])) {
    ox = (pose[11].x + pose[12].x) / 2;
    oy = (pose[11].y + pose[12].y) / 2;
    scale = Math.hypot(pose[11].x - pose[12].x, pose[11].y - pose[12].y);
  }
  if (scale < 1e-3 && okPose(pose[23]) && okPose(pose[24])) {   // torso-length fallback
    ox = (pose[11].x + pose[12].x) / 2;
    oy = (pose[11].y + pose[12].y) / 2;
    const hx = (pose[23].x + pose[24].x) / 2, hy = (pose[23].y + pose[24].y) / 2;
    scale = Math.hypot(ox - hx, oy - hy);
  }
  if (scale < 1e-3) {                                          // hands-only fallback
    const pts = h.flat().filter(Boolean);
    if (!pts.length) return null;
    ox = pts.reduce((a, l) => a + l[0], 0) / pts.length;
    oy = pts.reduce((a, l) => a + l[1], 0) / pts.length;
    const xs = pts.map(l => l[0]), ys = pts.map(l => l[1]);
    scale = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  }
  if (!(scale > 1e-3)) return null;

  const out = new Float32Array(VEC);
  for (let i = 0; i < 33; i++) {
    out[i * 4]     = (p[i][0] - ox) / scale;
    out[i * 4 + 1] = (p[i][1] - oy) / scale;
    out[i * 4 + 2] = p[i][2] / scale;
    out[i * 4 + 3] = p[i][3];
  }
  const order = mirror ? [1, 0] : [0, 1];
  for (let slot = 0; slot < 2; slot++) {
    const src = h[order[slot]];
    const base = (33 + slot * 21) * 4;
    if (!src) continue;
    for (let i = 0; i < 21; i++) {
      out[base + i * 4]     = (mirror ? -1 : 1) * (src[i][0] - ox) / scale;
      out[base + i * 4 + 1] = (src[i][1] - oy) / scale;
      out[base + i * 4 + 2] = src[i][2] / scale;
      out[base + i * 4 + 3] = 0;
    }
  }
  return out;
}

// Whole clip: split the captured frames into 10 equal segments, average each.
export function clipFeatures(frames) {           // frames: array of Float32Array(300) or null
  const n = N_SEGMENTS, out = [];
  const T = frames.length;
  if (!T) return { segments: [], valid: [] };
  for (let s = 0; s < n; s++) {
    const a = Math.floor(s * T / n), b = Math.max(a + 1, Math.floor((s + 1) * T / n));
    const seg = frames.slice(a, b).filter(Boolean);
    if (!seg.length) { out.push(null); continue; }
    const v = new Float32Array(VEC);
    for (const f of seg) for (let i = 0; i < VEC; i++) v[i] += f[i] / seg.length;
    out.push(v);
  }
  return out;                                     // then average the non-null segments into one 300-vector
}

export function clipVector(segments) {
  const good = segments.filter(Boolean);
  if (!good.length) return null;
  const v = new Float32Array(VEC);
  for (const s of good) for (let i = 0; i < VEC; i++) v[i] += s[i] / good.length;
  return v;
}

export function quality(frames) {                // rejection path
  const T = frames.length || 1;
  const valid = frames.filter(Boolean).length;
  return { frames: frames.length, pose_frac: valid / T };
}
