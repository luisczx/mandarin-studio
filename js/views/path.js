import { h, seg, clear, bar } from '../ui.js';
import { D, LEVELS, LEVEL_INFO } from '../data.js';
import { db, kvGet, kvSet } from '../db.js';
import { CITIES, journeyState, journeyMap, postcard } from '../journey.js';

export async function render(view, parts) {
  const lessons = await db.lessons.toArray();
  const st = new Map(lessons.map((l) => [l.id, l]));
  let level = Number(parts[0]) || (await kvGet('pathLevel', 1));
  if (!LEVELS.includes(level)) level = 1;
  const journey = await journeyState();
  const top = h('div', { class: 'mb' }), body = h('div');

  // Tippen auf eine Stadt: Etappe zeigen, bei schon erreichten Städten auch die Postkarte
  function chooseCity(i) {
    if (i === 0 || journey.legs[i].reached) postcard(i);
    if (i === 0 || i === level) return;
    level = i; kvSet('pathLevel', i); draw();
  }

  function draw() {
    clear(body);
    clear(top).append(
      h('div', { class: 'card j-card' }, journeyMap(journey, level, chooseCity), h('p', { class: 'tiny muted', style: { margin: '10px 0 0' } }, 'Tippe auf eine Stadt, um ihre Etappe zu sehen. Vereinfachte Karte ohne Grenzen.')),
      h('div', { class: 'mt' }, seg(LEVELS.map((l) => ({ value: l, label: LEVEL_INFO[l].name })), level, (v) => { level = v; kvSet('pathLevel', v); draw(); })));
    const info = LEVEL_INFO[level];
    const ls = D.lessons.filter((l) => l.level === level);
    const done = ls.filter((l) => st.get(l.id)?.status === 'done').length;
    const next = ls.find((l) => st.get(l.id)?.status !== 'done');
    body.append(
      h('div', { class: 'card beige mb' },
        h('div', { class: 'row between' },
          h('div', null, h('div', { class: 'eyebrow' }, `Etappe ${level}: ${CITIES[level - 1].de} → ${CITIES[level].de}`), h('h2', { style: { margin: 0 } }, `${info.name} – ${info.title}`), h('p', { class: 'small muted', style: { margin: '4px 0 0' } }, info.desc)),
          h('div', { style: { minWidth: '200px' } }, h('div', { class: 'small muted' }, `${done} / ${ls.length} Lektionen · ${D.words[level].length} Wörter · ${D.charList[level].length} Zeichen`), bar((done / ls.length) * 100)))),
      level === 1 ? h('a', { class: 'tile mb', href: '#/pinyin', style: { minHeight: 'auto', flexDirection: 'row', alignItems: 'center', gap: '16px' } },
        h('div', { class: 't-ico' }, '音'), h('div', null, h('div', { class: 't-title' }, 'Vorkurs: Pinyin, Töne, Tonsandhi'), h('div', { class: 't-sub' }, 'Kompakt, optional – für Muttersprachler überspringbar.'))) : '',
    );
    for (const ch of D.chapters[level]) {
      const chDone = ch.lessons.filter((l) => st.get(l.id)?.status === 'done').length;
      const grammar = ch.lessons.flatMap((l) => l.grammar).map((id) => D.grammarMap.get(id)?.title).filter(Boolean);
      const open = next ? ch.lessons.includes(next) : ch.index === 0;
      const box = h('div', { class: 'lessons' });
      const det = h('details', { class: 'chapter', open },
        h('summary', { class: 'chapter-head' }, h('h3', { style: { margin: 0 } }, `Station ${ch.index + 1}`), chDone === ch.lessons.length ? h('span', { class: 'chip ok' }, '✓') : null, h('span', { class: 'small muted' }, `${chDone}/${ch.lessons.length} · ${ch.lessons.reduce((a, l) => a + l.newChars.length, 0)} neue Zeichen${grammar.length ? ' · ' + grammar.join(', ') : ''}`)),
        box);
      const fill = () => { if (box.firstChild) return; box.append(...ch.lessons.map((L) => {
          const s = st.get(L.id);
          const cls = s?.status === 'done' ? ' done' : L === next ? ' next' : '';
          return h('a', { class: 'lesson-card' + cls, href: `#/lesson/${L.id}` },
            h('div', { class: 'lc-meta' }, h('span', null, `Lektion ${L.index + 1}`), h('span', null, s?.status === 'done' ? `✓ ${s.score ?? ''}%` : s?.status === 'active' ? 'begonnen' : L === next ? 'als Nächstes' : '')),
            h('div', { class: 'lc-words' }, L.words.join(' ')),
            h('div', { class: 'lc-meta' }, h('span', null, L.newChars.length === 1 ? '1 neues Zeichen' : `${L.newChars.length} neue Zeichen`), L.grammar.length ? h('span', null, 'Grammatik') : null));
        })); };
      if (open) fill();
      det.addEventListener('toggle', () => { if (det.open) fill(); });
      body.appendChild(det);
    }
  }

  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Mein Lernpfad'), h('p', { class: 'lead' }, 'HSK 3.0 (Standard 2021), Stufen 1–9. Jede Lektion: 10 Wörter, ihre neuen Zeichen, ggf. ein Grammatikpunkt. Jede Stufe bringt dich in eine neue Stadt.'))),
    top,
    body,
    h('p', { class: 'tiny muted' }, 'Reihenfolge innerhalb einer Stufe nach Worthäufigkeit, damit häufige Zeichen zuerst kommen. Die Zahl der Einträge weicht leicht vom offiziellen Verzeichnis ab, weil die Quelle einige Varianten getrennt oder zusammen führt.'),
  );
  draw();
}
