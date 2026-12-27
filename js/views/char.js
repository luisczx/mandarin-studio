// Zeichenseite: Info + 4 Stufen (Nachzeichnen, Strichfolge, Geführt, Gedächtnis).
import { h, clear, seg, fmtDate, relDue } from '../ui.js';
import { D, LEVEL_INFO, wordsWithChar, meaning, levelOfChar } from '../data.js';
import { db, getSettings } from '../db.js';
import { speakBtn } from '../tts.js';
import { writeTask, guidedTask, animationPlayer, charGloss } from '../writing/task.js';

export const STAGES = [
  { value: 2, label: '① Strichfolge' },
  { value: 1, label: '② Nachzeichnen' },
  { value: 3, label: '③ Mit Hilfe' },
  { value: 4, label: '④ Ohne Hilfe' },
];

/** Bausteine lesbar machen: Anordnungszeichen und Teile ohne Schrift-Unterstützung weglassen; sonst nichts anzeigen. */
export function decomp(d) {
  const parts = [...(d || '')].filter((c) => !/[\u2FF0-\u2FFF]/.test(c));
  return parts.length > 1 && parts.every((c) => /[\u2E80-\u2FDF\u3400-\u9FFF]/.test(c)) ? parts.join(' + ') : '';
}

/** Übungsbereich für ein Zeichen (auch in Lektionen verwendet). */
export async function charPractice(char, { stage = 2, onStage = () => {} } = {}) {
  const settings = await getSettings();
  const host = h('div');
  const side = h('div', { class: 'stack' });
  const main = h('div');
  let current = null;
  let stageNow = stage;
  let freeMode = 'guided';
  const gloss = await charGloss(char);
  const words = wordsWithChar(char, 6);

  async function show(st) {
    stageNow = st;
    onStage(st);
    if (current?.destroy) current.destroy();
    clear(main);
    clear(side);
    side.appendChild(infoCard());
    if (st === 2) {
      current = await animationPlayer(char);
      side.appendChild(h('div', { class: 'card flat stage-help' }, h('h3', null, 'Stufe 1 · Strichfolge lernen'), h('p', { class: 'small muted', style: { margin: 0 } }, 'Sieh dir die Striche nacheinander an. Mit ‹ › gehst du Strich für Strich, „123“ blendet die Strichnummern ein. Schreibe die Bewegung ruhig in der Luft oder auf der Fläche mit.')));
      main.appendChild(current.el);
    } else if (st === 1) {
      current = await writeTask({ char, mode: 'trace' });
      side.appendChild(h('div', { class: 'card flat stage-help' }, h('h3', null, 'Stufe 2 · Nachzeichnen'), h('p', { class: 'small muted', style: { margin: 0 } }, 'Schreibe direkt über die transparente Vorlage. „Prüfen“ erkennt, welches Zeichen du geschrieben hast, und bewertet die Strichfolge getrennt davon.')));
      main.appendChild(current.el);
    } else if (st === 3) {
      const sub = seg([{ value: 'guided', label: 'Geführt (Strich für Strich)' }, { value: 'free', label: 'Frei mit Hinweis' }], freeMode, (v) => { freeMode = v; show(3); });
      current = freeMode === 'guided' ? await guidedTask({ char }) : await writeTask({ char, mode: 'free' });
      side.appendChild(h('div', { class: 'card flat' }, h('h3', null, 'Stufe 3 · Mit schrittweiser Hilfe'), h('p', { class: 'small muted' }, freeMode === 'guided'
        ? 'Nur Hilfslinien. Jeder Strich wird sofort auf Reihenfolge, Richtung und Form geprüft; nach zwei Fehlversuchen erscheint ein Hinweis. „Schwache Vorlage“ blendet die Umrisse ein.'
        : 'Ohne Vorlage schreiben. „Nächster Strich“ zeigt dir bei Bedarf schwach den nächsten Strich.'), sub));
      main.appendChild(current.el);
    } else {
      let peek = false;
      const m = words[0] ? meaning(words[0], settings) : { text: gloss.m };
      const prompt = h('div', { class: 'card flat' }, h('h3', null, 'Stufe 4 · Ohne jede Hilfe'),
        h('p', { class: 'small muted' }, 'Schreibe das Zeichen aus dem Gedächtnis. Erst danach siehst du die Lösung.'),
        h('div', { style: { fontSize: '22px', fontWeight: 600 } }, words[0] && words[0].h !== char ? `${[...words[0].h].map((c) => (c === char ? '□' : c)).join('')} – ${m.text}` : (m.text || gloss.m)),
        h('div', { class: 'muted' }, gloss.p),
        h('button', { class: 'btn small ghost mt-s', onclick: (e) => {
          if (peek) return; peek = true;
          const flash = h('div', { class: 'big-han', style: { textAlign: 'center' } }, char);
          e.target.replaceWith(flash);
          setTimeout(() => { flash.textContent = '…'; }, 1500);
        } }, 'Zeichen 1,5 s zeigen'));
      side.innerHTML = '';
      side.append(prompt);
      current = await writeTask({ char, mode: 'memory' });
      main.appendChild(current.el);
    }
  }

  function infoCard() {
    const info = D.chars[char] || {};
    return h('div', { class: 'card' },
      h('div', { class: 'char-hero' }, h('div', { class: 'big-han' }, char), h('div', null,
        h('div', { style: { fontSize: '24px', fontWeight: 600 } }, gloss.p, ' ', speakBtn({ h: char, p: gloss.p })),
        h('div', null, gloss.m, gloss.en ? h('span', { class: 'chip', style: { marginLeft: '6px' } }, 'EN') : null),
        h('div', { class: 'small muted mt-s' }, `${info.s || '?'} Striche`, info.r ? ` · Radikal ${info.r}` : '', decomp(info.d) ? ` · Bausteine ${decomp(info.d)}` : '', info.l ? ` · ${LEVEL_INFO[info.l].name}` : ''),
        info.hi ? h('div', { class: 'tiny muted' }, `Herkunft (${info.et || 'Hinweis'}, EN): ${info.hi}`) : null)),
      words.length ? h('div', { class: 'mt-s char-words' }, h('div', { class: 'eyebrow' }, 'Wörter mit diesem Zeichen'), h('div', { class: 'stack', style: { gap: '4px', marginTop: '6px' } },
        words.map((w) => h('div', { class: 'row', style: { gap: '8px' } }, h('span', { class: 'han', style: { fontSize: '20px', minWidth: '64px' } }, w.h), h('span', { class: 'muted small' }, w.p), h('span', { class: 'small' }, meaning(w, settings).text))))) : null);
  }

  host.append(
    h('div', { class: 'stage-tabs' }, seg(STAGES, stage, (v) => show(v))),
    h('div', { class: 'write-layout' }, side, main));
  await show(stage);
  return { el: host, destroy: () => current?.destroy && current.destroy(), get stage() { return stageNow; } };
}

export async function render(view, parts) {
  const char = parts[0];
  if (!char) { location.hash = '#/write'; return; }
  const progress = await db.chars.get(char);
  const lvl = levelOfChar(char);
  const list = lvl ? D.charList[lvl] : [];
  const idx = list.indexOf(char);
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
  const startStage = !progress ? 2 : progress.status === 'mastered' ? 4 : progress.attempts > 3 ? 3 : 1;
  const pr = await charPractice(char, { stage: startStage });
  view.append(
    h('a', { class: 'back', href: '#/write' }, '‹ Schriftzeichen'),
    h('div', { class: 'page-head' },
      h('div', null, h('h1', null, `Zeichen ${char}`), h('p', { class: 'lead' }, progress ? `Status: ${statusLabel(progress.status)} · ${progress.attempts} Versuche · Erkennung ${progress.recogTotal ? Math.round((progress.recogOk / progress.recogTotal) * 100) + '%' : '–'} · aus dem Gedächtnis ${progress.memoryOk}/${progress.memoryTotal} · zuletzt ${fmtDate(progress.lastReview)} · nächste Wiederholung ${relDue(progress.due)}` : 'Noch nicht geübt')),
      h('div', { class: 'btn-row' }, prev ? h('a', { class: 'btn small secondary', href: `#/char/${prev}` }, '‹ ' + prev) : null, next ? h('a', { class: 'btn small secondary', href: `#/char/${next}` }, next + ' ›') : null)),
    pr.el);
  if (progress?.errors?.alt) {
    const alts = Object.entries(progress.errors.alt).sort((a, b) => b[1] - a[1]).slice(0, 5);
    view.appendChild(h('div', { class: 'card flat mt' }, h('h3', null, 'Häufige Fehler'), h('div', { class: 'small' }, 'Stattdessen erkannt: ', alts.map(([c, n]) => `${c} (${n}×)`).join(', '), progress.errors.order ? ` · Strichfolge-Abweichungen: ${progress.errors.order}×` : '')));
  }
  return pr;
}

export function statusLabel(s) { return { new: 'neu', learning: 'in Arbeit', unsure: 'unsicher', mastered: 'beherrscht' }[s] || 'neu'; }
