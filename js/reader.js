// Lese-Ansicht: Zeichen mit zuschaltbarem Pinyin und Deutsch, Wort antippen, vorlesen lassen.
import { h, seg, modal } from './ui.js';
import { D, LEVEL_INFO } from './data.js';
import { db, getSettings, setSetting } from './db.js';
import { speak, speakBtn, speakIcon, stopSpeaking } from './tts.js';

/** Gelernte Wörter: mindestens einmal richtig beantwortet oder aus abgeschlossenen Lektionen. */
export async function knownWords() {
  const known = new Set();
  for (const w of await db.words.toArray()) if ((w.reps || 0) > 0 || (w.correct || 0) > 0) known.add(w.h);
  for (const l of await db.lessons.toArray()) if (l.status === 'done') for (const w of D.lessonMap.get(l.id)?.words || []) known.add(w);
  return known;
}

export function coverage(vocab, known) {
  return vocab.length ? Math.round((vocab.filter((w) => known.has(w)).length / vocab.length) * 100) : 0;
}

/** Satz-Tokens → Wortblöcke; Satzzeichen hängen am Wort, damit sie nicht allein in die nächste Zeile rutschen. */
function wordEls(tokens, known, onWord) {
  const els = [];
  let lead = '';
  for (const t of tokens) {
    if (t.punct) {
      if ('“‘《（'.includes(t.t) || !els.length) lead += t.t;
      else els[els.length - 1].querySelector('.r-h').append(h('span', { class: 'r-pu' }, t.t));
      continue;
    }
    const isNew = t.w && known && !known.has(t.t);
    els.push(h('button', { type: 'button', class: 'r-w' + (isNew ? ' new' : '') + (!t.w ? ' extra' : ''), onclick: () => onWord(t) },
      h('span', { class: 'r-h' }, lead ? h('span', { class: 'r-pu' }, lead) : null, t.t),
      h('span', { class: 'r-p' }, t.p || '\u00a0'),
      h('span', { class: 'r-g' }, t.g || '\u00a0')));
    lead = '';
  }
  return els;
}

/** lines: [{tokens, zh, de, py?}] – py gesetzt: Pinyin als ganze Zeile statt je Wort. */
export async function createReader(lines, { known = null, controls = true } = {}) {
  const s = await getSettings();
  const box = h('div', { class: 'reader', lang: 'zh-CN' });
  const setView = () => { box.dataset.py = s.readPinyin; box.dataset.de = s.readGerman; box.dataset.size = s.readSize; };
  setView();

  const onWord = async (t) => {
    if (t.w && !t.fixed) { const { wordModal } = await import('./views/lesson.js'); wordModal(t.w, s); return; }
    modal({ title: null, body: h('div', null, h('div', { class: 'row' }, h('span', { class: 'big-han', style: { fontSize: '56px' } }, t.t), speakBtn({ h: t.t, p: t.p })), h('div', { style: { fontSize: '22px' } }, t.p), h('div', { style: { fontSize: '19px' } }, t.g), !t.w ? h('p', { class: 'small muted' }, D.wordMap.has(t.t) ? `Gehört zur Wortliste ${LEVEL_INFO[D.wordMap.get(t.t).level].name}.` : 'Steht nicht als eigener Eintrag in den HSK-Wortlisten.') : null) });
  };

  const rows = lines.map((l) => {
    const el = h('div', { class: 'r-line' + (l.py ? ' whole' : '') },
      h('div', { class: 'r-zh' }, wordEls(l.tokens, known, onWord), h('span', { class: 'r-sp' }, speakBtn(l.zh))),
      l.py ? h('div', { class: 'r-pyline', lang: 'zh-Latn' }, l.py) : null,
      l.de ? h('div', { class: 'r-de', lang: 'de' }, l.de) : null);
    box.appendChild(el);
    return el;
  });

  let playing = 0;
  const playLabel = () => playBtn.replaceChildren(speakIcon(), 'Vorlesen');
  const playBtn = h('button', { class: 'btn small secondary' });
  playLabel();
  const stop = () => { if (!playing) return; playing = 0; stopSpeaking(); rows.forEach((r) => r.classList.remove('now')); playLabel(); };
  playBtn.addEventListener('click', async () => {
    if (playing) { stop(); return; }
    const run = playing = Date.now();
    playBtn.textContent = '■ Stopp';
    for (let i = 0; i < lines.length && playing === run; i++) {
      rows.forEach((r, k) => r.classList.toggle('now', k === i));
      rows[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await speak(lines[i].zh);
    }
    if (playing === run) stop();
  });

  const pick = (key) => (v) => { setSetting(key, v); s[key] = v; setView(); };
  const bar = controls ? h('div', { class: 'card r-controls' },
    h('div', { class: 'row' }, h('strong', null, 'Pinyin'), seg([{ value: 'off', label: 'Aus' }, ...(known ? [{ value: 'new', label: 'Nur neue Wörter' }] : []), { value: 'on', label: 'An' }], s.readPinyin, pick('readPinyin'))),
    h('div', { class: 'row' }, h('strong', null, 'Deutsch'), seg([{ value: 'off', label: 'Aus' }, { value: 'word', label: 'Pro Wort' }, { value: 'line', label: 'Pro Satz' }], s.readGerman, pick('readGerman'))),
    h('div', { class: 'row' }, h('strong', null, 'Schrift'), seg([{ value: 's', label: 'A' }, { value: 'm', label: 'A+' }, { value: 'l', label: 'A++' }], s.readSize, pick('readSize')), playBtn)) : null;
  return { el: h('div', { class: 'stack' }, bar, box), destroy: stop };
}

/** Kleine Verständnisfragen unter einer Geschichte. */
export function quizBox(quiz, onDone) {
  let answered = 0, right = 0;
  return h('div', { class: 'card mt' }, h('h3', null, 'Verstanden?'), quiz.map((q) => {
    const btns = q.o.map((o) => h('button', { class: 'option' }, o));
    btns.forEach((b, i) => b.addEventListener('click', () => {
      btns.forEach((x, k) => { x.disabled = true; if (k === q.a) x.classList.add('correct'); });
      if (i !== q.a) b.classList.add('wrong'); else right++;
      if (++answered === quiz.length) onDone(right, quiz.length);
    }));
    return h('div', { class: 'mt-s mb' }, h('div', { style: { fontWeight: 600 } }, q.q), h('div', { class: 'options', style: { marginTop: '10px' } }, btns));
  }));
}
