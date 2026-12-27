// Lädt Lerninhalte und baut daraus Lernpfad, Zeichenliste und Satzbank.
import { GRAMMAR } from './content/grammar.js';
import { SENTENCES } from './content/sentences.js';
import { STORIES } from './content/stories.js';
import { STORIES_HIGH } from './content/stories-high.js';

export const LESSON_SIZE = 10;
export const CHAPTER_SIZE = 6;
export const LEVELS = [1, 2, 3, 4, 5, 6, 7]; // 7 steht für HSK 7–9 (im Standard eine gemeinsame Wortliste)
const BASE_LEVEL = 3; // Satzbank, Grammatik und Geschichten bis HSK 3 werden nur mit diesem Wortschatz zerlegt
export const LEVEL_INFO = {
  1: { name: 'HSK 1', title: 'Grundlagen', desc: 'Pinyin, erste Zeichen, einfache Sätze und Dialoge.' },
  2: { name: 'HSK 2', title: 'Erweiterung', desc: 'Mehr Wortschatz, Zeit- und Ortsangaben, Alltagsgespräche.' },
  3: { name: 'HSK 3', title: 'Vertiefung', desc: 'Komplexere Grammatik, längere Texte, freies Formulieren.' },
  4: { name: 'HSK 4', title: 'Sicherheit', desc: 'Meinungen begründen, Alltag, Arbeit und Gesellschaft.' },
  5: { name: 'HSK 5', title: 'Ausbau', desc: 'Medientexte, abstrakte Begriffe, schriftlicher Ausdruck.' },
  6: { name: 'HSK 6', title: 'Fortgeschritten', desc: 'Anspruchsvolle Texte, Fachthemen, feine Unterschiede.' },
  7: { name: 'HSK 7–9', title: 'Meisterschaft', desc: 'Der Standard führt diese drei Stufen als eine gemeinsame Wortliste. Bedeutungen bisher auf Englisch (CC-CEDICT).' },
};

export const D = {
  source: '',
  words: {},
  wordMap: new Map(),
  chars: {},
  charList: {},
  lessons: [],
  lessonMap: new Map(),
  chapters: {},
  grammar: GRAMMAR,
  grammarMap: new Map(GRAMMAR.map((g) => [g.id, g])),
  sentences: [],
  stories: [],
  dict: null,
  strokes: {},
  maxWordLen: 4,
};

async function getJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

export async function loadCore() {
  const [w, c, wh, ch] = await Promise.all(['words', 'chars', 'words-high', 'chars-high'].map((f) => getJSON(`data/${f}.json`)));
  D.source = w.source;
  D.chars = { ...c, ...ch };
  for (const lvl of LEVELS) {
    D.words[lvl] = (w.levels[lvl] || wh.levels[lvl]).map((x, i) => ({ ...x, level: lvl, idx: i }));
    for (const x of D.words[lvl]) D.wordMap.set(x.h, x);
  }
  D.maxWordLen = Math.max(...[...D.wordMap.keys()].map((k) => k.length));
  buildLessons();
  buildStories();
  buildSentences();
}

function buildLessons() {
  for (const lvl of LEVELS) {
    const words = D.words[lvl];
    D.charList[lvl] = [];
    const n = Math.ceil(words.length / LESSON_SIZE);
    const lessons = [];
    for (let i = 0; i < n; i++) {
      const ws = words.slice(i * LESSON_SIZE, (i + 1) * LESSON_SIZE);
      const id = `${lvl}-${String(i + 1).padStart(2, '0')}`;
      const L = { id, level: lvl, index: i, chapter: Math.floor(i / CHAPTER_SIZE), words: ws.map((x) => x.h), newChars: [], grammar: [] };
      ws.forEach((x) => { x.lesson = id; });
      lessons.push(L);
    }
    // Neue Zeichen je Lektion (erstes Vorkommen im Lernpfad)
    for (const L of lessons) {
      for (const wh of L.words) for (const ch of wh) {
        const info = D.chars[ch];
        if (info && !info.lesson) { info.lesson = L.id; info.c = ch; L.newChars.push(ch); D.charList[lvl].push(ch); }
      }
    }
    // Grammatikpunkte gleichmäßig auf die Lektionen der Stufe verteilen
    const gs = GRAMMAR.filter((g) => g.level === lvl);
    gs.forEach((g, k) => {
      const at = Math.min(lessons.length - 1, Math.floor((k * lessons.length) / gs.length));
      lessons[at].grammar.push(g.id);
      g.lesson = lessons[at].id;
    });
    const chapters = [];
    for (const L of lessons) {
      if (!chapters[L.chapter]) chapters[L.chapter] = { level: lvl, index: L.chapter, lessons: [] };
      chapters[L.chapter].lessons.push(L);
    }
    D.chapters[lvl] = chapters;
    for (const L of lessons) { D.lessons.push(L); D.lessonMap.set(L.id, L); }
  }
}

// Häufige Wörter in Lesetexten, die nicht als eigener Eintrag in HSK 1–3 stehen: [Pinyin, Deutsch]
const EXTRA = {
  火车站: ['huǒchēzhàn', 'Bahnhof'], 着急: ['zháojí', 'besorgt'], 风景: ['fēngjǐng', 'Landschaft'], 安慰: ['ānwèi', 'trösten'], 祝贺: ['zhùhè', 'gratulieren'],
  却: ['què', 'jedoch'], 得意: ['déyì', 'stolz auf sich'], 另: ['lìng', 'anderer'], 撞: ['zhuàng', 'stoßen'], 运气: ['yùnqi', 'Glück'], 几乎: ['jīhū', 'fast'],
  寄: ['jì', 'schicken'], 声: ['shēng', 'Geräusch'], 咚: ['dōng', 'bumm'], 脱: ['tuō', 'ausziehen'], 附近: ['fùjìn', 'Nähe'], 激动: ['jīdòng', 'aufgewühlt'],
  小王: ['Xiǎo Wáng', '(Name)'], 小李: ['Xiǎo Lǐ', '(Name)'], 李: ['Lǐ', '(Name)'], 王: ['Wáng', '(Name)'], 睡不着: ['shuì bu zháo', 'nicht einschlafen'],
  天天: ['tiāntiān', 'jeden Tag'], 每天: ['měi tiān', 'jeden Tag'], 不管: ['bùguǎn', 'egal'], 坏事: ['huàishì', 'schlechte Sache'], 回信: ['huíxìn', 'Antwortbrief'],
  年轻人: ['niánqīngrén', 'junge Leute'], 看看: ['kànkan', 'ansehen'], 德国: ['Déguó', 'Deutschland'], 雨伞: ['yǔsǎn', 'Regenschirm'],
};
// Stellen, an denen die Längstmatch-Suche falsch trennt: [Wort, danach, Ergebnis] bzw. mit Vorgänger.
const RESPLIT = [['有时', '间', ['有', '时间']], ['十分', '钟', ['十', '分钟']], ['在家', '里', ['在', '家里']], ['走过', '来', ['走', '过来']], ['走过', '去', ['走', '过去']]];
const token = (t) => ({ t, w: D.wordMap.get(t) || null });
function fixSplits(toks) {
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    const a = toks[i], b = toks[i + 1], prev = out[out.length - 1];
    const r = b && RESPLIT.find((x) => x[0] === a.t && x[1] === b.t);
    if (r) { out.push(...r[2].map(token)); i++; }
    else if (a.t === '个人' && prev && /[一两二三四五六七八九十几这那每]$/.test(prev.t)) out.push(token('个'), token('人'));
    else if (a.t === '马上' && prev?.t === '从') out.push(token('马'), token('上'));
    else out.push(a);
  }
  return out;
}

// Greedy-Längstmatch-Segmentierung mit dem HSK-Wortschatz bis zur Stufe max.
const wordUpTo = (s, max) => { const w = D.wordMap.get(s); return w && w.level <= max ? w : null; };
export function segment(text, max = BASE_LEVEL) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (!/[㐀-鿿]/.test(ch)) { out.push({ t: ch, punct: true }); i++; continue; }
    let found = null;
    for (let len = Math.min(D.maxWordLen, text.length - i); len >= 1; len--) {
      const s = text.substr(i, len);
      if (wordUpTo(s, max) || EXTRA[s]) { found = s; break; }
    }
    if (!found) found = ch;
    out.push({ t: found, w: wordUpTo(found, max) });
    i += found.length;
  }
  return fixSplits(out);
}

// ---------- Lesetexte: Zeichenkette → Wörter mit Pinyin und Kurzbedeutung ----------
const PARTICLES = { 的: '·', 地: '·', 得: '·', 着: '·', 了: '·', 吧: '(Vorschlag)', 呢: '·', 吗: '(Frage)', 啊: '·' };
export function shortGloss(w) {
  if (!w) return '';
  if (PARTICLES[w.h]) return PARTICLES[w.h];
  const first = (w.de || w.en || '').split(';')[0].trim();
  if (/^(\S+ )?Zählwort/.test(first)) return '(Zählwort)';
  if (/^Präfix/.test(first)) return '·';
  const bare = first.replace(/\([^)]*\)/g, '').trim();
  return (bare || first).split(',')[0].trim();
}

const TONES = ['āēīōūǖĀĒĪŌŪ', 'áéíóúǘÁÉÍÓÚ', 'ǎěǐǒǔǚǍĚǏǑǓ', 'àèìòùǜÀÈÌÒÙ'];
function firstTone(p) {
  const syl = syllables(p || '')[0] || '';
  for (const ch of syl) { const i = TONES.findIndex((t) => t.includes(ch)); if (i >= 0) return i + 1; }
  return 0;
}
const NUM = /[第零一二三四五六七八九十]$/;
function applySandhi(toks) {
  toks.forEach((t, i) => {
    if (t.t !== '一' && t.t !== '不') return;
    const n = toks[i + 1], prev = toks[i - 1];
    if (!n || n.punct) return;
    const tone = firstTone(n.p);
    if (t.t === '不') { if (tone === 4) t.p = 'bú'; return; }
    if ((prev && NUM.test(prev.t)) || /^[月号二三四五六七八九十]/.test(n.t)) return;
    t.p = n.t === '个' || tone === 4 ? 'yí' : 'yì';
  });
  return toks;
}

/** [词|pinyin|Deutsch] legt ein Wort ausdrücklich fest, alles andere wird automatisch segmentiert. */
export function parseText(text, max = BASE_LEVEL) {
  const out = [];
  const plain = (s) => { for (const t of segment(s, max)) out.push(t.punct ? t : { ...t, p: t.w?.p || EXTRA[t.t]?.[0] || '', g: shortGloss(t.w) || EXTRA[t.t]?.[1] || '' }); };
  const re = /\[([^\]|]+)(?:\|([^\]|]*))?(?:\|([^\]]*))?\]/g;
  let last = 0;
  for (let m; (m = re.exec(text));) {
    plain(text.slice(last, m.index));
    const w = wordUpTo(m[1], max);
    out.push({ t: m[1], w, p: m[2] || w?.p || '', g: m[3] || shortGloss(w), fixed: !!m[2] });
    last = re.lastIndex;
  }
  plain(text.slice(last));
  return applySandhi(out);
}

const PUNCT = { '。': '.', '，': ',', '！': '!', '？': '?', '：': ':', '；': ';', '、': ',', '…': '…', '“': '„', '”': '“' };
export function tokensPinyin(toks) {
  let s = '';
  let open = true;
  for (const t of toks) {
    if (t.punct) { if (t.t === '“') { s += (s && !s.endsWith(' ') ? ' ' : '') + '„'; open = true; } else s += PUNCT[t.t] ?? t.t; continue; }
    s += (open ? '' : ' ') + t.p;
    open = false;
  }
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildStories() {
  D.stories = [...STORIES, ...STORIES_HIGH].map((s) => {
    const max = Math.max(BASE_LEVEL, s.level);
    const lines = s.lines.map(([zh, de]) => { const tokens = parseText(zh, max); return { tokens, zh: tokens.map((t) => t.t).join(''), de }; });
    return { ...s, titleTokens: parseText(s.title, max), lines, count: lines.reduce((n, l) => n + [...l.zh].filter((c) => /[㐀-鿿]/.test(c)).length, 0), vocab: [...new Set(lines.flatMap((l) => l.tokens.filter((t) => t.w).map((t) => t.t)))] };
  });
}

function buildSentences() {
  const all = [];
  for (const g of GRAMMAR) for (const e of g.examples || []) all.push({ ...e, src: g.id, level: g.level });
  for (const s of SENTENCES) all.push({ ...s, src: 'bank' });
  for (const st of D.stories) for (const l of st.lines) {
    if (l.zh.startsWith('“') || l.tokens.filter((t) => !t.punct).length < 4) continue;
    all.push({ zh: l.zh, py: tokensPinyin(l.tokens), de: l.de, src: 'story', level: st.level, tokens: l.tokens });
  }
  const seen = new Set();
  D.sentences = all.filter((s) => (seen.has(s.zh) ? false : seen.add(s.zh))).map((s) => ({ ...s, tokens: s.tokens || segment(s.zh, Math.max(BASE_LEVEL, s.level || 0)) }));
}

export function sentencesFor(h, max = 3) {
  return D.sentences.filter((s) => s.tokens.some((t) => t.t === h)).slice(0, max);
}

export function meaning(w, settings) {
  if (!w) return { text: '', lang: '' };
  if ((settings?.meaningLang !== 'en') && w.de) return { text: w.de, lang: 'de' };
  return { text: w.en || w.de, lang: w.en ? 'en' : 'de' };
}

export function wordsWithChar(c, max = 6) {
  const res = [];
  for (const lvl of LEVELS) for (const w of D.words[lvl]) if (w.h.includes(c)) res.push(w);
  res.sort((a, b) => (a.h === c ? -1 : b.h === c ? 1 : a.level - b.level || a.idx - b.idx));
  return res.slice(0, max);
}

export function charPinyin(c) {
  const w = D.wordMap.get(c);
  if (w) return w.p;
  if (D.dict && D.dict[c]) return D.dict[c].map((x) => x[0]).join(', ');
  // aus einem Wort ableiten
  for (const lvl of LEVELS) for (const x of D.words[lvl]) {
    const i = x.h.indexOf(c);
    if (i >= 0 && x.h.length === syllables(x.p).length) return syllables(x.p)[i];
  }
  return '';
}

export function syllables(p) {
  // zerlegt zusammengeschriebenes Pinyin (z. B. "xuéxí", "nǚ'ér") in Silben
  const clean = p.replace(/[·\s-]+/g, "'");
  const re = /(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?(?:[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)(?:ng(?![aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|n(?![aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?|r$/gi;
  return clean.split("'").flatMap((part) => part.match(re) || []);
}

export async function loadDict() {
  if (!D.dict) D.dict = await getJSON('data/dict.json');
  return D.dict;
}

const pendingStrokeLoads = {};
export async function getCharData(c) {
  const info = D.chars[c];
  if (info) {
    const lvl = info.l;
    if (!D.strokes[lvl]) {
      pendingStrokeLoads[lvl] = pendingStrokeLoads[lvl] || getJSON(`data/strokes/level-${lvl}.json`);
      D.strokes[lvl] = await pendingStrokeLoads[lvl];
    }
    if (D.strokes[lvl][c]) return D.strokes[lvl][c];
  }
  // Zeichen außerhalb des Lehrplans: Hanzi-Writer-Daten vom CDN (wird vom Service Worker zwischengespeichert)
  const r = await fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(c)}.json`);
  if (!r.ok) throw new Error('Keine Strichdaten für ' + c);
  return r.json();
}

export function levelOfChar(c) { return D.chars[c]?.l || 0; }
