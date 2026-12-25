import { h, seg, clear } from '../ui.js';
import { D, LEVELS, LEVEL_INFO } from '../data.js';
import { db, kvGet, kvSet } from '../db.js';
import { createPad, padTools } from '../writing/pad.js';
import { recognizeRaw } from '../writing/recognize.js';
import { charGloss } from '../writing/task.js';

export async function render(view) {
  const progress = new Map((await db.chars.toArray()).map((c) => [c.c, c]));
  let level = await kvGet('writeLevel', 1);
  let filter = 'all';
  const due = [...progress.values()].filter((c) => c.due && c.due <= Date.now()).length;
  const grid = h('div', { class: 'char-grid' });
  const countEl = h('span', { class: 'small muted' });

  function draw() {
    clear(grid);
    const list = D.charList[level].filter((c) => {
      const st = progress.get(c)?.status || 'new';
      return filter === 'all' || st === filter;
    });
    countEl.textContent = `${list.length} Zeichen`;
    for (const c of list) {
      const st = progress.get(c)?.status || 'new';
      grid.appendChild(h('a', { class: 'char-cell ' + st, href: `#/char/${c}`, title: st }, c));
    }
    if (!list.length) grid.appendChild(h('div', { class: 'empty' }, 'Keine Zeichen in dieser Auswahl.'));
  }

  // Freies Schreiben: beliebiges Zeichen erkennen lassen
  const freeOut = h('div', { class: 'small muted', style: { textAlign: 'center', minHeight: '64px' } }, 'Schreibe ein beliebiges Zeichen – die Erkennung zeigt, was sie liest.');
  const pad = createPad({ onChange: async (p) => {
    if (!p.strokes.length) { freeOut.textContent = ''; return; }
    const m = await recognizeRaw(p.strokes, 6).catch(() => []);
    if (!m.length) { freeOut.textContent = 'Nichts erkannt.'; return; }
    const g = await charGloss(m[0].c);
    clear(freeOut).append(h('div', null, h('span', { class: 'han', style: { fontSize: '40px', color: 'var(--ink)' } }, m[0].c), '  ', g.p, g.m ? ' – ' + g.m : ''),
      h('div', { class: 'cands', style: { justifyContent: 'center' } }, m.slice(1).map((x) => h('a', { href: D.chars[x.c] ? `#/char/${x.c}` : null, style: { textDecoration: 'none', color: 'inherit' } }, h('span', null, x.c)))),
      D.chars[m[0].c] ? h('a', { class: 'btn small secondary mt-s', href: `#/char/${m[0].c}` }, `${m[0].c} üben →`) : null);
  } });

  view.append(
    h('div', { class: 'page-head' },
      h('div', null, h('h1', null, 'Schriftzeichen schreiben'), h('p', { class: 'lead' }, `${Object.keys(D.chars).length} Zeichen aus HSK 1–9 · Strichfolge, Nachzeichnen, geführtes und freies Schreiben mit Handschrifterkennung.`)),
      h('div', { class: 'btn-row' }, h('a', { class: 'btn secondary', href: '#/similar' }, 'Zeichen vergleichen'), h('a', { class: 'btn', href: '#/review?type=chars' }, due ? `${due} Zeichen wiederholen` : 'Schreibwiederholung'))),
    h('div', { class: 'row mb' },
      seg(LEVELS.map((l) => ({ value: l, label: LEVEL_INFO[l].name })), level, (v) => { level = v; kvSet('writeLevel', v); draw(); }),
      seg([{ value: 'all', label: 'Alle' }, { value: 'new', label: 'Neu' }, { value: 'learning', label: 'In Arbeit' }, { value: 'unsure', label: 'Unsicher' }, { value: 'mastered', label: 'Beherrscht' }], filter, (v) => { filter = v; draw(); }),
      countEl),
    grid,
    h('div', { class: 'row mt small muted' }, h('span', null, '● grau: in Arbeit'), h('span', { style: { color: 'var(--warn)' } }, '● unsicher'), h('span', { style: { color: 'var(--ok)' } }, '● beherrscht (2× in Folge aus dem Gedächtnis)')),
    h('h2', { class: 'mt' }, 'Freies Schreiben & Erkennung testen'),
    h('div', { class: 'write-layout' }, h('div', { class: 'card flat' }, h('p', { class: 'small muted', style: { marginTop: 0 } }, 'Offline-Erkennung (HanziLookupJS, ca. 9 500 Zeichen). Ideal, um auszuprobieren, wie zuverlässig deine Handschrift gelesen wird.'), freeOut), h('div', null, pad.el, padTools(pad))),
  );
  draw();
  return { destroy: () => pad.destroy() };
}
