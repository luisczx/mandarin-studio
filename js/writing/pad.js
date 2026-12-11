// Schreibfläche für Stift und Finger (Pointer Events, Druck, Handballen-Erkennung).
import { h } from '../ui.js';
import { getSettings } from '../db.js';

const SVGNS = 'http://www.w3.org/2000/svg';

export function gridSvg() {
  const s = document.createElementNS(SVGNS, 'svg');
  s.setAttribute('viewBox', '0 0 1024 1024');
  s.classList.add('pad-grid');
  s.innerHTML = `
    <rect x="6" y="6" width="1012" height="1012" fill="none" stroke-width="6" rx="24"/>
    <line x1="512" y1="0" x2="512" y2="1024" stroke-width="3" stroke-dasharray="18 14"/>
    <line x1="0" y1="512" x2="1024" y2="512" stroke-width="3" stroke-dasharray="18 14"/>
    <line x1="0" y1="0" x2="1024" y2="1024" stroke-width="2" stroke-dasharray="10 18" opacity=".7"/>
    <line x1="1024" y1="0" x2="0" y2="1024" stroke-width="2" stroke-dasharray="10 18" opacity=".7"/>`;
  return s;
}

/**
 * Erzeugt eine Schreibfläche.
 * strokes: Array von Strichen; jeder Strich = Array von [x, y, p] in Pad-Koordinaten 0..1024.
 */
export function createPad({ underlay = null, onChange = () => {} } = {}) {
  const wrap = h('div', { class: 'pad-wrap' });
  wrap.appendChild(gridSvg());
  const under = h('div', { class: 'hw-host' });
  if (underlay) under.appendChild(underlay);
  wrap.appendChild(under);
  const canvas = h('canvas', { 'aria-label': 'Schreibfläche' });
  wrap.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const state = { strokes: [], current: null, mode: 'pen', penSeen: false, settings: null, activeId: null };
  getSettings().then((s) => { state.settings = s; redraw(); });

  function resize() {
    const r = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    redraw();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(wrap);

  function toPad(e) {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 1024, ((e.clientY - r.top) / r.height) * 1024, e.pressure || 0.5];
  }

  function widthFor(p) {
    const base = (state.settings?.strokeWidth || 7) * (canvas.width / 1024) * 3.2;
    return base * (0.55 + Math.min(1, p) * 0.9);
  }

  function drawStroke(st, color = '#1D1D1F') {
    if (!st.length) return;
    const k = canvas.width / 1024;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st.length === 1) {
      ctx.beginPath(); ctx.arc(st[0][0] * k, st[0][1] * k, widthFor(st[0][2]) / 2, 0, Math.PI * 2); ctx.fill(); return;
    }
    for (let i = 1; i < st.length; i++) {
      const a = st[i - 1], b = st[i];
      ctx.lineWidth = widthFor((a[2] + b[2]) / 2);
      ctx.beginPath(); ctx.moveTo(a[0] * k, a[1] * k); ctx.lineTo(b[0] * k, b[1] * k); ctx.stroke();
    }
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const st of state.strokes) drawStroke(st);
    if (state.current) drawStroke(state.current);
  }

  function rejectTouch(e) {
    const mode = state.settings?.penOnly || 'auto';
    if (e.pointerType !== 'touch') return false;
    if (mode === 'on') return true;
    if (mode === 'auto' && state.penSeen) return true;
    return false;
  }

  function eraseAt(pt) {
    const before = state.strokes.length;
    state.strokes = state.strokes.filter((st) => !st.some((q) => Math.hypot(q[0] - pt[0], q[1] - pt[1]) < 34));
    if (state.strokes.length !== before) { redraw(); onChange(api); }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'pen') state.penSeen = true;
    if (rejectTouch(e) || state.activeId != null) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* z. B. synthetische Events */ }
    state.activeId = e.pointerId;
    const pt = toPad(e);
    // Stift-Radierer (Stiftende/Taste) oder Radiermodus
    if (state.mode === 'erase' || e.button === 5 || (e.buttons & 32)) { state.erasing = true; eraseAt(pt); return; }
    state.current = [pt];
    redraw();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== state.activeId) return;
    e.preventDefault();
    let evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (!evs || !evs.length) evs = [e];
    if (state.erasing) { for (const ev of evs) eraseAt(toPad(ev)); return; }
    if (!state.current) return;
    for (const ev of evs) {
      const pt = toPad(ev);
      const last = state.current[state.current.length - 1];
      if (Math.hypot(pt[0] - last[0], pt[1] - last[1]) >= 1.5) state.current.push(pt);
    }
    redraw();
  });
  const end = (e) => {
    if (e.pointerId !== state.activeId) return;
    state.activeId = null;
    if (state.erasing) { state.erasing = false; return; }
    if (state.current) {
      state.strokes.push(state.current);
      state.current = null;
      redraw();
      onChange(api);
    }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  const api = {
    el: wrap,
    underlayHost: under,
    get strokes() { return state.strokes; },
    get strokeCount() { return state.strokes.length; },
    setUnderlay(node) { under.innerHTML = ''; if (node) under.appendChild(node); },
    undo() { state.strokes.pop(); redraw(); onChange(api); },
    clear() { state.strokes = []; state.current = null; redraw(); onChange(api); },
    setMode(m) { state.mode = m; },
    get mode() { return state.mode; },
    destroy() { ro.disconnect(); },
  };
  return api;
}

export function padTools(pad, extra = []) {
  const eraseBtn = h('button', { class: 'btn small secondary', title: 'Radierer: über einen Strich fahren, um ihn zu löschen' }, '⌫ Radierer');
  eraseBtn.addEventListener('click', () => {
    const on = pad.mode !== 'erase';
    pad.setMode(on ? 'erase' : 'pen');
    eraseBtn.classList.toggle('on', on);
  });
  return h('div', { class: 'pad-tools' },
    h('button', { class: 'btn small secondary', onclick: () => pad.undo() }, '↶ Rückgängig'),
    eraseBtn,
    h('button', { class: 'btn small secondary', onclick: () => { pad.clear(); pad.setMode('pen'); eraseBtn.classList.remove('on'); } }, '✕ Löschen'),
    ...extra);
}
