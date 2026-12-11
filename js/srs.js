// Spaced Repetition (an SM-2 angelehnt) für Vokabeln und Schriftzeichen.
// Bewertung: 0 = nochmal, 1 = schwer, 2 = gut, 3 = leicht.
import { db, logEvent } from './db.js';

const MIN = 60000, DAY = 86400000;

export function schedule(card, grade, now = Date.now()) {
  const c = { ease: 2.5, interval: 0, reps: 0, lapses: 0, ...card };
  if (grade === 0) {
    c.lapses += 1;
    c.reps = 0;
    c.ease = Math.max(1.3, c.ease - 0.2);
    c.interval = 0;
    c.due = now + 10 * MIN;                 // gleich in der Sitzung/kurz danach wieder
  } else {
    c.reps += 1;
    if (c.reps === 1) c.interval = grade === 3 ? 3 : 1;
    else if (c.reps === 2) c.interval = grade === 1 ? 2 : grade === 3 ? 7 : 4;
    else c.interval = Math.max(c.interval + 1, Math.round(c.interval * c.ease * (grade === 1 ? 0.7 : grade === 3 ? 1.3 : 1)));
    if (grade === 1) c.ease = Math.max(1.3, c.ease - 0.15);
    if (grade === 3) c.ease = Math.min(3.2, c.ease + 0.15);
    c.due = now + c.interval * DAY;
  }
  c.last = now;
  return c;
}

// ---------- Vokabeln ----------
export async function reviewWord(word, grade, source = 'vocab') {
  const prev = (await db.words.get(word.h)) || { h: word.h, level: word.level, correct: 0, wrong: 0 };
  const next = schedule(prev, grade);
  if (grade === 0) next.wrong = (next.wrong || 0) + 1; else next.correct = (next.correct || 0) + 1;
  next.level = word.level;
  await db.words.put(next);
  await logEvent(source, word.h, grade > 0);
  return next;
}

export async function dueWords(limit = 200) {
  const now = Date.now();
  return db.words.where('due').belowOrEqual(now).limit(limit).toArray();
}

// ---------- Schriftzeichen ----------
// result: { mode: 'trace'|'guided'|'memory', recognized: bool, outcome, orderOk: bool|null, mistakes, altChar }
export async function recordWriting(c, level, result) {
  const prev = (await db.chars.get(c)) || {
    c, level, status: 'new', attempts: 0, recogOk: 0, recogTotal: 0, memoryOk: 0, memoryTotal: 0,
    memoryStreak: 0, orderOk: 0, orderTotal: 0, errors: {}, history: [],
  };
  const p = { ...prev, level };
  p.attempts += 1;
  p.errors = { ...(p.errors || {}) };
  if (result.outcome) {
    p.recogTotal += 1;
    if (result.recognized) p.recogOk += 1;
  }
  if (result.orderOk != null) { p.orderTotal += 1; if (result.orderOk) p.orderOk += 1; else p.errors.order = (p.errors.order || 0) + 1; }
  if (result.outcome === 'other' && result.altChar) {
    p.errors.alt = { ...(p.errors.alt || {}) };
    p.errors.alt[result.altChar] = (p.errors.alt[result.altChar] || 0) + 1;
  }
  if (result.outcome === 'unclear' || result.outcome === 'none') p.errors.unrecognized = (p.errors.unrecognized || 0) + 1;
  if (result.mode === 'guided' && result.mistakes) p.errors.guidedMistakes = (p.errors.guidedMistakes || 0) + result.mistakes;

  let grade = null;
  if (result.mode === 'memory') {
    p.memoryTotal += 1;
    if (result.recognized) {
      p.memoryOk += 1;
      p.memoryStreak = (p.memoryStreak || 0) + 1;
      grade = result.orderOk === false ? 1 : 2;
    } else {
      p.memoryStreak = 0;
      grade = 0;
    }
  } else if (!p.due) {
    p.due = Date.now() + DAY;  // nach dem Üben morgen zum ersten Mal aus dem Gedächtnis
  }
  if (grade != null) Object.assign(p, schedule(p, grade));
  p.history = [...(p.history || []), { ts: Date.now(), m: result.mode, o: result.outcome || (result.mistakes != null ? 'guided' : ''), ord: result.orderOk }].slice(-30);
  p.status = charStatus(p);
  p.lastReview = Date.now();
  await db.chars.put(p);
  await logEvent('write-' + result.mode, c, result.recognized ?? (result.mistakes === 0));
  return p;
}

export function charStatus(p) {
  if (!p || !p.attempts) return 'new';
  const lastMem = [...(p.history || [])].reverse().find((x) => x.m === 'memory');
  const acc = p.recogTotal ? p.recogOk / p.recogTotal : 1;
  if (p.memoryStreak >= 2 && acc >= 0.6) return 'mastered';
  if ((lastMem && lastMem.o !== 'ok') || (p.recogTotal >= 3 && acc < 0.6) || (p.lapses || 0) >= 2) return 'unsure';
  return 'learning';
}

export async function dueChars(limit = 100) {
  const now = Date.now();
  return db.chars.where('due').belowOrEqual(now).limit(limit).toArray();
}
