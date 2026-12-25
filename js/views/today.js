// Tagesplan: wiederholen → neue Zeichen → lesen.
import { h, clear, seg, shuffle, today } from '../ui.js';
import { D, LEVEL_INFO, wordsWithChar } from '../data.js';
import { db, getSettings, setSetting, logEvent } from '../db.js';
import { computeProgress } from '../progress.js';
import { buildItems, runSession, resultsView } from '../exercises.js';
import { knownWords, coverage } from '../reader.js';
import { kvGet } from '../db.js';

const SIZE = { 5: 8, 10: 15, 20: 30 }; // Aufgaben je Zeitwahl (grobe Schätzung)

export async function render(view) {
  const [s, p, known, read] = await Promise.all([getSettings(), computeProgress(), knownWords(), kvGet('storiesRead', {})]);
  const log = await db.log.where('day').equals(today()).toArray();
  const did = (t) => log.some((e) => e.type === t);
  let mins = s.dailyMinutes;

  async function items() {
    const n = SIZE[mins], now = Date.now();
    const dueC = (await db.chars.where('due').belowOrEqual(now).toArray()).sort((a, b) => a.due - b.due).slice(0, Math.ceil(n / 3));
    const out = [];
    for (const c of dueC) { const w = wordsWithChar(c.c, 1)[0]; if (w) out.push({ type: 'write', word: w, char: c.c }); }
    const dueW = (await db.words.where('due').belowOrEqual(now).toArray()).sort((a, b) => a.due - b.due).map((r) => D.wordMap.get(r.h)).filter(Boolean);
    const words = [...new Set([...dueW, ...shuffle([...known]).map((x) => D.wordMap.get(x)).filter(Boolean)])].slice(0, n - out.length);
    return shuffle([...out, ...buildItems(words, 'mixed', { max: n, writeChars: false })]);
  }
  async function start() {
    const list = await items();
    const box = h('div');
    clear(view).appendChild(box);
    await runSession(box, list, { title: 'Tagesplan', source: 'review', onFinish: async (res) => {
      await logEvent('plan', 'review', true);
      clear(view).appendChild(resultsView(res, { title: 'Wiederholung geschafft', backHref: '#/today', backLabel: 'Weiter im Tagesplan' }));
      // gleiche Adresse: Ansicht von Hand neu aufbauen
      view.querySelector('a[href="#/today"]')?.addEventListener('click', (e) => { e.preventDefault(); clear(view); render(view); });
    } });
  }

  const L = (p.inProgress && D.lessonMap.get(p.inProgress.id)) || p.nextLesson;
  const best = D.stories.filter((x) => !read[x.id]).sort((a, b) => a.level - b.level || coverage(b.vocab, known) - coverage(a.vocab, known))[0];
  const step = (n, done, title, sub, btn) => h('div', { class: 'card row between mb' }, h('div', { class: 'row', style: { flex: '1 1 260px', flexWrap: 'nowrap' } }, h('div', { class: 'brand-mark', style: { flex: 'none', background: done ? 'var(--ok)' : null } }, done ? '✓' : n), h('div', null, h('h3', { style: { margin: 0 } }, title), h('div', { class: 'small muted' }, sub))), btn);

  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Tagesplan'), h('p', { class: 'lead' }, 'Drei Schritte, so weit du heute kommst.')),
      seg([5, 10, 20].map((m) => ({ value: m, label: `ca. ${m} Min.` })), mins, (v) => { mins = v; setSetting('dailyMinutes', v); })),
    step('1', did('plan'), 'Wiederholen und schreiben', known.size ? `${p.dueWords} Wörter und ${p.dueChars} Zeichen fällig` : 'Nach deiner ersten Lektion gibt es hier etwas zu wiederholen.', h('button', { class: 'btn', disabled: !known.size, onclick: start }, 'Starten')),
    L ? step('2', did('lesson'), `${LEVEL_INFO[L.level].name} · Lektion ${L.index + 1}`, L.newChars.length ? `Neue Zeichen: ${L.newChars.join(' ')}` : 'Neue Wörter', h('a', { class: 'btn secondary', href: `#/lesson/${L.id}` }, 'Zur Lektion')) : '',
    step('3', did('reading'), 'Lesen', best ? `${best.titleTokens.map((t) => t.t).join('')} · ${best.de}` : 'Ein neuer Text aus deinen Wörtern', h('a', { class: 'btn secondary', href: best ? `#/read/s/${best.id}` : '#/read/mine' }, 'Lesen')));
}
