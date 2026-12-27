// Reise durch China: Jede Stufe ist eine Etappe zu einer neuen Stadt, jede Lektion bringt dich ein Stück weiter.
import { h, bar, modal } from './ui.js';
import { D, LEVELS, LEVEL_INFO } from './data.js';
import { db } from './db.js';
import { speakBtn } from './tts.js';

// CITIES[0] ist der Start, CITIES[n] das Ziel von Stufe n. lon/lat sind die echten Koordinaten; at = Lage der Beschriftung.
export const CITIES = [
  { zh: '广州', py: 'Guǎngzhōu', de: 'Guangzhou', lon: 113.3, lat: 23.1, at: 'e', text: 'Hafen- und Handelsstadt am Perlfluss. Hier beginnt deine Reise.', see: ['珠江', 'Zhūjiāng', 'der Perlfluss'], eat: ['早茶', 'zǎochá', 'Morgentee mit vielen kleinen Gerichten'] },
  { zh: '上海', py: 'Shànghǎi', de: 'Shanghai', lon: 121.5, lat: 31.2, at: 'w', text: 'Der Name bedeutet wörtlich „auf dem Meer“.', see: ['外滩', 'Wàitān', 'die Uferpromenade „Bund“'], eat: ['小笼包', 'xiǎolóngbāo', 'gedämpfte Teigtaschen mit Brühe'] },
  { zh: '北京', py: 'Běijīng', de: 'Peking', lon: 116.4, lat: 39.9, at: 'w', text: 'Der Name bedeutet „nördliche Hauptstadt“.', see: ['故宫', 'Gùgōng', 'der Kaiserpalast'], eat: ['烤鸭', 'kǎoyā', 'Pekingente'] },
  { zh: '西安', py: "Xī'ān", de: "Xi'an", lon: 108.9, lat: 34.3, at: 'w', text: 'Alte Kaiserstadt. Der Name bedeutet „westlicher Friede“.', see: ['兵马俑', 'bīngmǎyǒng', 'die Terrakotta-Armee'], eat: ['肉夹馍', 'ròujiāmó', 'Fladenbrot mit Fleischfüllung'] },
  { zh: '桂林', py: 'Guìlín', de: 'Guilin', lon: 110.3, lat: 25.3, at: 'n', text: 'Berühmt für steile Karstberge am Fluss. 桂 steht für die Duftblüte, 林 für den Wald.', see: ['漓江', 'Lí Jiāng', 'der Li-Fluss'], eat: ['米粉', 'mǐfěn', 'Reisnudeln'] },
  { zh: '昆明', py: 'Kūnmíng', de: 'Kunming', lon: 102.7, lat: 25, at: 's', text: 'Wegen des milden Klimas heißt sie auch 春城, „Frühlingsstadt“.', see: ['石林', 'Shílín', 'der Steinwald'], eat: ['过桥米线', 'guòqiáo mǐxiàn', '„Reisnudeln über die Brücke“'] },
  { zh: '成都', py: 'Chéngdū', de: 'Chengdu', lon: 104.1, lat: 30.7, at: 'w', text: 'Hauptstadt der Provinz Sichuan, bekannt für Teehäuser und scharfes Essen.', see: ['大熊猫', 'dàxióngmāo', 'der Große Panda'], eat: ['火锅', 'huǒguō', 'Feuertopf'] },
  { zh: '敦煌', py: 'Dūnhuáng', de: 'Dunhuang', lon: 94.7, lat: 40.1, at: 'e', text: 'Oasenstadt an der Seidenstraße, der 丝绸之路. In den Höhlen lagen Zehntausende alte Handschriften: ein passendes Ziel für alle, die Schriftzeichen meistern.', see: ['莫高窟', 'Mògāokū', 'die Mogao-Höhlen'], eat: ['黄面', 'huángmiàn', 'gelbe Nudeln'] },
];

const W = 660, H = 490;
const X = (lon) => Math.round((lon - 91.5) * 200) / 10;
const Y = (lat) => Math.round((42.2 - lat) * 236) / 10;
const line = (pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b)}`).join('');
// Weiche Linie durch alle Punkte (Catmull-Rom als Bézier)
function smooth(pts) {
  const p = pts.map(([a, b]) => [X(a), Y(b)]);
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
  }
  return d;
}

// Stark vereinfachte Küste und Flüsse zur Orientierung, bewusst ohne Grenzen.
const COAST = [[126, 40.2], [124.3, 39.9], [121.6, 38.9], [121.9, 40.7], [119.6, 39.9], [117.8, 39], [119, 37.5], [120.8, 37.8], [122.6, 37.3], [120.4, 36.1], [119.3, 35], [120.4, 34], [121.8, 32], [121.9, 31], [120.9, 30.4], [122, 29.8], [121.6, 28.5], [120.5, 27.3], [119.6, 25.8], [118.1, 24.5], [116.7, 23.3], [114.2, 22.4], [113.5, 22.2], [111.8, 21.6], [110.4, 21]];
const ISLAND = [[121.5, 25.3], [122, 25], [121.4, 23.2], [120.85, 21.9], [120.2, 22.8], [120.15, 23.7], [121, 25]];
const YELLOW = [[96.5, 34.8], [99.5, 33.8], [101.6, 34], [100.4, 35.5], [102, 36], [103.8, 36.1], [106.2, 38.5], [107, 40.5], [109.8, 40.6], [111.1, 39.8], [110.5, 37], [110.4, 34.7], [113.6, 34.9], [117, 36.7], [119, 37.7]];
const YANGTZE = [[91, 34.2], [94, 34], [97, 33], [99, 29.5], [100, 26.9], [101.7, 26.5], [104.6, 28.8], [106.6, 29.6], [109, 31], [111.3, 30.7], [114.3, 30.6], [116, 29.7], [118.8, 32.1], [121.9, 31.6]];

// Etappe n: leicht gebogene Linie von Stadt n−1 zu Stadt n
const BEND = [0, 30, 34, 26, -26, -14, -20, 34];
function leg(n) {
  const a = [X(CITIES[n - 1].lon), Y(CITIES[n - 1].lat)], b = [X(CITIES[n].lon), Y(CITIES[n].lat)];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
  const c = [(a[0] + b[0]) / 2 - (dy / len) * BEND[n], (a[1] + b[1]) / 2 + (dx / len) * BEND[n]];
  return { d: `M${a}Q${c} ${b}`, at: (t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) };
}

/** Stand der Reise. Etappen zählen einzeln, wer später einsteigt, verliert nichts. */
export async function journeyState() {
  const done = new Set((await db.lessons.toArray()).filter((l) => l.status === 'done').map((l) => l.id));
  const legs = {};
  for (const n of LEVELS) {
    const ls = D.lessons.filter((l) => l.level === n);
    const cnt = ls.filter((l) => done.has(l.id)).length;
    legs[n] = { total: ls.length, done: cnt, pct: cnt / ls.length, reached: cnt === ls.length };
  }
  const current = LEVELS.find((n) => !legs[n].reached) || null;
  return { done, legs, current, stamps: LEVELS.filter((n) => legs[n].reached).length };
}

const LABEL = { n: [0, -24, 'middle'], s: [0, 44, 'middle'], e: [22, 9, 'start'], w: [-22, 9, 'end'] };

export function journeyMap(state, selected, onSelect) {
  let s = `<path class="m-sea" d="${line(COAST)}L${W + 40} ${H + 40}L${W + 40} -40Z"/><path class="m-land" d="${line(ISLAND)}Z"/>`;
  s += `<path class="m-river" d="${smooth(YELLOW)}"/><path class="m-river" d="${smooth(YANGTZE)}"/>`;
  s += `<text class="m-name" x="${X(105.6)}" y="${Y(39.6)}" text-anchor="end">黄河</text><text class="m-name" x="${X(113)}" y="${Y(29.3)}">长江</text>`;
  for (const n of LEVELS) {
    const { d } = leg(n), pct = state.legs[n].pct * 100;
    s += `<path class="m-leg${n === selected ? ' sel' : ''}" d="${d}"/>`;
    if (pct > 0) s += `<path class="m-leg-done" pathLength="100" stroke-dasharray="${pct} 200" d="${d}"/>`;
  }
  CITIES.forEach((c, i) => {
    const got = i === 0 || state.legs[i].reached, [dx, dy, anchor] = LABEL[c.at], x = X(c.lon), y = Y(c.lat);
    const label = i ? `${LEVEL_INFO[i].name}: Etappe nach ${c.de}${got ? ', angekommen' : ''}` : `Start: ${c.de}`;
    s += `<g class="m-city${got ? ' got' : ''}${i === selected ? ' sel' : ''}" data-i="${i}" role="button" tabindex="0" aria-label="${label}">`
      + `<circle class="m-hit" cx="${x}" cy="${y}" r="42"/><circle class="m-dot" cx="${x}" cy="${y}" r="${i === selected ? 13 : 10}"/>`
      + `<text class="m-zh" x="${x + dx}" y="${y + dy}" text-anchor="${anchor}">${c.zh}</text></g>`;
  });
  const n = state.current;
  const [tx, ty] = n ? leg(n).at(state.legs[n].pct) : leg(7).at(1);
  s += `<g class="m-me" transform="translate(${tx} ${ty})" aria-hidden="true"><circle class="m-pulse" r="17"/><circle class="m-me-dot" r="17"/><text y="7" text-anchor="middle">我</text></g>`;
  const box = h('div', { class: 'j-map', html: `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Reisekarte">${s}</svg>` });
  const choose = (e) => { const g = e.target.closest('.m-city'); if (g) onSelect(Number(g.dataset.i)); return !!g; };
  box.addEventListener('click', choose);
  box.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && choose(e)) e.preventDefault(); });
  return box;
}

export function postcard(i) {
  const c = CITIES[i];
  const row = (label, [zh, py, de]) => h('div', { class: 'list-row' }, speakBtn({ h: zh, p: py }), h('div', null, h('div', { class: 'tiny muted' }, label), h('div', null, h('span', { class: 'han', style: { fontSize: '22px' } }, zh), h('span', { class: 'muted' }, ` ${py}`)), h('div', { class: 'small' }, de)));
  return modal({ body: h('div', { class: 'postcard' },
    h('div', { class: 'row between', style: { flexWrap: 'nowrap', alignItems: 'flex-start' } },
      h('div', null, h('div', { class: 'eyebrow' }, i ? `Etappe ${i} · ${LEVEL_INFO[i].name}` : 'Start'), h('div', { class: 'pc-zh' }, c.zh), h('div', { class: 'row' }, h('span', { class: 'muted' }, `${c.py} · ${c.de}`), speakBtn({ h: c.zh, p: c.py }))),
      h('span', { class: 'seal big' }, c.zh)),
    h('p', null, c.text), row('Sehen', c.see), row('Probieren', c.eat)) });
}

/** Kleine Karte für die Startseite */
export async function journeyCard() {
  const s = await journeyState(), n = s.current;
  if (!n) return h('a', { class: 'card j-mini', href: '#/path/7' }, h('h3', null, 'Du bist am Ziel!'), h('p', { class: 'small muted' }, 'Alle sieben Städte erreicht, von Guangzhou bis Dunhuang.'));
  const l = s.legs[n], c = CITIES[n], left = l.total - l.done;
  return h('a', { class: 'card j-mini', href: `#/path/${n}` },
    h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, 'Deine Reise'), h('span', { class: 'small muted' }, `${s.stamps} von ${LEVELS.length} Städten`)),
    h('div', { class: 'j-route' }, h('div', null, h('div', { class: 'han' }, CITIES[n - 1].zh), h('div', { class: 'tiny muted' }, CITIES[n - 1].de)), h('span', { class: 'j-line' }, h('i', { style: { left: `${l.pct * 100}%` } }, '我')), h('div', { style: { textAlign: 'right' } }, h('div', { class: 'han' }, c.zh), h('div', { class: 'tiny muted' }, c.de))),
    h('div', { class: 'small muted' }, `${LEVEL_INFO[n].name} · noch ${left} ${left === 1 ? 'Lektion' : 'Lektionen'} bis ${c.de}`));
}

/** Meldung nach einer neu bestandenen Lektion */
export async function journeyNote(L) {
  const s = await journeyState(), l = s.legs[L.level], c = CITIES[L.level];
  const ch = D.chapters[L.level][L.chapter], open = ch.lessons.filter((x) => !s.done.has(x.id)).length;
  if (l.reached) return h('div', { class: 'card beige mt row between' }, h('div', null, h('h3', { style: { margin: 0 } }, `Angekommen in ${c.de}!`), h('div', { class: 'small muted' }, `${LEVEL_INFO[L.level].name} ist geschafft. Deine Postkarte wartet.`)), h('button', { class: 'btn', onclick: () => postcard(L.level) }, 'Postkarte ansehen'));
  const left = l.total - l.done;
  return h('div', { class: 'card beige mt' },
    h('h3', { style: { margin: '0 0 6px' } }, open ? `Ein Stück weiter Richtung ${c.de}` : `Station ${L.chapter + 1} von ${D.chapters[L.level].length} erreicht!`),
    bar(l.pct * 100),
    h('div', { class: 'small muted mt-s' }, open ? `Noch ${open} ${open === 1 ? 'Lektion' : 'Lektionen'} bis Station ${L.chapter + 1}, ${left} bis ${c.de}.` : `Noch ${left} ${left === 1 ? 'Lektion' : 'Lektionen'} bis ${c.de}.`));
}
