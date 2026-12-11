// Lädt Lerninhalte und baut daraus Lernpfad, Zeichenliste und Satzbank.
import { GRAMMAR } from './content/grammar.js';
import { SENTENCES } from './content/sentences.js';

export const LESSON_SIZE = 10;
export const CHAPTER_SIZE = 6;
export const LEVELS = [1, 2, 3];
export const LEVEL_INFO = {
  1: { name: 'HSK 1', title: 'Grundlagen', desc: 'Pinyin, erste Zeichen, einfache Sätze und Dialoge.' },
  2: { name: 'HSK 2', title: 'Erweiterung', desc: 'Mehr Wortschatz, Zeit- und Ortsangaben, Alltagsgespräche.' },
  3: { name: 'HSK 3', title: 'Vertiefung', desc: 'Komplexere Grammatik, längere Texte, freies Formulieren.' },
};

export const D = {
  source: '',
  words: { 1: [], 2: [], 3: [] },
  wordMap: new Map(),
  chars: {},
  charList: { 1: [], 2: [], 3: [] },
  lessons: [],
  lessonMap: new Map(),
  chapters: { 1: [], 2: [], 3: [] },
  grammar: GRAMMAR,
  grammarMap: new Map(GRAMMAR.map((g) => [g.id, g])),
  sentences: [],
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
  const [w, c] = await Promise.all([getJSON('data/words.json'), getJSON('data/chars.json')]);
  D.source = w.source;
  D.chars = c;
  for (const lvl of LEVELS) {
    D.words[lvl] = w.levels[lvl].map((x, i) => ({ ...x, level: lvl, idx: i }));
    for (const x of D.words[lvl]) D.wordMap.set(x.h, x);
  }
  D.maxWordLen = Math.max(...[...D.wordMap.keys()].map((k) => k.length));
  buildLessons();
  buildSentences();
}

function buildLessons() {
  for (const lvl of LEVELS) {
    const words = D.words[lvl];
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

// Greedy-Längstmatch-Segmentierung mit dem HSK-Wortschatz.
export function segment(text) {
  const out = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (!/[㐀-鿿]/.test(ch)) { out.push({ t: ch, punct: true }); i++; continue; }
    let found = null;
    for (let len = Math.min(D.maxWordLen, text.length - i); len >= 1; len--) {
      const s = text.substr(i, len);
      if (D.wordMap.has(s)) { found = s; break; }
    }
    if (!found) found = ch;
    out.push({ t: found, w: D.wordMap.get(found) || null });
    i += found.length;
  }
  return out;
}

function buildSentences() {
  const all = [];
  for (const g of GRAMMAR) for (const e of g.examples || []) all.push({ ...e, src: g.id, level: g.level });
  for (const s of SENTENCES) all.push({ ...s, src: 'bank' });
  const seen = new Set();
  D.sentences = all.filter((s) => (seen.has(s.zh) ? false : seen.add(s.zh))).map((s) => ({ ...s, tokens: segment(s.zh) }));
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
  const re = /(?:[bpmfdtnlgkhjqxrzcsyw]|zh|ch|sh)?(?:[aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+)(?:ng|n(?![aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]))?|r$/gi;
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
