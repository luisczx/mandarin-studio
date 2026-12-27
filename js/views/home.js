import { h, bar, ring, today } from '../ui.js';
import { computeProgress } from '../progress.js';
import { getSettings, setSetting } from '../db.js';
import { LEVEL_INFO, D } from '../data.js';
import { backupReminder } from '../backup.js';
import { questCard } from '../quests.js';
import { journeyCard } from '../journey.js';

export async function render(view) {
  const [p, s] = await Promise.all([computeProgress(), getSettings()]);
  const hour = new Date().getHours();
  const greet = hour < 11 ? '早上好' : hour < 18 ? '你好' : '晚上好';

  // Weiterlernen: angefangene Lektion > fällige Wiederholungen > nächste Lektion
  let cont;
  const due = p.dueWords + p.dueChars;
  if (p.inProgress) {
    cont = { title: `${LEVEL_INFO[D.lessonMap.get(p.inProgress.id)?.level || 1].name} · Lektion ${(D.lessonMap.get(p.inProgress.id)?.index ?? 0) + 1} fortsetzen`, sub: 'Du warst mitten in dieser Lektion.', href: `#/lesson/${p.inProgress.id}`, btn: 'Fortsetzen' };
  } else if (due >= 10) {
    cont = { title: `${due} Wiederholungen fällig`, sub: `${p.dueChars} Schriftzeichen · ${p.dueWords} Vokabeln – kurz wiederholen, dann weiter im Lernpfad.`, href: '#/review', btn: 'Wiederholen' };
  } else if (p.nextLesson) {
    const L = p.nextLesson;
    cont = { title: `${LEVEL_INFO[L.level].name} · Lektion ${L.index + 1}`, sub: `${L.words.slice(0, 6).join(' · ')} … · ${L.newChars.length} neue Zeichen`, href: `#/lesson/${L.id}`, btn: 'Lektion starten' };
  } else {
    cont = { title: 'Lernpfad abgeschlossen', sub: 'Wiederhole regelmäßig, um alles zu behalten.', href: '#/review', btn: 'Wiederholen' };
  }

  const onboarding = !s.onboarded ? h('div', { class: 'card beige mb' },
    h('h3', null, 'Willkommen! Dein Profil ist bereits eingestellt'),
    h('p', { class: 'small', style: { margin: '0 0 12px' } }, 'Mit Mandarin aufgewachsen: Hören ≈ HSK 3, Lesen ≈ HSK 1, Schreiben ≈ 0. Deshalb liegt der Schwerpunkt auf Lesen und Schreiben der Zeichen; Pinyin ist standardmäßig ausgeblendet, und die Aussprache-Grundlagen sind kompakt und überspringbar.'),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn small', href: '#/path', onclick: () => setSetting('onboarded', true) }, 'Mit Lektion 1 beginnen'),
      h('a', { class: 'btn small secondary', href: '#/pinyin', onclick: () => setSetting('onboarded', true) }, 'Pinyin kurz auffrischen'),
      h('button', { class: 'btn small ghost', onclick: async (e) => { await setSetting('onboarded', true); e.target.closest('.card').remove(); } }, 'Ausblenden'))) : null;

  // Lernhistorie (14 Tage)
  const hist = h('div', { class: 'history', title: 'Aktivität der letzten 14 Tage' });
  const max = Math.max(1, ...Object.values(p.days));
  for (let d = 13; d >= 0; d--) {
    const k = today(new Date(Date.now() - d * 86400000));
    hist.appendChild(h('div', { class: d === 0 ? 'today' : '', style: { height: Math.max(4, ((p.days[k] || 0) / max) * 100) + '%' }, title: `${k}: ${p.days[k] || 0} Aktionen` }));
  }

  const tile = (href, ico, title, sub, disabled) => h(disabled ? 'div' : 'a', { class: 'tile' + (disabled ? ' disabled' : ''), href: disabled ? null : href },
    h('div', { class: 't-ico' }, ico), h('div', { class: 't-title' }, title), h('div', { class: 't-sub' }, sub));

  const lv = p.byLevel[p.currentLevel], lvName = LEVEL_INFO[p.currentLevel].name;
  const [reminder, quests, journey] = await Promise.all([backupReminder(), questCard(), journeyCard()]);
  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('div', { class: 'eyebrow' }, new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })), h('h1', null, greet + '！'), h('p', { class: 'lead' }, `${LEVEL_INFO[p.currentLevel].name} · ${LEVEL_INFO[p.currentLevel].title}${p.streak > 1 ? ` · ${p.streak} Tage in Folge` : ''}`))),
    onboarding || '',
    reminder || '',
    h('div', { class: 'hero' },
      h('div', null, h('div', { class: 'eyebrow' }, 'Weiterlernen'), h('h2', null, cont.title), h('p', null, cont.sub)),
      h('div', { class: 'btn-row' }, h('a', { class: 'btn', href: '#/today' }, 'Tagesplan starten'), h('a', { class: 'btn hero-2', href: cont.href }, cont.btn + ' →'))),
    h('div', { class: 'grid cols-2 mt' }, quests, journey),
    h('div', { class: 'grid cols-4 stats mt' },
      statCard(`Fortschritt ${lvName}`, ring((lv.lessonsDone / lv.lessons) * 100), `${lv.lessonsDone} / ${lv.lessons} Lektionen`),
      statCard('Schriftzeichen', h('div', { class: 'stat' }, h('div', { class: 'v' }, p.charsMastered), h('div', { class: 'k' }, `beherrscht · ${p.charsPracticed} geübt · ${p.charsUnsure} unsicher`)), bar((lv.charsMastered / lv.chars) * 100, 'ok')),
      statCard('Vokabeln', h('div', { class: 'stat' }, h('div', { class: 'v' }, p.wordsLearned), h('div', { class: 'k' }, `gelernt · ${lvName}: ${lv.wordsLearned} von ${lv.words}`)), bar((lv.wordsLearned / lv.words) * 100)),
      statCard('Wiederholung', h('div', { class: 'stat' }, h('div', { class: 'v' }, due), h('div', { class: 'k' }, 'heute fällig')), h('div', { class: 'small muted' }, `${p.todayCount} Übungen heute`))),
    h('h2', { class: 'mt' }, 'Lernbereiche'),
    h('div', { class: 'grid cols-4' },
      tile('#/path', '路', 'Mein Lernpfad', 'HSK 1–9 in Kapiteln und Lektionen'),
      tile('#/vocab', '词', 'Vokabeltrainer', '9 Übungsarten mit Diktat, Spaced Repetition'),
      tile('#/write', '写', 'Schriftzeichen schreiben', 'Nachzeichnen, Strichfolge, aus dem Gedächtnis'),
      tile('#/grammar', '法', 'Grammatik', `${p.grammarDone} von ${D.grammar.length} Punkten abgeschlossen`),
      tile('#/review', '复', 'Wiederholungen', `${p.dueChars} Zeichen · ${p.dueWords} Vokabeln fällig`),
      tile('#/stats', '绩', 'Lernfortschritt', 'Statistik und Lernhistorie'),
      tile('#/read', '读', 'Lesen', `${D.stories.length} Geschichten und Texte aus deinen Wörtern`),
      tile('#/similar', '似', 'Zeichen vergleichen', 'Ähnliche Zeichen und Bausteine'),
      tile(null, '听', 'Hörverständnis', 'Folgt in Phase 4', true)),
    h('div', { class: 'card mt' }, h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, 'Lernhistorie'), h('span', { class: 'small muted' }, 'letzte 14 Tage')), h('div', { class: 'mt-s' }, hist)),
  );
}

function statCard(label, main, foot) {
  return h('div', { class: 'card' }, h('div', { class: 'eyebrow', style: { marginBottom: '10px' } }, label), main, foot ? h('div', { class: 'mt-s' }, foot) : null);
}
