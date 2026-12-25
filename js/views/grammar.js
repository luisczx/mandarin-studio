import { h, clear, seg } from '../ui.js';
import { D, LEVELS, LEVEL_INFO } from '../data.js';
import { db, logEvent } from '../db.js';
import { speakBtn } from '../tts.js';
import { runSession, resultsView } from '../exercises.js';

export function grammarDetail(g) {
  return h('div', { class: 'stack' },
    h('div', null, h('span', { class: 'g-pattern' }, g.pattern)),
    h('div', { class: 'card' }, h('h3', null, 'Erklärung'), h('div', { class: 'prose' }, g.explain.map((p) => h('p', { html: p }))), g.structure ? h('div', { class: 'notice info' }, h('strong', null, 'Satzstruktur: '), h('span', { class: 'han' }, g.structure)) : null),
    h('div', { class: 'card' }, h('h3', null, 'Beispiele'), g.examples.map((e) => h('div', { class: 'example' }, speakBtn(e.zh), h('div', null, h('div', { class: 'ex-zh' }, e.zh), h('div', { class: 'ex-py' }, e.py), h('div', { class: 'ex-de' }, e.de))))),
    g.mistakes?.length ? h('div', { class: 'card' }, h('h3', null, 'Typische Fehler'), g.mistakes.map((m) => h('div', { class: 'mistake' }, h('span', { class: 'tiny muted' }, '✗'), h('span', { class: 'wrong' }, m.wrong), h('span', { class: 'tiny muted' }, '✓'), h('span', { class: 'right' }, m.right), h('span'), h('span', { class: 'small muted' }, m.why)))) : null,
    g.compare ? h('div', { class: 'card beige' }, h('h3', null, 'Vergleich mit ähnlichen Konstruktionen'), h('p', { class: 'han', style: { margin: 0 } }, g.compare)) : null,
  );
}

export async function grammarExercises(container, g, onDone) {
  const items = g.exercises.map((ex) => ({ type: 'grammar', ex }));
  await runSession(container, items, {
    title: `Übung: ${g.title}`, srs: false,
    onFinish: async (results) => {
      const correct = results.filter((r) => r.ok).length;
      const prev = (await db.grammar.get(g.id)) || { id: g.id, total: 0, correct: 0 };
      await db.grammar.put({ ...prev, status: 'done', total: prev.total + results.length, correct: prev.correct + correct, last: Date.now(), score: Math.round((correct / results.length) * 100) });
      await logEvent('grammar', g.id, correct === results.length);
      onDone(results);
    },
  });
}

export async function render(view, parts) {
  const id = parts[0];
  if (id && D.grammarMap.has(id)) {
    const g = D.grammarMap.get(id);
    const exBox = h('div', { class: 'mt' });
    const startBtn = h('button', { class: 'btn', onclick: () => grammarExercises(exBox, g, (r) => clear(exBox).appendChild(resultsView(r, { title: 'Grammatikübung', onRetry: () => grammarExercises(exBox, g, () => {}), backHref: '#/grammar', backLabel: 'Zur Übersicht' }))) }, `Übungen starten (${g.exercises.length})`);
    view.append(h('a', { class: 'back', href: '#/grammar' }, '‹ Grammatik'),
      h('div', { class: 'page-head' }, h('div', null, h('div', { class: 'eyebrow' }, LEVEL_INFO[g.level].name + (g.lesson ? ` · Lektion ${g.lesson}` : '')), h('h1', null, g.title))),
      grammarDetail(g), h('div', { class: 'mt' }, startBtn), exBox);
    return;
  }
  const levels = LEVELS.filter((l) => D.grammar.some((g) => g.level === l));
  const st = new Map((await db.grammar.toArray()).map((x) => [x.id, x]));
  let level = 1;
  const list = h('div', { class: 'grid cols-2' });
  const draw = () => {
    clear(list);
    for (const g of D.grammar.filter((x) => x.level === level)) {
      const s = st.get(g.id);
      list.appendChild(h('a', { class: 'tile', href: `#/grammar/${g.id}` },
        h('div', { class: 'row between' }, h('span', { class: 'han', style: { fontSize: '17px', color: 'var(--muted)' } }, g.pattern), s?.status === 'done' ? h('span', { class: 'chip ok' }, `✓ ${s.score}%`) : null),
        h('div', { class: 't-title' }, g.title)));
    }
  };
  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Grammatik'), h('p', { class: 'lead' }, 'Systematisch nach HSK-Stufen. Erklärungen auf Deutsch, Beispiele mit Pinyin, typische Fehler und Übungen.'))),
    h('div', { class: 'mb' }, seg(levels.map((l) => ({ value: l, label: `${LEVEL_INFO[l].name} (${D.grammar.filter((g) => g.level === l).length})` })), level, (v) => { level = v; draw(); })),
    list,
    h('p', { class: 'tiny muted mt' }, 'Auswahl wichtiger Grammatikpunkte; die Stufenzuordnung orientiert sich am Grammatikverzeichnis des HSK 3.0 (GF0025-2021), deckt es aber noch nicht vollständig ab. Für HSK 7–9 gibt es noch keine Grammatikpunkte.'));
  draw();
}
