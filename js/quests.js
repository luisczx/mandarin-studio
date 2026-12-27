// Tagesaufgaben: drei kleine Ziele pro Tag. Gezählt wird aus der Lernhistorie, es gibt keine Strafen.
import { h, bar, toast, today } from './ui.js';
import { db, kvGet, kvSet } from './db.js';
import { D } from './data.js';

const distinct = (log, test) => new Set(log.filter(test).map((e) => e.ref)).size;
const isWrite = (e) => e.type.startsWith('write-');

const QUESTS = {
  strokes: { ico: '写', goal: 6, title: 'Schreibe 6 verschiedene Zeichen', href: '#/write', count: (log) => distinct(log, isWrite) },
  clean: { ico: '笔', goal: 3, title: 'Schreibe 3 Zeichen geführt ohne Fehler', href: '#/write', count: (log) => distinct(log, (e) => e.type === 'write-guided' && e.ok) },
  memory: { ico: '记', goal: 5, title: 'Schreibe 5 Zeichen aus dem Gedächtnis', href: '#/review', count: (log) => distinct(log, (e) => e.type === 'write-memory' && e.ok) },
  words: { ico: '词', goal: 10, title: 'Beantworte 10 Wörter richtig', href: '#/vocab', count: (log) => distinct(log, (e) => !isWrite(e) && !['tone', 'similar'].includes(e.type) && e.ok && D.wordMap.has(e.ref)) },
  read: { ico: '读', goal: 1, title: 'Lies eine Geschichte oder einen Text', href: '#/read', count: (log) => log.filter((e) => e.type === 'reading').length },
  lesson: { ico: '路', goal: 1, title: 'Schließe eine Lektion ab', href: '#/path', count: (log) => log.filter((e) => e.type === 'lesson' && e.ok).length },
  grammar: { ico: '法', goal: 1, title: 'Übe einen Grammatikpunkt', href: '#/grammar', count: (log) => log.filter((e) => e.type === 'grammar').length },
  similar: { ico: '似', goal: 5, title: 'Unterscheide 5 ähnliche Zeichen richtig', href: '#/similar', count: (log) => log.filter((e) => e.type === 'similar' && e.ok).length },
};

/** Drei Aufgaben für heute: Schreiben, Lesen/Wörter, Extra. Einmal gewählt, bleiben sie den ganzen Tag gleich. */
async function todaysIds() {
  const day = today();
  const saved = await kvGet('quests');
  if (saved?.day === day && saved.ids.every((id) => QUESTS[id])) return saved;
  const [practiced, words, lessons] = await Promise.all([
    db.chars.filter((c) => c.attempts > 0).count(), db.words.filter((w) => (w.reps || 0) > 0).count(), db.lessons.filter((l) => l.status === 'done').count(),
  ]);
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);
  const pick = (list, shift) => list[(n + shift) % list.length];
  const write = practiced >= 8 ? ['memory', 'clean', 'strokes'] : ['strokes', 'clean'];
  const learn = words >= 10 ? ['words', 'read'] : ['read'];
  const extra = lessons < 1 ? ['lesson'] : lessons < D.lessons.length ? ['lesson', 'grammar', 'similar'] : ['grammar', 'similar'];
  const next = { day, ids: [pick(write, 0), pick(learn, 0), pick(extra, 1)], done: [] };
  await kvSet('quests', next);
  return next;
}

export async function questState() {
  const state = await todaysIds();
  const log = await db.log.where('day').equals(state.day).toArray();
  const list = state.ids.map((id) => {
    const q = QUESTS[id];
    const count = Math.min(q.goal, q.count(log));
    return { id, ...q, count, done: count >= q.goal };
  });
  return { state, list, all: list.every((q) => q.done) };
}

/** Prüft nach jeder Übung, ob eine Aufgabe neu geschafft ist, und meldet das kurz. */
async function checkQuests() {
  const { state, list, all } = await questState();
  const fresh = list.filter((q) => q.done && !state.done.includes(q.id));
  if (!fresh.length) return;
  await kvSet('quests', { ...state, done: list.filter((q) => q.done).map((q) => q.id) });
  if (all) {
    const seals = await kvGet('questSeals', {});
    seals[state.day] = true;
    await kvSet('questSeals', seals);
    toast('Alle drei Tagesaufgaben geschafft – du bekommst ein Tagessiegel!', 3600);
  } else toast(`Tagesaufgabe geschafft: ${fresh[0].title}`, 3000);
}

export function initQuests() {
  let timer = null, running = Promise.resolve();
  window.addEventListener('ms-log', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { running = running.then(checkQuests).catch((e) => console.warn('Tagesaufgaben', e)); }, 400);
  });
}

export async function questCard() {
  const { list, all } = await questState();
  const seals = Object.keys(await kvGet('questSeals', {})).length;
  return h('div', { class: 'card quests' },
    h('div', { class: 'row between' },
      h('h3', { style: { margin: 0 } }, 'Tagesaufgaben'),
      h('span', { class: 'small muted' }, all ? 'Alle geschafft!' : `${list.filter((q) => q.done).length} von 3`)),
    list.map((q) => h('a', { class: 'quest' + (q.done ? ' done' : ''), href: q.href },
      h('span', { class: 'q-ico' }, q.done ? '✓' : q.ico),
      h('span', { class: 'q-main' }, h('span', { class: 'q-title' }, q.title), q.goal > 1 ? bar((q.count / q.goal) * 100, q.done ? 'ok' : '') : null),
      h('span', { class: 'small muted' }, `${q.count}/${q.goal}`))),
    h('div', { class: 'row q-foot' }, h('span', { class: 'seal' + (all ? '' : ' off') }, '印'),
      h('span', { class: 'small muted' }, seals ? `${seals === 1 ? '1 Tagessiegel' : `${seals} Tagessiegel`} gesammelt` : 'Schaffst du alle drei, bekommst du ein Tagessiegel.')));
}
