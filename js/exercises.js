// Übungsmaschine: erzeugt und führt gemischte Übungen aus (Vokabeln, Sätze, Schreiben, Grammatik).
import { h, clear, shuffle, bar } from './ui.js';
import { D, meaning, sentencesFor, segment } from './data.js';
import { getSettings, db } from './db.js';
import { reviewWord } from './srs.js';
import { speak, speakBtn, speakIcon, canSpeak, warmAudio } from './tts.js';
import { writeTask } from './writing/task.js';

export const MODES = {
  flash: { label: 'Aus dem Gedächtnis abrufen', short: 'Abrufen' },
  'zh-de': { label: 'Chinesisch → Deutsch', short: '中 → DE' },
  'de-zh': { label: 'Deutsch → Chinesisch', short: 'DE → 中' },
  'py-zh': { label: 'Pinyin → Schriftzeichen', short: 'Pinyin → 字' },
  'zh-py': { label: 'Schriftzeichen erkennen (Lesung)', short: '字 → Pinyin' },
  cloze: { label: 'Lückentext', short: 'Lücke' },
  order: { label: 'Vokabeln in Sätzen verwenden (Satzbau)', short: 'Satzbau' },
  write: { label: 'Schriftzeichen selbst schreiben', short: 'Schreiben' },
  dictate: { label: 'Diktat: hören und schreiben', short: 'Diktat' },
  mixed: { label: 'Gemischt', short: 'Mix' },
};

function distractors(word, n, key) {
  const pool = D.words[word.level].filter((w) => w.h !== word.h && w[key] && w[key] !== word[key]);
  const sameLen = pool.filter((w) => w.h.length === word.h.length);
  const src = sameLen.length >= n * 3 ? sameLen : pool;
  const out = [];
  const seen = new Set([word[key]]);
  for (const w of shuffle(src)) { if (!seen.has(w[key])) { seen.add(w[key]); out.push(w); } if (out.length >= n) break; }
  return out;
}

/** Baut Übungsaufgaben für eine Wortliste. */
export function buildItems(words, mode, { max = 20, writeChars = true } = {}) {
  const items = [];
  const modesFor = (w) => {
    const m = ['zh-de', 'de-zh', 'py-zh', 'zh-py'];
    if (sentencesFor(w.h, 1).length) m.push('cloze');
    if (writeChars) m.push('write');
    return m;
  };
  for (const w of words) {
    let m = mode;
    if (mode === 'mixed') m = shuffle(modesFor(w))[0];
    if (m === 'cloze') {
      const s = shuffle(sentencesFor(w.h, 6))[0];
      if (!s) { items.push({ type: 'zh-de', word: w }); continue; }
      items.push({ type: 'cloze', word: w, sentence: s });
    } else if (m === 'order') {
      const s = shuffle(sentencesFor(w.h, 12).filter((x) => x.src !== 'story' && x.tokens.filter((t) => !t.punct).length >= 3 && x.tokens.length <= 10))[0];
      if (s) items.push({ type: 'order', word: w, sentence: s });
      else items.push({ type: 'de-zh', word: w });
    } else if (m === 'write') {
      const chars = [...w.h].filter((c) => D.chars[c]);
      const c = shuffle(chars)[0];
      if (c) items.push({ type: 'write', word: w, char: c });
      else items.push({ type: 'de-zh', word: w });
    } else items.push({ type: m, word: w });
    if (items.length >= max) break;
  }
  return items;
}

/**
 * Führt eine Übungssitzung aus.
 * onFinish(results) – results: [{item, ok}]
 */
export async function runSession(container, items, { title = 'Übung', onFinish = () => {}, srs = true, source = 'vocab' } = {}) {
  const settings = await getSettings();
  const results = [];
  let i = 0;
  let cleanup = null;
  const head = h('div', { class: 'ex-progress' });
  const body = h('div');
  const wrap = h('div', { class: 'exercise' }, h('div', { class: 'row between mb' }, h('h2', { style: { margin: 0 } }, title)), head, body);
  clear(container).appendChild(wrap);

  async function next() {
    if (cleanup) { cleanup(); cleanup = null; }
    if (i >= items.length) { onFinish(results); return; }
    clear(head).append(bar((i / items.length) * 100), h('span', { class: 'small muted' }, `${i + 1} / ${items.length}`));
    clear(body);
    const item = items[i];
    warmAudio(items.slice(i, i + 2).filter((x) => x.word).map((x) => x.word));
    const done = async (ok, grade) => {
      results.push({ item, ok });
      if (srs && item.word && item.type !== 'write') await reviewWord(item.word, grade ?? (ok ? 2 : 0), source);
    };
    const advance = () => { i++; next(); };
    cleanup = await renderItem(body, item, settings, done, advance);
  }
  next();
  return { destroy: () => cleanup && cleanup() };
}

function wordInfo(w, settings, { showPinyin = true } = {}) {
  const m = meaning(w, settings);
  const ex = sentencesFor(w.h, 2);
  return h('div', { class: 'reveal-box' },
    h('div', { class: 'row' }, h('span', { class: 'mid-han' }, w.h), speakBtn(w), showPinyin ? h('span', { class: 'prompt-sub', style: { margin: 0 } }, w.p) : null),
    h('div', { style: { fontSize: '19px', marginTop: '4px' } }, m.text, m.lang === 'en' ? h('span', { class: 'chip', style: { marginLeft: '8px' } }, 'EN') : null),
    w.n ? h('div', { class: 'small muted mt-s' }, '💡 ', w.n) : null,
    ex.length ? h('div', { class: 'mt-s' }, ex.map((s) => h('div', { class: 'example' }, h('div', null, h('div', { class: 'ex-zh' }, s.zh), h('div', { class: 'ex-py' }, s.py), h('div', { class: 'ex-de' }, s.de)), speakBtn(s.zh)))) : null);
}

function mcItem(body, { prompt, options, correctIndex, hanOptions, onAnswer, after }) {
  const fb = h('div', { class: 'feedback' });
  const nextBtn = h('button', { class: 'btn mt-s hidden' }, 'Weiter →');
  const opts = options.map((o, k) => {
    const b = h('button', { class: 'option' + (hanOptions ? ' han-opt' : '') }, o);
    b.addEventListener('click', () => {
      const ok = k === correctIndex;
      opts.forEach((x, j) => { x.disabled = true; if (j === correctIndex) x.classList.add('correct'); });
      if (!ok) b.classList.add('wrong');
      fb.className = 'feedback show ' + (ok ? 'ok' : 'err');
      clear(fb).append(h('strong', null, ok ? 'Richtig!' : 'Leider falsch.'), after ? after(ok) : null);
      nextBtn.classList.remove('hidden');
      nextBtn.focus();
      onAnswer(ok);
    });
    return b;
  });
  body.append(prompt, h('div', { class: 'options' }, opts), fb, h('div', { class: 'row', style: { justifyContent: 'flex-end' } }, nextBtn));
  return nextBtn;
}

async function renderItem(body, item, settings, done, advance) {
  const w = item.word;
  const pinyinOn = settings.showPinyin;
  if (item.type === 'flash') {
    const reveal = h('div', { class: 'hidden' });
    const grades = h('div', { class: 'grade-row hidden' },
      [['Nochmal', '< 10 Min', 0, 'danger'], ['Schwer', '', 1, 'secondary'], ['Gut', '', 2, ''], ['Leicht', '', 3, 'ok']].map(([l, s, g, k]) =>
        h('button', { class: 'btn ' + k, onclick: async () => { await done(g > 0, g); advance(); } }, l, s ? h('small', null, s) : null)));
    const showBtn = h('button', { class: 'btn block mt', onclick: () => { reveal.classList.remove('hidden'); grades.classList.remove('hidden'); showBtn.classList.add('hidden'); speak(w); } }, 'Aufdecken');
    reveal.appendChild(wordInfo(w, settings));
    body.append(h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Erinnerst du dich? Lesung und Bedeutung'), h('div', { class: 'big-han' }, w.h), reveal), showBtn, grades);
    return null;
  }
  if (item.type === 'zh-de' || item.type === 'de-zh' || item.type === 'py-zh' || item.type === 'zh-py') {
    const key = item.type === 'zh-py' ? 'p' : item.type === 'zh-de' ? (meaning(w, settings).lang === 'de' ? 'de' : 'en') : 'h';
    const ds = distractors(w, 3, key === 'h' ? 'h' : key);
    const all = shuffle([w, ...ds]);
    const correctIndex = all.indexOf(w);
    let prompt, options, hanOptions = false;
    if (item.type === 'zh-de') {
      prompt = h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Was bedeutet das?'), h('div', { class: 'big-han' }, w.h), pinyinOn ? h('div', { class: 'prompt-sub' }, w.p) : null);
      options = all.map((x) => meaning(x, settings).text);
    } else if (item.type === 'de-zh') {
      const m = meaning(w, settings);
      prompt = h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Welche Schriftzeichen passen?'), h('div', { class: 'prompt-text' }, m.text), m.lang === 'en' ? h('div', { class: 'tiny muted' }, 'Englisch (CC-CEDICT) – deutsche Übersetzung folgt') : null);
      options = all.map((x) => x.h); hanOptions = true;
    } else if (item.type === 'py-zh') {
      prompt = h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Welche Schriftzeichen haben diese Lesung?'), h('div', { class: 'prompt-text', style: { fontSize: '34px' } }, w.p), h('div', { class: 'mt-s' }, speakBtn(w)));
      options = all.map((x) => x.h); hanOptions = true;
    } else {
      prompt = h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Wie liest man das?'), h('div', { class: 'big-han' }, w.h));
      options = all.map((x) => x.p);
    }
    mcItem(body, { prompt, options, correctIndex, hanOptions, onAnswer: (ok) => { done(ok); speak(w); }, after: () => wordInfo(w, settings) }).addEventListener('click', advance);
    return null;
  }
  if (item.type === 'cloze') {
    const s = item.sentence;
    const ds = distractors(w, 3, 'h');
    const all = shuffle([w, ...ds]);
    let used = false;
    const line = h('div', { class: 'cloze' }, s.tokens.map((t) => (t.t === w.h && !used ? (used = true, h('span', { class: 'gap' }, '　')) : t.t)));
    const prompt = h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Lückentext: Welches Wort fehlt?'), line, h('div', { class: 'muted mt-s' }, s.de));
    mcItem(body, { prompt, options: all.map((x) => x.h), correctIndex: all.indexOf(w), hanOptions: true, onAnswer: (ok) => { done(ok); line.querySelector('.gap').textContent = w.h; }, after: () => h('div', { class: 'fb-body' }, h('div', { class: 'han', style: { fontSize: '20px' } }, s.zh), h('div', { class: 'muted' }, s.py), speakBtn(s.zh)) }).addEventListener('click', advance);
    return null;
  }
  if (item.type === 'order' || item.type === 'grammar-order') {
    const s = item.sentence;
    const toks = s.tokens.filter((t) => !t.punct).map((t) => t.t);
    const punct = s.zh.match(/[。？！?!]$/)?.[0] || '';
    const answer = [];
    const target = h('div', { class: 'tokens target' });
    const pool = h('div', { class: 'tokens' });
    const fb = h('div', { class: 'feedback' });
    const checkBtn = h('button', { class: 'btn', disabled: true }, 'Prüfen');
    const nextBtn = h('button', { class: 'btn hidden', onclick: advance }, 'Weiter →');
    const shuffled = shuffle(toks.map((t, k) => ({ t, k })));
    const renderTokens = () => {
      clear(target).append(...answer.map((a, idx) => h('button', { class: 'token', onclick: () => { answer.splice(idx, 1); renderTokens(); } }, a.t)));
      clear(pool).append(...shuffled.map((x) => h('button', { class: 'token' + (answer.includes(x) ? ' used' : ''), onclick: () => { if (!answer.includes(x)) { answer.push(x); renderTokens(); } } }, x.t)));
      checkBtn.disabled = answer.length !== toks.length;
    };
    checkBtn.addEventListener('click', () => {
      const built = answer.map((a) => a.t).join('') + punct;
      const ok = built === s.zh || (s.alt || []).includes(built);
      fb.className = 'feedback show ' + (ok ? 'ok' : 'err');
      clear(fb).append(h('strong', null, ok ? 'Richtig!' : 'Nicht ganz.'), h('div', { class: 'fb-body' }, h('div', { class: 'han', style: { fontSize: '22px' } }, s.zh), h('div', { class: 'muted' }, s.py), speakBtn(s.zh)));
      checkBtn.classList.add('hidden'); nextBtn.classList.remove('hidden');
      done(ok);
    });
    renderTokens();
    body.append(h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Bilde den Satz'), h('div', { class: 'prompt-text' }, s.de), target, pool), fb, h('div', { class: 'row mt-s', style: { justifyContent: 'flex-end' } }, checkBtn, nextBtn));
    return null;
  }
  if (item.type === 'write') {
    const m = meaning(w, settings);
    const masked = [...w.h].map((c) => (c === item.char ? '□' : c)).join('');
    const task = await writeTask({ char: item.char, mode: 'memory', onResult: async (r) => {
      if (!item._answered) { item._answered = true; await done(r.recognized); }
    }, onNext: advance, autoNextLabel: 'Weiter →' });
    body.append(h('div', { class: 'write-layout' },
      h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Schreibe das fehlende Zeichen aus dem Gedächtnis'),
        h('div', { class: 'big-han' }, masked), h('div', { class: 'prompt-sub' }, w.p), h('div', { style: { fontSize: '19px', marginTop: '8px' } }, m.text), h('div', { class: 'mt-s' }, speakBtn(w)),
        h('div', { class: 'btn-row mt' },
          h('button', { class: 'btn small ghost', onclick: async (e) => {
            if (!item._answered) { item._answered = true; await done(false); }
            e.target.replaceWith(h('button', { class: 'btn small', onclick: advance }, 'Weiter →'));
            (await import('./writing/task.js')).showAnimationModal(item.char);
          } }, 'Ich weiß es nicht – zeigen'))),
      task.el));
    return () => task.destroy();
  }
  if (item.type === 'dictate') return renderDictation(body, w, settings, done, advance);
  if (item.type === 'similar') {
    const m = meaning(w, settings);
    const prompt = h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Welches Zeichen gehört hierher?'),
      h('div', { class: 'big-han' }, w.h.replace(item.char, '□')), h('div', { class: 'prompt-sub' }, w.p), h('div', { style: { fontSize: '19px', marginTop: '8px' } }, m.text));
    mcItem(body, { prompt, options: item.options, correctIndex: item.options.indexOf(item.char), hanOptions: true, onAnswer: (ok) => { done(ok); prompt.querySelector('.big-han').textContent = w.h; speak(w); }, after: () => wordInfo(w, settings) }).addEventListener('click', advance);
    return null;
  }
  if (item.type === 'grammar') return renderGrammarExercise(body, item.ex, done, advance);
  return null;
}

/** Diktat: Wort hören, jedes Zeichen aus dem Gedächtnis schreiben. */
function renderDictation(body, w, settings, done, advance) {
  const chars = [...w.h];
  const m = meaning(w, settings);
  // Gleich klingende Wörter lassen sich nur über die Bedeutung unterscheiden.
  const ambiguous = chars.length === 1 || [...D.wordMap.values()].some((x) => x.h !== w.h && x.p === w.p);
  const noVoice = !canSpeak(w);
  const slots = chars.map(() => '□');
  const line = h('div', { class: 'big-han' }, slots.join(''));
  const hint = h('div', { class: 'mt-s', style: { fontSize: '19px' } }, ambiguous || noVoice ? m.text : h('button', { class: 'btn small ghost', onclick: () => { hint.textContent = m.text; } }, 'Bedeutung zeigen'));
  const giveUp = h('button', { class: 'btn small ghost' }, 'Weiß ich nicht');
  const area = h('div');
  let k = 0, allOk = true, cur = null, dead = false;
  body.append(h('div', { class: 'write-layout' },
    h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Hör zu und schreibe das Wort'),
      h('div', { class: 'btn-row', style: { justifyContent: 'center' } }, h('button', { class: 'btn', onclick: () => speak(w) }, speakIcon(), 'Anhören'), h('button', { class: 'btn secondary', onclick: () => speak(w, { slow: true }) }, 'Langsam')),
      line, hint, noVoice ? h('div', { class: 'notice mt-s' }, `Für dieses Wort gibt es weder eine Aufnahme noch eine Computerstimme. Statt Ton: ${w.p}`) : null,
      h('div', { class: 'mt' }, giveUp)),
    area));

  async function nextChar() {
    cur?.destroy(); cur = null;
    if (k >= chars.length) {
      giveUp.remove();
      await done(allOk);
      area.replaceChildren(h('div', { class: 'card' }, h('h3', null, allOk ? 'Alles richtig!' : 'Noch nicht ganz.'), wordInfo(w, settings), h('div', { class: 'row mt', style: { justifyContent: 'flex-end' } }, h('button', { class: 'btn', onclick: advance }, 'Weiter →'))));
      return;
    }
    let first = true;
    const at = k;
    const reveal = () => { slots[at] = chars[at]; line.textContent = slots.join(''); };
    const task = await writeTask({ char: chars[at], mode: 'memory', onNext: () => { reveal(); k++; nextChar(); }, autoNextLabel: at < chars.length - 1 ? 'Nächstes Zeichen →' : 'Fertig →',
      onResult: (r) => { if (first) { first = false; if (!r.recognized) allOk = false; } if (r.recognized) reveal(); } });
    if (dead) { task.destroy(); return; }
    cur = task;
    area.replaceChildren(h('p', { class: 'small muted', style: { marginTop: 0, textAlign: 'center' } }, `Zeichen ${at + 1} von ${chars.length}`), task.el);
    giveUp.onclick = async () => { allOk = false; reveal(); (await import('./writing/task.js')).showAnimationModal(chars[at]); k++; nextChar(); };
  }
  nextChar();
  if (!noVoice) speak(w);
  return () => { dead = true; cur?.destroy(); };
}

export function renderGrammarExercise(body, ex, done, advance) {
  if (ex.type === 'order') {
    return renderItem(body, { type: 'grammar-order', sentence: { ...ex, py: ex.py || '', tokens: segment(ex.zh, 7) } }, {}, done, advance);
  }
  const options = ex.options;
  const prompt = ex.type === 'fill'
    ? h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Ergänze die Lücke'), h('div', { class: 'cloze' }, ex.zh.split('＿＿').flatMap((p, k, arr) => (k < arr.length - 1 ? [p, h('span', { class: 'gap' }, '　')] : [p]))), ex.de ? h('div', { class: 'muted mt-s' }, ex.de) : null)
    : h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, 'Grammatik'), h('div', { class: 'prompt-text' }, ex.q));
  const btn = mcItem(body, { prompt, options, correctIndex: ex.answer, hanOptions: ex.type === 'fill', onAnswer: (ok) => { done(ok); const g = prompt.querySelector('.gap'); if (g) g.textContent = options[ex.answer]; }, after: () => (ex.explain ? h('div', { class: 'fb-body' }, ex.explain) : null) });
  btn.addEventListener('click', advance);
  return null;
}

export function resultsView(results, { title = 'Auswertung', onRetry, backHref = '#/home', backLabel = 'Zurück' } = {}) {
  const ok = results.filter((r) => r.ok).length;
  const pct = results.length ? Math.round((ok / results.length) * 100) : 0;
  const wrong = results.filter((r) => !r.ok);
  return h('div', { class: 'exercise' },
    h('div', { class: 'prompt-card' }, h('div', { class: 'prompt-type' }, title), h('div', { class: 'big-han', style: { fontSize: '72px' } }, pct + '%'), h('div', { class: 'prompt-sub' }, `${ok} von ${results.length} richtig`)),
    wrong.length ? h('div', { class: 'card mt' }, h('h3', null, 'Fehleranalyse'), h('p', { class: 'small muted' }, 'Diese Inhalte werden in der Wiederholung bevorzugt abgefragt.'),
      wrong.map((r) => {
        const w = r.item.word;
        const label = r.item.type === 'write' ? `Zeichen ${r.item.char} schreiben` : r.item.type === 'similar' ? 'Ähnliche Zeichen' : r.item.sentence ? 'Satz' : MODES[r.item.type]?.short || r.item.type;
        return h('div', { class: 'list-row' }, h('span', { class: 'mid-han', style: { fontSize: '28px', minWidth: '70px' } }, r.item.char || (w ? w.h : '')), h('div', { style: { flex: 1 } }, h('div', null, w ? `${w.p} – ${w.de || w.en}` : (r.item.sentence?.zh || r.item.ex?.zh || r.item.ex?.q || '')), h('div', { class: 'tiny muted' }, label)), w ? speakBtn(w) : null);
      })) : h('div', { class: 'notice info mt' }, 'Keine Fehler – sehr gut!'),
    h('div', { class: 'btn-row mt' }, onRetry ? h('button', { class: 'btn secondary', onclick: onRetry }, 'Nochmal üben') : null, h('a', { class: 'btn', href: backHref }, backLabel)));
}

export async function knownWordCount() { return db.words.where('due').above(0).count(); }
