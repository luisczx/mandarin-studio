// Wiederholungen: fällige Schriftzeichen (aus dem Gedächtnis schreiben) und fällige Vokabeln.
import { h, clear, shuffle } from '../ui.js';
import { D, wordsWithChar } from '../data.js';
import { db } from '../db.js';
import { runSession, resultsView } from '../exercises.js';
import { updateDueBadge } from '../app.js';

export async function render(view, parts, params) {
  const now = Date.now();
  const chars = (await db.chars.where('due').belowOrEqual(now).toArray()).sort((a, b) => (a.status === 'unsure' ? -1 : 0) - (b.status === 'unsure' ? -1 : 0) || a.due - b.due);
  const words = (await db.words.where('due').belowOrEqual(now).toArray()).sort((a, b) => a.due - b.due);
  const upcomingC = await db.chars.where('due').above(now).count();
  const upcomingW = await db.words.where('due').above(now).count();

  async function start(kind) {
    let items = [];
    if (kind !== 'words') for (const c of chars.slice(0, 15)) {
      const w = wordsWithChar(c.c, 3)[0] || D.wordMap.get(c.c);
      if (w) items.push({ type: 'write', word: w, char: c.c });
    }
    if (kind !== 'chars') for (const r of words.slice(0, 25)) { const w = D.wordMap.get(r.h); if (w) items.push({ type: 'flash', word: w }); }
    if (kind === 'mixed') items = shuffle(items);
    const box = h('div');
    clear(view).appendChild(box);
    await runSession(box, items, { title: 'Wiederholung', source: 'review', onFinish: (res) => { updateDueBadge(); clear(view).appendChild(resultsView(res, { title: 'Wiederholung abgeschlossen', backHref: '#/review', backLabel: 'Zur Übersicht' })); } });
  }

  if (params.type === 'chars' && chars.length) return start('chars');

  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Wiederholungen'), h('p', { class: 'lead' }, 'Was du gelernt hast, wird nach dem Spaced-Repetition-Prinzip erneut abgefragt – Schwieriges öfter.'))),
    h('div', { class: 'grid cols-3' },
      h('div', { class: 'card' }, h('div', { class: 'stat' }, h('div', { class: 'v' }, chars.length), h('div', { class: 'k' }, 'Schriftzeichen fällig')), h('p', { class: 'small muted' }, 'Aus dem Gedächtnis schreiben, mit Erkennung.'), h('button', { class: 'btn block', disabled: !chars.length, onclick: () => start('chars') }, 'Zeichen schreiben')),
      h('div', { class: 'card' }, h('div', { class: 'stat' }, h('div', { class: 'v' }, words.length), h('div', { class: 'k' }, 'Vokabeln fällig')), h('p', { class: 'small muted' }, 'Abrufen und selbst bewerten.'), h('button', { class: 'btn block', disabled: !words.length, onclick: () => start('words') }, 'Vokabeln wiederholen')),
      h('div', { class: 'card beige' }, h('div', { class: 'stat' }, h('div', { class: 'v' }, chars.length + words.length), h('div', { class: 'k' }, 'gesamt')), h('p', { class: 'small muted' }, `Später fällig: ${upcomingC} Zeichen, ${upcomingW} Vokabeln.`), h('button', { class: 'btn block secondary', disabled: !(chars.length + words.length), onclick: () => start('mixed') }, 'Alles gemischt'))),
    !(chars.length + words.length) ? h('div', { class: 'empty' }, 'Gerade ist nichts fällig. ', h('a', { href: '#/path' }, 'Weiter im Lernpfad →')) : null);
}
