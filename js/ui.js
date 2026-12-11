// Kleine DOM-Helfer ohne Framework.

export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else if (c instanceof Node) el.appendChild(c);
    else el.appendChild(document.createTextNode(String(c)));
  }
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

export function toast(msg, ms = 2200) {
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

export function modal({ title, body, actions = [{ label: 'Schließen' }], onClose }) {
  return new Promise((resolve) => {
    const root = document.getElementById('overlay-root');
    const close = (val) => { bg.remove(); onClose && onClose(val); resolve(val); };
    const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
      title ? h('h2', null, title) : null,
      body instanceof Node ? body : h('div', { class: 'prose' }, body || ''),
      h('div', { class: 'modal-actions' }, actions.map((a) =>
        h('button', { class: 'btn ' + (a.kind || (a.primary ? '' : 'secondary')), onclick: () => close(a.value) }, a.label)))
    );
    const bg = h('div', { class: 'modal-bg', onclick: (e) => { if (e.target === bg) close(undefined); } }, box);
    root.appendChild(bg);
  });
}

export function confirmDialog(title, text, okLabel = 'OK', kind = '') {
  return modal({ title, body: text, actions: [{ label: 'Abbrechen', value: false }, { label: okLabel, value: true, primary: true, kind }] });
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function sample(arr, n) { return shuffle(arr).slice(0, n); }

export function bar(pct, cls = '') {
  return h('div', { class: 'bar ' + cls }, h('i', { style: { width: Math.max(0, Math.min(100, pct)) + '%' } }));
}

export function ring(pct, label) {
  const r = h('div', { class: 'ring', 'data-label': label ?? Math.round(pct) + '%' });
  r.style.setProperty('--p', Math.round(pct));
  return r;
}

export function seg(options, value, onChange) {
  const wrap = h('div', { class: 'seg', role: 'tablist' });
  for (const o of options) {
    const b = h('button', { class: o.value === value ? 'on' : '', role: 'tab', 'aria-selected': String(o.value === value) }, o.label);
    b.addEventListener('click', () => {
      wrap.querySelectorAll('button').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
      b.classList.add('on'); b.setAttribute('aria-selected', 'true');
      onChange(o.value);
    });
    wrap.appendChild(b);
  }
  return wrap;
}

export function toggleRow(label, desc, checked, onChange) {
  const input = h('input', { type: 'checkbox' });
  input.checked = !!checked;
  input.addEventListener('change', () => onChange(input.checked));
  return h('div', { class: 'switch' },
    h('div', null, h('div', { class: 's-label' }, label), desc ? h('div', { class: 's-desc' }, desc) : null),
    h('label', { class: 'toggle' }, input, h('span')));
}

export function today(d = new Date()) {
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

export function fmtDate(ts) {
  if (!ts) return '–';
  return new Date(ts).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function relDue(ts) {
  if (!ts) return 'neu';
  const d = (ts - Date.now()) / 86400000;
  if (d <= 0) return 'fällig';
  if (d < 1) return 'heute';
  if (d < 2) return 'morgen';
  return `in ${Math.round(d)} Tagen`;
}
