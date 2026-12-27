// Prüfwerkzeug (nicht Teil der App): misst den Tonhöhenverlauf einer Aufnahme und schätzt daraus den Ton.
// Im Browser: const t = await import('/tools/tone-check.js'); await t.analyse(arrayBuffer)

let ctx = null;

/** Grundfrequenz je 10 ms (Hz, 0 = stimmlos), Autokorrelation 75–500 Hz */
export async function pitch(buffer) {
  const a = await decode(buffer);
  return track(a.x, a.sr);
}
export async function decode(buffer) {
  ctx = ctx || new OfflineAudioContext(1, 16000, 16000);
  const a = await ctx.decodeAudioData(buffer.slice(0));
  return { x: a.getChannelData(0), sr: a.sampleRate };
}
/** reine Rechnung, auch im Worker nutzbar */
export function track(x, sr) {
  const win = Math.round(sr * 0.04), hop = Math.round(sr * 0.01);
  const lo = Math.floor(sr / 500), hi = Math.ceil(sr / 75);
  const rows = [];
  for (let s = 0; s + win + hi < x.length; s += hop) {
    let e = 0;
    for (let i = 0; i < win; i++) e += x[s + i] * x[s + i];
    const r = new Float32Array(hi + 1);
    let best = 0;
    for (let l = lo; l <= hi; l++) {
      let c = 0, e2 = 0;
      for (let i = 0; i < win; i++) { c += x[s + i] * x[s + i + l]; e2 += x[s + i + l] * x[s + i + l]; }
      r[l] = c / Math.sqrt(e * e2 + 1e-12);
      if (r[l] > best) best = r[l];
    }
    const cand = [];
    if (best > 0.6) for (let l = lo + 1; l < hi; l++) if (r[l] > best * 0.8 && r[l] >= r[l - 1] && r[l] >= r[l + 1]) cand.push({ f: sr / l, c: 1 - r[l] + (l / hi) * 0.12 });
    rows.push({ e: Math.sqrt(e / win), cand });
  }
  const top = Math.max(...rows.map((r) => r.e));
  // Glattester Pfad durch die Kandidaten, damit keine Oktavsprünge entstehen
  let prev = null;
  for (const row of rows) {
    if (row.e <= top * 0.06 || !row.cand.length) { row.cand = []; prev = null; continue; }
    for (const k of row.cand) {
      k.sum = k.c; k.from = null;
      if (prev) {
        let b = Infinity;
        for (const p of prev) { const v = p.sum + 1.2 * Math.abs(Math.log2(k.f / p.f)); if (v < b) { b = v; k.from = p; } }
        k.sum = b + k.c;
      }
    }
    prev = row.cand;
  }
  const f0 = new Array(rows.length).fill(0);
  let next = null;
  for (let i = rows.length - 1; i >= 0; i--) {
    const cs = rows[i].cand;
    if (!cs.length) { next = null; continue; }
    const pick = next?.from || cs.reduce((m, x) => (x.sum < m.sum ? x : m));
    f0[i] = pick.f; next = pick;
  }
  return { dur: x.length / sr, f0 };
}

/** Stimmhafter Kern in Halbtönen über einem Bezugswert, auf 11 Punkte gebracht */
export function contour(f0, ref = 200) {
  let v = f0.map((f, i) => [i, f]).filter(([, f]) => f > 0).map(([i, f]) => [i, 12 * Math.log2(f / ref)]);
  if (v.length < 6) return null;
  const med = v.map((p) => p[1]).sort((a, b) => a - b)[v.length >> 1];
  v = v.filter((p) => Math.abs(p[1] - med) < 11);
  const cut = Math.floor(v.length * 0.06);
  v = v.slice(cut, v.length - cut);
  return Array.from({ length: 11 }, (_, k) => {
    const c = (k / 10) * (v.length - 1), part = v.slice(Math.max(0, Math.round(c) - 2), Math.round(c) + 3).map((p) => p[1]).sort((a, b) => a - b);
    return part[part.length >> 1];
  });
}

/** Grobe Einordnung einer Einzelsilbe. Knarrstimme im 3. Ton kann die Messung stören. */
export function guess(c) {
  if (!c) return 0;
  const start = (c[0] + c[1]) / 2, end = (c[9] + c[10]) / 2, min = Math.min(...c), at = c.indexOf(min), max = Math.max(...c);
  const range = max - min;
  if (range < 2.6) return 1;
  if (at >= 2 && at <= 8 && start - min > 1.6 && end - min > 1.6) return 3;
  if (end - start > 2.2) return 2;
  if (start - end > 2.2) return max > 1 || range > 7 ? 4 : 3;
  return min < -3 ? 3 : 1;
}

// Zielverläufe (Halbtöne über 200 Hz) der Sprecherstimme Yue Tan, für zweisilbige Wörter
const SHAPE = { 1: [8.5, 8.5, 8.3, 8, 8], 2: [1.8, 1.4, 2.2, 5, 8], 3: [2.5, 0, -1.3, -0.5, 2.5], 30: [2, 0.3, -0.8, -1.5, -1.5], 4: [10.5, 9.8, 7, 3.5, 1] };
const LIGHT = { 1: [4, 3, 2, 1.5, 1], 2: [6, 5, 3.5, 2.5, 2], 3: [4, 5, 5.5, 5, 4], 4: [1.5, 0.8, 0, -0.5, -1] };
const at = (s, x) => { const k = x * 4, i = Math.min(3, Math.floor(k)); return s[i] + (s[i + 1] - s[i]) * (k - i); };

/** Abweichung (Halbtöne) zwischen Messung und Tonfolge a+b; b = 5: neutraler Ton */
export function fitPair(f0, a, b) {
  const v = f0.filter((f) => f > 0).map((f) => 12 * Math.log2(f / 200));
  if (v.length < 14) return 99;
  const first = a === 3 && b === 3 ? SHAPE[2] : a === 3 ? SHAPE[30] : SHAPE[a], second = b === 5 ? LIGHT[a] : SHAPE[b];
  let best = 99;
  for (let cut = 0.34; cut <= 0.72; cut += 0.04) {
    const d = v.map((y, i) => { const x = i / (v.length - 1); return y - (x < cut ? at(first, x / cut) : at(second, (x - cut) / (1 - cut))); });
    const off = Math.max(-2, Math.min(2, d.reduce((s, q) => s + q, 0) / d.length));
    best = Math.min(best, d.reduce((s, q) => s + Math.min(6, Math.abs(q - off)), 0) / d.length);
  }
  return best;
}

const WANG = { 1: [7, 7, 7, 7, 7], 2: [1.8, 1.6, 2, 4, 7.5], 3: [0, -2.4, -4.2, -3, 0], 4: [7.5, 7.2, 5.8, 3.5, 1] };
/** Wie deutlich ist der Ton einer Einzelsilbe? Abstand zum nächstbesten anderen Ton in Halbtönen, > 0 = richtig */
export function clarity(f0, tone, who = 'T') {
  const v = f0.filter((f) => f > 0).map((f) => 12 * Math.log2(f / 200));
  if (v.length < 8) return -9;
  const fit = (s) => {
    const d = v.map((y, i) => y - at(s, i / (v.length - 1))), off = Math.max(-1.5, Math.min(1.5, d.reduce((a, q) => a + q, 0) / d.length));
    return d.reduce((a, q) => a + Math.min(6, Math.abs(q - off)), 0) / d.length;
  };
  const S = who === 'W' ? WANG : SHAPE, r = [1, 2, 3, 4].map((k) => fit(S[k]));
  return Math.min(...r.filter((_, k) => k + 1 !== tone)) - r[tone - 1];
}
export async function analyse(buffer) {
  const { dur, f0 } = await pitch(buffer), c = contour(f0);
  return { dur, contour: c && c.map((x) => Math.round(x * 10) / 10), tone: guess(c) };
}
