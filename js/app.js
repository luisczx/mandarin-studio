// App-Shell: Navigation, Routing, Start.
import { h, clear, modal } from './ui.js';
import { loadCore } from './data.js';
import { requestPersistence, kvSet, db } from './db.js';
import { initRecognizer } from './writing/recognize.js';
import { initQuests } from './quests.js';
import { loadAudioIndex } from './tts.js';

const NAV = [
  { href: '#/home', ico: '首', label: 'Start' },
  { href: '#/path', ico: '路', label: 'Lernpfad' },
  { href: '#/read', ico: '读', label: 'Lesen' },
  { href: '#/vocab', ico: '词', label: 'Vokabeln', minor: true },
  { href: '#/write', ico: '写', label: 'Schreiben' },
  { href: '#/grammar', ico: '法', label: 'Grammatik', minor: true },
  { href: '#/review', ico: '复', label: 'Wiederholen', badge: true },
  { sep: true },
  { href: '#/pinyin', ico: '音', label: 'Pinyin & Töne', secondary: true },
  { href: '#/stats', ico: '绩', label: 'Fortschritt', minor: true },
  { href: '#/settings', ico: '设', label: 'Einstellungen', minor: true },
];

const ROUTES = {
  home: () => import('./views/home.js'),
  path: () => import('./views/path.js'),
  lesson: () => import('./views/lesson.js'),
  vocab: () => import('./views/vocab.js'),
  write: () => import('./views/write.js'),
  char: () => import('./views/char.js'),
  grammar: () => import('./views/grammar.js'),
  review: () => import('./views/review.js'),
  read: () => import('./views/read.js'),
  similar: () => import('./views/similar.js'),
  today: () => import('./views/today.js'),
  pinyin: () => import('./views/pinyin.js'),
  stats: () => import('./views/stats.js'),
  settings: () => import('./views/settings.js'),
};

let current = null;

function renderNav() {
  const nav = document.getElementById('nav');
  clear(nav);
  nav.appendChild(h('div', { class: 'brand' }, h('div', { class: 'brand-mark' }, '汉'), h('div', null, h('div', { class: 'brand-name' }, 'Mandarin Studio'), h('div', { class: 'brand-sub' }, 'HSK 3.0 · Stufe 1–9'))));
  for (const n of NAV) {
    if (n.sep) { nav.appendChild(h('div', { class: 'nav-sep' })); continue; }
    nav.appendChild(h('a', { class: 'nav-item' + (n.secondary ? ' secondary' : '') + (n.minor ? ' minor' : ''), href: n.href, dataset: { route: n.href.slice(2) } },
      h('span', { class: 'ico' }, n.ico), h('span', null, n.label), n.badge ? h('span', { class: 'nav-badge hidden', id: 'due-badge' }) : null));
  }
  // Schmale Bildschirme: seltenere Bereiche hinter „Mehr“
  nav.appendChild(h('button', { class: 'nav-item nav-more', onclick: () => {
    const links = NAV.filter((n) => n.minor || n.secondary).map((n) => h('a', { class: 'list-row', href: n.href, style: { textDecoration: 'none' }, onclick: () => document.querySelector('.modal-bg')?.remove() }, h('span', { class: 'han', style: { fontSize: '22px', width: '32px' } }, n.ico), n.label));
    modal({ title: 'Mehr', body: h('div', null, links) });
  } }, h('span', { class: 'ico' }, '⋯'), h('span', null, 'Mehr')));
}

export async function updateDueBadge() {
  const now = Date.now();
  const [w, c] = await Promise.all([db.words.where('due').belowOrEqual(now).count(), db.chars.where('due').belowOrEqual(now).count()]);
  const b = document.getElementById('due-badge');
  if (!b) return;
  const n = w + c;
  b.textContent = n > 99 ? '99+' : n;
  b.classList.toggle('hidden', n === 0);
}

async function route() {
  const hash = location.hash.replace(/^#\/?/, '') || 'home';
  const [path, query] = hash.split('?');
  const parts = path.split('/').map(decodeURIComponent);
  const name = ROUTES[parts[0]] ? parts[0] : 'home';
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  document.querySelectorAll('.nav-item').forEach((a) => {
    const r = a.dataset.route;
    a.classList.toggle('active', r === name || (name === 'lesson' && r === 'path') || (['char', 'similar'].includes(name) && r === 'write') || (name === 'today' && r === 'home'));
  });
  if (current && current.destroy) { try { current.destroy(); } catch (e) { /* */ } }
  current = null;
  const view = document.getElementById('view');
  try {
    const mod = await ROUTES[name]();
    clear(view);
    current = (await mod.render(view, parts.slice(1), params)) || null;
    view.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (!['settings', 'stats'].includes(name)) kvSet('lastRoute', location.hash);
  } catch (e) {
    console.error(e);
    clear(view).appendChild(h('div', { class: 'card' }, h('h2', null, 'Fehler'), h('p', null, String(e.message || e))));
  }
  updateDueBadge();
}

async function start() {
  renderNav();
  try {
    await loadCore();
  } catch (e) {
    clear(document.getElementById('view')).appendChild(h('div', { class: 'card' }, h('h2', null, 'Daten konnten nicht geladen werden'), h('p', null, e.message)));
    return;
  }
  loadAudioIndex(); // Verzeichnis der Aufnahmen
  requestPersistence();
  initQuests();
  window.addEventListener('hashchange', route);
  await route();
  // Erkennungsdaten im Hintergrund vorladen
  setTimeout(() => initRecognizer().catch(() => {}), 800);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('SW', e));
  }
}

start();
