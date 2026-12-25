import { h, bar, ring, fmtDate } from '../ui.js';
import { computeProgress } from '../progress.js';
import { LEVELS, LEVEL_INFO } from '../data.js';
import { statusLabel } from './char.js';

const TYPE_LABEL = { vocab: 'Vokabeln', lesson: 'Lektion', review: 'Wiederholung', grammar: 'Grammatik', tone: 'Töne', reading: 'Lesen', plan: 'Tagesplan', similar: 'Ähnliche Zeichen', 'write-trace': 'Nachzeichnen', 'write-free': 'Freies Schreiben', 'write-memory': 'Aus dem Gedächtnis', 'write-guided': 'Geführtes Schreiben' };

export async function render(view) {
  const p = await computeProgress();
  const pct = (v) => (v == null ? '–' : Math.round(v * 100) + '%');
  const byDay = {};
  for (const e of p.log) { (byDay[e.day] = byDay[e.day] || {}); byDay[e.day][e.type] = (byDay[e.day][e.type] || 0) + 1; }
  const days = Object.keys(byDay).sort().reverse().slice(0, 14);

  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Lernfortschritt'), h('p', { class: 'lead' }, `Aktuelle Stufe: ${LEVEL_INFO[p.currentLevel].name}${p.streak ? ` · ${p.streak === 1 ? "heute aktiv" : `${p.streak} Tage in Folge aktiv`}` : ""}`))),
    h('div', { class: 'grid cols-4 stats' },
      card(LEVEL_INFO[p.currentLevel].name, ring((p.byLevel[p.currentLevel].lessonsDone / p.byLevel[p.currentLevel].lessons) * 100), `insgesamt ${p.doneLessons} von ${p.totalLessons} Lektionen`),
      card('Vokabeln', big(p.wordsLearned), `von ${p.totalWords} · ${p.savedWords} in meiner Liste`),
      card('Zeichen beherrscht', big(p.charsMastered), `${p.charsPracticed} geübt · ${p.charsUnsure} unsicher · ${p.totalChars} gesamt`),
      card('Wiederholungsbedarf', big(p.dueWords + p.dueChars), `${p.dueChars} Zeichen · ${p.dueWords} Vokabeln`),
      card('Schreiben aus dem Gedächtnis', big(pct(p.memAcc)), 'Trefferquote'),
      card('Erkennungsgenauigkeit', big(pct(p.recAcc)), 'Anteil der Versuche, bei denen dein Zeichen erkannt wurde'),
      card('Grammatik', big(`${p.grammarDone}`), `Punkte abgeschlossen · Quote ${pct(p.grammarAcc)}`),
      card('Lesen', big(p.storiesRead), `von ${p.totalStories} Geschichten gelesen`)),
    h('h2', { class: 'mt' }, 'Fortschritt je HSK-Stufe'),
    h('div', { class: 'grid cols-3' }, LEVELS.map((l) => {
      const b = p.byLevel[l];
      return h('div', { class: 'card' }, h('h3', null, LEVEL_INFO[l].name),
        row('Lektionen', b.lessonsDone, b.lessons), row('Vokabeln', b.wordsLearned, b.words), row('Zeichen beherrscht', b.charsMastered, b.chars), row('Zeichen geübt', b.charsPracticed, b.chars), b.grammar ? row('Grammatik', b.grammarDone, b.grammar) : null);
    })),
    h('div', { class: 'grid cols-2 mt' },
      h('div', { class: 'card' }, h('h3', null, 'Schwierigste Zeichen'), p.hardestChars.length ? p.hardestChars.map((c) => h('a', { class: 'list-row', href: `#/char/${c.c}`, style: { textDecoration: 'none', color: 'inherit' } },
        h('span', { class: 'han', style: { fontSize: '30px', minWidth: '44px' } }, c.c),
        h('div', { style: { flex: 1 } }, h('div', { class: 'small' }, `${statusLabel(c.status)} · ${c.attempts} Versuche · Erkennung ${c.recogTotal ? Math.round((c.recogOk / c.recogTotal) * 100) : '–'}% · Gedächtnis ${c.memoryOk}/${c.memoryTotal}`),
          h('div', { class: 'tiny muted' }, `zuletzt ${fmtDate(c.lastReview)}`, c.errors?.alt ? ' · verwechselt mit ' + Object.keys(c.errors.alt).slice(0, 3).join(' ') : '', c.errors?.order ? ` · Strichfolge ${c.errors.order}×` : '')))) : h('p', { class: 'muted small' }, 'Noch keine Daten.')),
      h('div', { class: 'card' }, h('h3', null, 'Lernhistorie (30 Tage)'), days.length ? days.map((d) => h('div', { class: 'list-row' }, h('strong', { style: { minWidth: '100px' } }, new Date(d).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })),
        h('div', { class: 'small muted' }, Object.entries(byDay[d]).map(([t, n]) => `${TYPE_LABEL[t] || t}: ${n}`).join(' · ')))) : h('p', { class: 'muted small' }, 'Noch keine Aktivität.'))),
  );
}

function card(label, main, foot) { return h('div', { class: 'card' }, h('div', { class: 'eyebrow', style: { marginBottom: '8px' } }, label), main, h('div', { class: 'small muted mt-s' }, foot)); }
function big(v) { return h('div', { class: 'stat' }, h('div', { class: 'v' }, v)); }
function row(label, a, b) { return h('div', { style: { margin: '10px 0' } }, h('div', { class: 'row between small' }, h('span', null, label), h('span', { class: 'muted' }, `${a} / ${b}`)), bar(b ? (a / b) * 100 : 0)); }
