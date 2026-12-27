// Lektion: Einführung → Vokabeln → Schriftzeichen → Grammatik → Lesen → (Hören folgt) → Abschlusstest → Auswertung.
import { h, clear, shuffle, modal } from '../ui.js';
import { D, LEVEL_INFO, meaning, sentencesFor, parseText } from '../data.js';
import { createReader, knownWords } from '../reader.js';
import { db, getSettings, logEvent } from '../db.js';
import { speakBtn, speakSyllables, hasSyllables, hasRecording, warmAudio } from '../tts.js';
import { runSession, buildItems, resultsView } from '../exercises.js';
import { charPractice, decomp } from './char.js';
import { grammarDetail, grammarExercises } from './grammar.js';
import { updateDueBadge } from '../app.js';
import { journeyNote } from '../journey.js';

const PASS = 60; // Mindestergebnis im Abschlusstest

export async function render(view, parts) {
  const L = D.lessonMap.get(parts[0]);
  if (!L) { location.hash = '#/path'; return; }
  const settings = await getSettings();
  const words = L.words.map((x) => D.wordMap.get(x));
  let state = (await db.lessons.get(L.id)) || { id: L.id, status: 'active', step: 'intro', done: [] };
  if (state.status !== 'done') { state.status = 'active'; }
  const save = async () => { state.updated = Date.now(); await db.lessons.put(state); };
  await save();

  // Lesesätze: je Wort der Lektion bis zu zwei Sätze, ohne Dopplungen
  const readLines = [...new Map(L.words.flatMap((x) => sentencesFor(x, 2)).map((s) => [s.zh, s])).values()].slice(0, 8);

  const STEPS = [
    { id: 'intro', label: '1 Einführung' },
    { id: 'vocab', label: '2 Vokabeln' },
    { id: 'write', label: `3 Schreiben (${L.newChars.length})`, skip: !L.newChars.length },
    { id: 'grammar', label: '4 Grammatik', skip: !L.grammar.length },
    { id: 'reading', label: '5 Lesen', skip: !readLines.length },
    { id: 'listening', label: 'Hören', locked: 'Phase 4' },
    { id: 'test', label: '6 Test' },
  ].filter((s) => !s.skip);

  const pills = h('div', { class: 'steps' });
  const body = h('div');
  let cleanup = null;

  function drawPills() {
    clear(pills);
    for (const s of STEPS) {
      const b = h('button', { class: 'step-pill' + (s.id === state.step ? ' on' : state.done.includes(s.id) ? ' done' : '') + (s.locked ? ' locked' : ''), title: s.locked ? `Folgt in ${s.locked}` : '' }, s.label + (s.locked ? ` · ${s.locked}` : ''));
      if (!s.locked) b.addEventListener('click', () => go(s.id));
      pills.appendChild(b);
    }
  }

  async function complete(stepId) {
    if (!state.done.includes(stepId)) state.done.push(stepId);
    const idx = STEPS.findIndex((s) => s.id === stepId);
    const nxt = STEPS.slice(idx + 1).find((s) => !s.locked);
    await go(nxt ? nxt.id : 'test');
  }

  async function go(stepId) {
    if (cleanup) { cleanup(); cleanup = null; }
    state.step = stepId;
    await save();
    drawPills();
    clear(body);
    window.scrollTo(0, 0);
    const fn = { intro, vocab, write, grammar, reading, test }[stepId];
    const r = await fn();
    if (r && r.destroy) cleanup = () => r.destroy();
  }

  function intro() {
    warmAudio(words);
    const g = L.grammar.map((id) => D.grammarMap.get(id));
    body.append(
      h('div', { class: 'card' }, h('h3', null, 'Lernziele'), h('ul', { class: 'prose', style: { margin: 0, paddingLeft: '20px' } },
        h('li', null, `${words.length} Wörter lesen und verstehen`),
        L.newChars.length ? h('li', null, `${L.newChars.length} neue Zeichen schreiben: `, h('span', { class: 'han', style: { fontSize: '20px' } }, L.newChars.join(' '))) : null,
        g.map((x) => h('li', null, 'Grammatik: ', x.title)))),
      h('div', { class: 'card mt' }, h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, 'Wörter dieser Lektion'), h('span', { class: 'small muted' }, 'Antippen für Details')),
        h('table', { class: 'word-table mt-s' }, h('tbody', null, words.map((w) => {
          const m = meaning(w, settings);
          return h('tr', { onclick: () => wordModal(w, settings) }, h('td', { class: 'w-h' }, w.h), h('td', { class: 'w-p' }, w.p), h('td', null, m.text, m.lang === 'en' ? h('span', { class: 'chip', style: { marginLeft: '6px' } }, 'EN') : null), h('td', { style: { width: '50px' } }, speakBtn(w)));
        })))),
      h('div', { class: 'row mt', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: () => complete('intro') }, 'Weiter: Vokabeln →')));
  }

  async function vocab() {
    const items = words.map((w) => ({ type: 'flash', word: w }));
    return runSession(body, items, { title: 'Vokabeln lernen', source: 'lesson', onFinish: () => complete('vocab') });
  }

  async function write() {
    let k = state.charIdx || 0;
    let current = null;
    const area = h('div');
    const nav = h('div', { class: 'row between mb' });
    async function show() {
      if (current) current.destroy();
      clear(area); clear(nav);
      const c = L.newChars[k];
      state.charIdx = k; save();
      nav.append(h('div', { class: 'row' }, L.newChars.map((x, j) => h('button', { class: 'btn small ' + (j === k ? '' : 'secondary'), style: { fontFamily: 'var(--font-han)', fontSize: '20px' }, onclick: () => { k = j; show(); } }, x))),
        h('button', { class: 'btn', onclick: () => { if (k < L.newChars.length - 1) { k++; show(); } else { state.charIdx = 0; complete('write'); } } }, k < L.newChars.length - 1 ? 'Nächstes Zeichen →' : 'Weiter →'));
      current = await charPractice(c, { stage: 2 });
      area.appendChild(current.el);
    }
    body.append(h('p', { class: 'muted' }, 'Für jedes neue Zeichen: Strichfolge ansehen → nachzeichnen → mit Hilfe schreiben. „Ohne Hilfe“ folgt im Abschlusstest und in der Wiederholung.'), nav, area);
    await show();
    return { destroy: () => current && current.destroy() };
  }

  function grammar() {
    const g = D.grammarMap.get(L.grammar[0]);
    const exBox = h('div', { class: 'mt' });
    body.append(h('h2', null, g.title), grammarDetail(g), exBox);
    exBox.appendChild(h('button', { class: 'btn', onclick: () => grammarExercises(exBox, g, (r) => {
      clear(exBox).append(resultsView(r, { title: 'Grammatikübung' }), h('div', { class: 'row mt', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: () => complete('grammar') }, 'Weiter →')));
      exBox.querySelector('.btn-row')?.remove();
    }) }, 'Übungen starten'));
  }

  async function reading() {
    const known = await knownWords();
    for (const x of L.words) known.add(x);
    // Satzbank-Sätze haben Pinyin für den ganzen Satz. Je Wort zeigen wir es nur, wenn die Lesungen genau übereinstimmen.
    const plain = (x) => x.toLowerCase().replace(/[^\p{L}]/gu, '');
    const lines = readLines.map((s) => {
      if (s.src === 'story') return { tokens: s.tokens, zh: s.zh, de: s.de };
      const tokens = parseText(s.zh, Math.max(3, s.level || 0));
      if (plain(tokens.map((t) => t.p || '').join('')) === plain(s.py)) return { tokens, zh: s.zh, de: s.de };
      return { ...s, tokens: tokens.map((t) => (t.punct ? t : { ...t, p: '' })) };
    });
    const r = await createReader(lines, { known });
    body.append(h('p', { class: 'muted' }, 'Sätze mit den Wörtern dieser Lektion. Lies sie zuerst ohne Hilfe und blende Pinyin oder Deutsch nur bei Bedarf ein.'), r.el,
      h('div', { class: 'row mt', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: async () => { await logEvent('reading', L.id, true); complete('reading'); } }, 'Weiter: Abschlusstest →')));
    return r;
  }

  async function test() {
    const items = buildItems(shuffle(words), 'mixed', { max: 10, writeChars: false }).filter((x) => x.type !== 'write');
    for (const c of shuffle(L.newChars).slice(0, 3)) {
      const w = words.find((x) => x.h.includes(c));
      items.push({ type: 'write', word: w, char: c });
    }
    for (const id of L.grammar) for (const ex of D.grammarMap.get(id).exercises.slice(0, 2)) items.push({ type: 'grammar', ex });
    return runSession(body, shuffle(items), {
      title: 'Abschlusstest', source: 'lesson',
      onFinish: async (results) => {
        const score = Math.round((results.filter((r) => r.ok).length / results.length) * 100);
        const wasDone = state.status === 'done';
        const passed = score >= PASS || wasDone;
        state = { ...state, status: passed ? 'done' : 'active', score: Math.max(score, state.score || 0), lastScore: score, completedAt: passed ? (state.completedAt || Date.now()) : null, step: passed ? 'intro' : 'test', done: [...new Set([...state.done, 'test'])] };
        await save();
        await logEvent('lesson', L.id, score >= PASS, { score });
        updateDueBadge();
        const next = D.lessons[D.lessons.indexOf(L) + 1];
        clear(body).appendChild(passed
          ? resultsView(results, { title: `Lektion ${L.index + 1} abgeschlossen – gespeichert`, onRetry: () => go('test'), backHref: next ? `#/lesson/${next.id}` : '#/path', backLabel: next ? 'Nächste Lektion →' : 'Zum Lernpfad' })
          : resultsView(results, { title: `Noch nicht bestanden (ab ${PASS} %) – Fortschritt gespeichert`, onRetry: () => go('test'), backHref: `#/lesson/${L.id}`, backLabel: 'Lektion wiederholen' }));
        if (passed && !wasDone) body.appendChild(await journeyNote(L));
      },
    });
  }

  view.append(
    h('a', { class: 'back', href: `#/path/${L.level}` }, '‹ Lernpfad'),
    h('div', { class: 'page-head' }, h('div', null, h('div', { class: 'eyebrow' }, `${LEVEL_INFO[L.level].name} · Station ${L.chapter + 1}`), h('h1', null, `Lektion ${L.index + 1}`), h('p', { class: 'lead' }, h('span', { class: 'han' }, L.words.join(' · '))))),
    pills, body);
  await go(STEPS.some((s) => s.id === state.step) ? state.step : 'intro');
  return { destroy: () => cleanup && cleanup() };
}

export async function wordModal(w, settings) {
  const { sentencesFor } = await import('../data.js');
  const row = (await db.words.get(w.h)) || null;
  const m = meaning(w, settings);
  const saveBtn = h('button', { class: 'btn small secondary' }, row?.saved ? '★ In meiner Liste' : '☆ Zu meiner Liste');
  saveBtn.addEventListener('click', async () => {
    const cur = (await db.words.get(w.h)) || { h: w.h, level: w.level, correct: 0, wrong: 0 };
    cur.saved = !cur.saved;
    await db.words.put(cur);
    saveBtn.textContent = cur.saved ? '★ In meiner Liste' : '☆ Zu meiner Liste';
  });
  const chars = [...w.h].filter((c) => D.chars[c]);
  const body = h('div', null,
    h('div', { class: 'row' }, h('span', { class: 'big-han', style: { fontSize: '64px' } }, w.h), speakBtn(w)),
    h('div', { class: 'row' }, h('span', { style: { fontSize: '22px' } }, w.p), !hasRecording(w) && hasSyllables(w.p) ? h('button', { class: 'btn small secondary', title: 'Echte Aufnahmen der einzelnen Silben', onclick: () => speakSyllables(w.p) }, 'Silben einzeln hören') : null),
    h('div', { style: { fontSize: '19px', marginTop: '6px' } }, m.text, m.lang === 'en' ? h('span', { class: 'chip', style: { marginLeft: '6px' } }, 'EN · CC-CEDICT') : null),
    w.de && w.en && settings.meaningLang !== 'en' ? h('div', { class: 'small muted' }, 'EN: ', w.en) : null,
    w.n ? h('div', { class: 'notice info mt-s' }, w.n) : null,
    sentencesFor(w.h, 3).map((s) => h('div', { class: 'example' }, speakBtn(s.zh), h('div', null, h('div', { class: 'ex-zh' }, s.zh), h('div', { class: 'ex-py' }, s.py), h('div', { class: 'ex-de' }, s.de)))),
    chars.length ? h('div', { class: 'mt-s' }, h('div', { class: 'eyebrow' }, 'Zeichen'), h('div', { class: 'row mt-s' }, chars.map((c) => {
      const i = D.chars[c];
      return h('a', { class: 'tile', href: `#/char/${c}`, style: { minHeight: 'auto', padding: '12px 16px' }, onclick: () => document.querySelector('.modal-bg')?.remove() }, h('div', { class: 'han', style: { fontSize: '30px' } }, c), h('div', { class: 'tiny muted' }, `${i.s} Striche${i.r ? ' · ' + i.r : ''}${decomp(i.d) ? ' · ' + decomp(i.d) : ''}`));
    }))) : null,
    h('div', { class: 'row mt' }, saveBtn, h('span', { class: 'tiny muted' }, `${LEVEL_INFO[w.level].name} · ${w.c ? 'kuratiert' : 'automatisch aus CC-CEDICT, ungeprüft'}`)));
  await modal({ title: null, body });
}
