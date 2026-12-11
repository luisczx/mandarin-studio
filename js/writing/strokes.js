// Darstellung, Animation und Strichfolge-Prüfung auf Basis der Hanzi-Writer-/Make-Me-a-Hanzi-Daten.
// Datenkoordinaten: 1024er-Box, y nach oben; Bildschirm-y = 900 - y.
const NS = 'http://www.w3.org/2000/svg';
const INK = '#1D1D1F', SEAL = '#A8432F', GHOST = '#E6DED1';
let uid = 0;

function el(tag, attrs = {}) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}
function svgRoot() { return el('svg', { viewBox: '0 0 1024 1024', 'aria-hidden': 'true' }); }
function flipGroup() { return el('g', { transform: 'scale(1,-1) translate(0,-900)' }); }

/** Statisches Zeichen (z. B. transparente Vorlage). */
export function charSvg(data, { color = INK, opacity = 1, upto = null } = {}) {
  const s = svgRoot();
  const g = flipGroup();
  g.setAttribute('opacity', opacity);
  data.strokes.forEach((d, i) => { if (upto == null || i < upto) g.appendChild(el('path', { d, fill: color })); });
  s.appendChild(g);
  return s;
}

/** Hinweis: einzelner Strich mit Richtungspfeil. */
export function strokeHintSvg(data, index, opacity = 0.35) {
  const s = svgRoot();
  const g = flipGroup();
  if (data.strokes[index]) g.appendChild(el('path', { d: data.strokes[index], fill: SEAL, opacity }));
  s.appendChild(g);
  const m = data.medians[index];
  if (m && m.length > 1) {
    const [x0, y0] = m[0];
    s.appendChild(el('circle', { cx: x0, cy: 900 - y0, r: 22, fill: SEAL, opacity: Math.min(1, opacity * 2) }));
  }
  return s;
}

function medianLen(m) { let L = 0; for (let i = 1; i < m.length; i++) L += Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1]); return L; }

/** Animierte Strichfolge mit Pause, Vor/Zurück, Schrittmodus, Geschwindigkeit. */
export function createAnimator(data, { onUpdate = () => {}, showNumbers = false } = {}) {
  const n = data.strokes.length;
  const s = svgRoot();
  const defs = el('defs'); s.appendChild(defs);
  const g = flipGroup(); s.appendChild(g);
  const labels = el('g'); s.appendChild(labels);
  const id = 'a' + (++uid);
  const parts = data.strokes.map((d, i) => {
    const ghost = el('path', { d, fill: GHOST });
    const full = el('path', { d, fill: INK });
    const cp = el('clipPath', { id: `${id}-c${i}` }); cp.appendChild(el('path', { d })); defs.appendChild(cp);
    const m = data.medians[i];
    const len = medianLen(m) + 140;
    const pts = m.map((p) => p.join(',')).join(' ');
    const line = el('polyline', { points: pts, fill: 'none', stroke: SEAL, 'stroke-width': 150, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'clip-path': `url(#${id}-c${i})`, 'stroke-dasharray': `${len} ${len}`, 'stroke-dashoffset': len });
    g.append(ghost, full, line);
    const lab = el('text', { x: m[0][0], y: 900 - m[0][1] + 10, 'font-size': 44, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle', 'font-family': 'system-ui, sans-serif' });
    lab.textContent = i + 1;
    const dot = el('circle', { cx: m[0][0], cy: 900 - m[0][1], r: 30, fill: SEAL });
    const lg = el('g'); lg.append(dot, lab); labels.appendChild(lg);
    return { ghost, full, line, len, mlen: medianLen(m), lg };
  });

  const st = { k: 0, t: 0, playing: false, speed: 1, stepMode: false, numbers: showNumbers, raf: 0, last: 0, pauseLeft: 0 };

  function render() {
    parts.forEach((p, i) => {
      const done = i < st.k || (i === st.k && st.t >= 1);
      p.full.style.display = done ? '' : 'none';
      p.full.setAttribute('fill', i === st.k - 1 && !st.playing && st.stepMode ? SEAL : INK);
      p.ghost.style.display = done ? 'none' : '';
      const active = i === st.k && st.t > 0 && st.t < 1;
      p.line.style.display = active ? '' : 'none';
      p.line.setAttribute('stroke-dashoffset', p.len * (1 - st.t));
      p.lg.style.display = st.numbers && (i <= st.k) ? '' : 'none';
    });
    onUpdate({ index: Math.min(st.k, n), total: n, playing: st.playing });
  }

  function durFor(i) { return (350 + parts[i].mlen * 0.9) / st.speed; }

  function tick(ts) {
    if (!st.playing) return;
    const dt = st.last ? ts - st.last : 16;
    st.last = ts;
    if (st.pauseLeft > 0) { st.pauseLeft -= dt; st.raf = requestAnimationFrame(tick); return; }
    if (st.k >= n) { st.playing = false; render(); return; }
    st.t += dt / durFor(st.k);
    if (st.t >= 1) {
      st.t = 0; st.k += 1; st.pauseLeft = 220 / st.speed;
      if (st.stepMode || st.k >= n) { st.playing = false; render(); return; }
    }
    render();
    st.raf = requestAnimationFrame(tick);
  }

  const api = {
    svg: s,
    total: n,
    play() { if (st.k >= n) { st.k = 0; st.t = 0; } st.playing = true; st.last = 0; cancelAnimationFrame(st.raf); st.raf = requestAnimationFrame(tick); render(); },
    pause() { st.playing = false; cancelAnimationFrame(st.raf); render(); },
    toggle() { st.playing ? api.pause() : api.play(); },
    restart() { st.k = 0; st.t = 0; api.play(); },
    next() { api.pause(); if (st.k < n) { st.stepMode = true; st.t = 0; st.playing = true; st.last = 0; st.raf = requestAnimationFrame(tick); } },
    prev() { api.pause(); st.t = 0; st.k = Math.max(0, st.k - 1); render(); },
    showAll() { api.pause(); st.k = n; st.t = 0; render(); },
    reset() { api.pause(); st.k = 0; st.t = 0; render(); },
    setSpeed(v) { st.speed = v; },
    setStepMode(v) { st.stepMode = v; },
    setNumbers(v) { st.numbers = v; render(); },
    get state() { return { ...st }; },
    destroy() { st.playing = false; cancelAnimationFrame(st.raf); },
  };
  render();
  return api;
}

// ---------- Strichfolge-Bewertung (Heuristik) ----------
function resample(pts, N = 14) {
  if (pts.length === 1) return Array.from({ length: N }, () => pts[0]);
  const d = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = d[d.length - 1] || 1;
  const out = [];
  let j = 1;
  for (let k = 0; k < N; k++) {
    const target = (k / (N - 1)) * L;
    while (j < d.length - 1 && d[j] < target) j++;
    const seg = d[j] - d[j - 1] || 1;
    const t = Math.min(1, Math.max(0, (target - d[j - 1]) / seg));
    out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]);
  }
  return out;
}

function normalize(strokes) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of strokes) for (const [x, y] of s) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const sc = Math.max(x1 - x0, y1 - y0) || 1;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return strokes.map((s) => s.map(([x, y]) => [(x - cx) / sc, (y - cy) / sc]));
}

function meanDist(a, b) { let s = 0; for (let i = 0; i < a.length; i++) s += Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]); return s / a.length; }

/**
 * Vergleicht die geschriebenen Striche mit der Referenz-Strichfolge.
 * userStrokes: [[x,y,(p)],…] in Pad-Koordinaten (y nach unten, 0..1024).
 */
export function evaluateOrder(userStrokes, data) {
  const expected = data.medians.map((m) => m.map(([x, y]) => [x, 900 - y]));
  const U = normalize(userStrokes.map((s) => s.map((p) => [p[0], p[1]]))).map((s) => resample(s));
  const E = normalize(expected).map((s) => resample(s));
  const issues = [];
  const TH = 0.2;
  if (U.length !== E.length) issues.push({ type: 'count', text: `Strichzahl: ${U.length} geschrieben, ${E.length} erwartet.` });
  const used = new Set();
  let orderErrors = 0, dirErrors = 0;
  U.forEach((u, i) => {
    let best = -1, bestD = Infinity, bestRev = false;
    E.forEach((e, j) => {
      const f = meanDist(u, e), r = meanDist(u.slice().reverse(), e);
      const dd = Math.min(f, r) + (used.has(j) ? 0.08 : 0);
      if (dd < bestD) { bestD = dd; best = j; bestRev = r < f; }
    });
    if (best < 0 || bestD > TH * 1.6) { issues.push({ type: 'unknown', text: `Strich ${i + 1} passt zu keinem erwarteten Strich.` }); orderErrors++; return; }
    used.add(best);
    if (best !== i) { orderErrors++; issues.push({ type: 'order', text: `Strich ${i + 1} entspricht Strich ${best + 1} der Vorlage (Reihenfolge).` }); }
    if (bestRev && bestD < TH) { dirErrors++; issues.push({ type: 'direction', text: `Strich ${i + 1} wurde in falscher Richtung geschrieben.` }); }
  });
  const ok = U.length === E.length && orderErrors === 0 && dirErrors === 0;
  return { ok, issues, written: U.length, expected: E.length };
}
