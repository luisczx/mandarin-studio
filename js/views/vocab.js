import { h, clear, seg, shuffle, relDue } from '../ui.js';
import { D, LEVELS, LEVEL_INFO, meaning } from '../data.js';
import { db, getSettings, kvGet, kvSet } from '../db.js';
import { MODES, buildItems, runSession, resultsView } from '../exercises.js';
import { wordModal } from './lesson.js';
import { speakBtn } from '../tts.js';

export async function render(view) {
  const settings = await getSettings();
  const rows = new Map((await db.words.toArray()).map((w) => [w.h, w]));
  const cfg = { level: 1, scope: 'lessons', mode: 'mixed', size: 15, ...(await kvGet('vocabCfg', {})) };
  const doneLessons = new Set((await db.lessons.toArray()).filter((l) => l.status === 'done' || l.status === 'active').map((l) => l.id));

  function pool() {
    let ws = D.words[cfg.level];
    if (cfg.scope === 'lessons') ws = ws.filter((w) => doneLessons.has(w.lesson) || rows.get(w.h)?.reps);
    if (cfg.scope === 'hard') ws = ws.filter((w) => { const r = rows.get(w.h); return r && ((r.wrong || 0) > 0 || (r.lapses || 0) > 0); });
    if (cfg.scope === 'saved') ws = [...D.wordMap.values()].filter((w) => rows.get(w.h)?.saved);
    if (cfg.scope === 'due') ws = [...D.wordMap.values()].filter((w) => { const r = rows.get(w.h); return r?.due && r.due <= Date.now(); });
    return ws;
  }

  const info = h('div', { class: 'small muted' });
  const modeLabel = h('div', { style: { fontWeight: 600 } }, MODES[cfg.mode].label);
  const startBtn = h('button', { class: 'btn' }, 'Übung starten');
  const updateInfo = () => {
    const n = pool().length;
    info.textContent = `${n} Wörter in der Auswahl`;
    startBtn.disabled = n === 0;
    kvSet('vocabCfg', cfg);
  };

  startBtn.addEventListener('click', () => start());
  async function start() {
    const ws = pool();
    // schwierige / fällige zuerst, dann zufällig
    const score = (w) => { const r = rows.get(w.h); if (!r) return 1; return (r.due && r.due <= Date.now() ? 3 : 0) + (r.lapses || 0) + (r.wrong || 0) * 0.5 - (r.interval || 0) * 0.05; };
    const chosen = shuffle(ws).sort((a, b) => score(b) - score(a)).slice(0, cfg.size);
    const items = cfg.mode === 'flash' ? chosen.map((w) => ({ type: 'flash', word: w })) : buildItems(shuffle(chosen), cfg.mode, { max: cfg.size });
    const box = h('div');
    clear(view).appendChild(box);
    await runSession(box, items, {
      title: MODES[cfg.mode].label,
      onFinish: (res) => clear(view).appendChild(resultsView(res, { onRetry: () => start(), backHref: '#/vocab', backLabel: 'Zum Vokabeltrainer' })),
    });
  }

  // Wortliste mit Suche
  const listBox = h('div', { class: 'card mt' });
  const search = h('input', { type: 'search', placeholder: 'Suchen: Zeichen, Pinyin (ohne Töne) oder Deutsch …' });
  const listBody = h('div');
  const strip = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').toLowerCase();
  function drawList() {
    const q = strip(search.value.trim());
    let ws = cfg.scope === 'saved' ? [...D.wordMap.values()].filter((w) => rows.get(w.h)?.saved) : D.words[cfg.level];
    if (q) ws = [...D.wordMap.values()].filter((w) => w.h.includes(search.value.trim()) || strip(w.p).replace(/'/g, '').includes(q.replace(/\s/g, '')) || strip(w.de || '').includes(q) || strip(w.en || '').includes(q));
    clear(listBody).appendChild(h('table', { class: 'word-table' }, h('tbody', null, ws.slice(0, 200).map((w) => {
      const r = rows.get(w.h);
      const m = meaning(w, settings);
      return h('tr', { onclick: () => wordModal(w, settings).then(async () => { const nr = await db.words.get(w.h); if (nr) rows.set(w.h, nr); }) },
        h('td', { class: 'w-h' }, w.h), h('td', { class: 'w-p' }, w.p), h('td', null, m.text), h('td', { class: 'small muted w-due', style: { whiteSpace: 'nowrap' } }, r?.saved ? '★ ' : '', r ? relDue(r.due) : 'neu'), h('td', { style: { width: '50px' } }, speakBtn(w.h)));
    }))));
    if (ws.length > 200) listBody.appendChild(h('p', { class: 'small muted' }, `… ${ws.length - 200} weitere – Suche verfeinern.`));
  }
  search.addEventListener('input', drawList);

  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Vokabeltrainer'), h('p', { class: 'lead' }, 'Spaced Repetition: Schwierige Wörter kommen öfter, sichere in wachsenden Abständen.'))),
    h('div', { class: 'card' },
      h('div', { class: 'stack' },
        h('div', { class: 'row' }, h('strong', { style: { minWidth: '110px' } }, 'Stufe'), seg(LEVELS.map((l) => ({ value: l, label: LEVEL_INFO[l].name })), cfg.level, (v) => { cfg.level = v; updateInfo(); drawList(); })),
        h('div', { class: 'row' }, h('strong', { style: { minWidth: '110px' } }, 'Auswahl'), seg([
          { value: 'lessons', label: 'Aus meinen Lektionen' }, { value: 'all', label: 'Ganze Stufe' }, { value: 'due', label: 'Fällig' }, { value: 'hard', label: 'Schwierige' }, { value: 'saved', label: 'Meine Liste' }], cfg.scope, (v) => { cfg.scope = v; updateInfo(); drawList(); })),
        h('div', { class: 'row' }, h('strong', { style: { minWidth: '110px' } }, 'Übungsart'), seg(Object.entries(MODES).map(([k, v]) => ({ value: k, label: v.short })), cfg.mode, (v) => { cfg.mode = v; modeLabel.textContent = MODES[v].label; kvSet('vocabCfg', cfg); })),
        h('div', { class: 'row' }, h('strong', { style: { minWidth: '110px' } }, 'Länge'), seg([10, 15, 25, 40].map((n) => ({ value: n, label: String(n) })), cfg.size, (v) => { cfg.size = v; kvSet('vocabCfg', cfg); }))),
      h('div', { class: 'row between mt' }, h('div', null, modeLabel, info), startBtn)),
    listBox,
  );
  listBox.append(h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, 'Wortliste'), h('span', { class: 'small muted' }, 'Wort antippen: Details, Beispielsätze, Zeichen, zu „Meine Liste“ hinzufügen')), h('div', { class: 'mt-s mb' }, search), listBody);
  updateInfo();
  drawList();

}
