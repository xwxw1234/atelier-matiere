function selectRegion(pixels, w, h, start, threshold) {
  const mask = new Uint8Array(w * h);
  const queue = [start];
  mask[start] = 1;
  const r0 = pixels[4 * start], g0 = pixels[4 * start + 1], b0 = pixels[4 * start + 2];
  const limit = threshold * threshold;
  for (let head = 0; head < queue.length; head++) {
    const p = queue[head];
    const x = p % w, y = Math.floor(p / w);
    const neighbors = [];
    if (x > 0) neighbors.push(p - 1);
    if (x < w - 1) neighbors.push(p + 1);
    if (y > 0) neighbors.push(p - w);
    if (y < h - 1) neighbors.push(p + w);
    for (const n of neighbors) {
      if (mask[n]) continue;
      const dr = pixels[4 * n] - r0, dg = pixels[4 * n + 1] - g0, db = pixels[4 * n + 2] - b0;
      if (dr * dr + dg * dg + db * db <= limit) {
        mask[n] = 1;
        queue.push(n);
      }
    }
  }
  return mask;
}

function composite(source, candidate, mask) {
  const out = new Uint8ClampedArray(source);
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) {
      out[4 * i] = candidate[4 * i];
      out[4 * i + 1] = candidate[4 * i + 1];
      out[4 * i + 2] = candidate[4 * i + 2];
    }
  }
  return out;
}

function overlap(predicted, expected) {
  let inter = 0, union = 0;
  for (let i = 0; i < predicted.length; i++) {
    const a = predicted[i] ? 1 : 0, b = expected[i] ? 1 : 0;
    if (a && b) inter++;
    if (a || b) union++;
  }
  return union === 0 ? 1 : inter / union;
}