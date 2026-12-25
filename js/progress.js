// Fortschrittsberechnung für Dashboard und Statistik.
import { db, kvGet } from './db.js';
import { D, LEVELS } from './data.js';
import { today } from './ui.js';

export async function computeProgress() {
  const [words, chars, lessons, grammar, log] = await Promise.all([
    db.words.toArray(), db.chars.toArray(), db.lessons.toArray(), db.grammar.toArray(),
    db.log.where('day').aboveOrEqual(today(new Date(Date.now() - 29 * 86400000))).toArray(),
  ]);
  const storiesRead = Object.keys(await kvGet('storiesRead', {})).length;
  const now = Date.now();
  const lessonDone = new Set(lessons.filter((l) => l.status === 'done').map((l) => l.id));
  const byLevel = {};
  for (const lvl of LEVELS) {
    const ls = D.lessons.filter((l) => l.level === lvl);
    const lvlWords = new Set(D.words[lvl].map((w) => w.h));
    const lvlChars = D.charList[lvl];
    byLevel[lvl] = {
      lessons: ls.length,
      lessonsDone: ls.filter((l) => lessonDone.has(l.id)).length,
      words: lvlWords.size,
      wordsLearned: words.filter((w) => lvlWords.has(w.h) && (w.reps || 0) > 0).length,
      chars: lvlChars.length,
      charsMastered: chars.filter((c) => c.level === lvl && c.status === 'mastered').length,
      charsPracticed: chars.filter((c) => c.level === lvl && c.attempts > 0).length,
      grammar: D.grammar.filter((g) => g.level === lvl).length,
      grammarDone: grammar.filter((g) => g.status === 'done' && D.grammarMap.get(g.id)?.level === lvl).length,
    };
  }
  const totalLessons = D.lessons.length;
  const doneLessons = lessonDone.size;
  let currentLevel = 1;
  for (const lvl of LEVELS) { if (byLevel[lvl].lessonsDone < byLevel[lvl].lessons) { currentLevel = lvl; break; } currentLevel = lvl; }
  const nextLesson = D.lessons.find((l) => !lessonDone.has(l.id)) || null;
  const inProgress = lessons.filter((l) => l.status === 'active').sort((a, b) => (b.updated || 0) - (a.updated || 0))[0];
  const memTotal = chars.reduce((a, c) => a + (c.memoryTotal || 0), 0);
  const memOk = chars.reduce((a, c) => a + (c.memoryOk || 0), 0);
  const recTotal = chars.reduce((a, c) => a + (c.recogTotal || 0), 0);
  const recOk = chars.reduce((a, c) => a + (c.recogOk || 0), 0);
  const gTotal = grammar.reduce((a, g) => a + (g.total || 0), 0);
  const gOk = grammar.reduce((a, g) => a + (g.correct || 0), 0);
  const days = {};
  for (const e of log) days[e.day] = (days[e.day] || 0) + 1;
  let streak = 0;
  for (let d = 0; d < 365; d++) { const k = today(new Date(now - d * 86400000)); if (days[k]) streak++; else if (d > 0) break; }
  return {
    byLevel, currentLevel, storiesRead, totalStories: D.stories.length, totalLessons, doneLessons, nextLesson, inProgress,
    overall: totalLessons ? (doneLessons / totalLessons) * 100 : 0,
    wordsLearned: words.filter((w) => (w.reps || 0) > 0 || (w.correct || 0) > 0).length,
    totalWords: D.wordMap.size,
    charsMastered: chars.filter((c) => c.status === 'mastered').length,
    charsUnsure: chars.filter((c) => c.status === 'unsure').length,
    charsPracticed: chars.filter((c) => c.attempts > 0).length,
    totalChars: Object.keys(D.chars).length,
    memAcc: memTotal ? memOk / memTotal : null,
    recAcc: recTotal ? recOk / recTotal : null,
    grammarDone: grammar.filter((g) => g.status === 'done').length,
    grammarAcc: gTotal ? gOk / gTotal : null,
    dueWords: words.filter((w) => w.due && w.due <= now).length,
    dueChars: chars.filter((c) => c.due && c.due <= now).length,
    savedWords: words.filter((w) => w.saved).length,
    days, streak, todayCount: days[today()] || 0,
    hardestChars: chars.filter((c) => c.attempts > 0).sort((a, b) => ((b.lapses || 0) + (b.errors?.unrecognized || 0) + (b.errors?.order || 0)) - ((a.lapses || 0) + (a.errors?.unrecognized || 0) + (a.errors?.order || 0))).slice(0, 12),
    log,
  };
}
