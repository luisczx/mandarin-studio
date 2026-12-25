// Lesebereich: Geschichten, Texte aus gelernten Wörtern, eigene Texte.
import { h, clear, seg, toast, modal, confirmDialog, fmtDate } from '../ui.js';
import { D, LEVELS, LEVEL_INFO, parseText, loadDict } from '../data.js';
import { kvGet, kvSet, logEvent } from '../db.js';
import { createReader, knownWords, coverage, quizBox } from '../reader.js';
import { generateText } from '../generate.js';

const back = (href = '#/read', label = 'Lesen') => h('a', { class: 'back', href }, '‹ ' + label);
const title = (tokens) => h('span', { class: 'han' }, tokens.map((t) => t.t).join(''));

export async function render(view, parts) {
  if (parts[0] === 's') return story(view, parts[1]);
  if (parts[0] === 'mine') return mine(view);
  if (parts[0] === 'own') return own(view, parts[1]);
  return library(view);
}

async function library(view) {
  const known = await knownWords();
  const read = await kvGet('storiesRead', {});
  let level = await kvGet('readLevel', 1);
  const levels = LEVELS.filter((l) => D.stories.some((s) => s.level === l));
  const list = h('div', { class: 'grid cols-3' });
  const draw = () => {
    clear(list).append(...D.stories.filter((s) => s.level === level).map((s) => {
      const cov = coverage(s.vocab, known);
      return h('a', { class: 'tile', href: `#/read/s/${s.id}` },
        h('div', { class: 'row between' }, h('div', { class: 't-ico' }, title(s.titleTokens)), read[s.id] ? h('span', { class: 'chip ok' }, '✓ gelesen') : null),
        h('div', { class: 't-title' }, s.de),
        h('div', { class: 't-sub' }, `${s.count} Zeichen · ${cov} % der Wörter gelernt${s.chengyu ? ' · Fabel' : ''}`));
    }));
  };
  view.append(
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Lesen'), h('p', { class: 'lead' }, 'Pinyin und Deutsch blendest du im Text ein und aus. Tippe ein Wort an, um es nachzuschlagen.'))),
    h('div', { class: 'grid cols-2 mb' },
      h('a', { class: 'tile', href: '#/read/mine' }, h('div', { class: 't-ico' }, '我'), h('div', { class: 't-title' }, 'Text aus meinen Wörtern'), h('div', { class: 't-sub' }, `Immer neue Kurztexte aus deinem gelernten Wortschatz (${known.size} Wörter).`)),
      h('a', { class: 'tile', href: '#/read/own' }, h('div', { class: 't-ico' }, '文'), h('div', { class: 't-title' }, 'Eigene Texte'), h('div', { class: 't-sub' }, 'Beliebigen chinesischen Text einfügen, auch von Claude passend zu deinen Wörtern geschrieben.'))),
    h('div', { class: 'row between mb' }, h('h2', { style: { margin: 0 } }, 'Geschichten'), seg(levels.map((l) => ({ value: l, label: LEVEL_INFO[l].name })), level, (v) => { level = v; kvSet('readLevel', v); draw(); })),
    list,
    h('p', { class: 'tiny muted mt' }, 'Die Geschichten wurden für diese App KI-gestützt geschrieben und nicht von Muttersprachlern geprüft. Die Fabeln sind überliefert und hier in einfachen Worten nacherzählt.'));
  draw();
}

async function story(view, id) {
  const s = D.stories.find((x) => x.id === id);
  if (!s) { location.hash = '#/read'; return null; }
  const known = await knownWords();
  const r = await createReader(s.lines, { known });
  const mark = async (right = null, total = null) => {
    const read = await kvGet('storiesRead', {});
    read[id] = { n: (read[id]?.n || 0) + 1, ts: Date.now(), right, total };
    await kvSet('storiesRead', read);
    await logEvent('reading', id, true);
    toast('Als gelesen gespeichert.');
  };
  const same = D.stories.filter((x) => x.level === s.level);
  const next = same[same.indexOf(s) + 1];
  view.append(back(),
    h('div', { class: 'page-head' }, h('div', null, h('div', { class: 'eyebrow' }, LEVEL_INFO[s.level].name), h('h1', null, title(s.titleTokens)), h('p', { class: 'lead' }, s.de))),
    r.el,
    s.note ? h('div', { class: 'notice info mt' }, s.note) : '',
    quizBox(s.quiz, mark),
    h('div', { class: 'btn-row mt' }, next ? h('a', { class: 'btn', href: `#/read/s/${next.id}` }, 'Nächste Geschichte →') : null, h('a', { class: 'btn secondary', href: '#/read' }, 'Alle Geschichten')));
  return r;
}

async function mine(view) {
  const learned = await knownWords();
  let base = await kvGet('readBase', 0);
  const host = h('div');
  const info = h('p', { class: 'small muted' });
  let reader = null;
  async function draw() {
    reader?.destroy();
    const known = new Set(learned);
    for (const l of LEVELS) if (l <= base) for (const w of D.words[l]) known.add(w.h);
    const t = generateText(known);
    reader = await createReader(t.lines, { known });
    info.textContent = t.newWords.length ? `Enthält ${t.newWords.length} Wörter, die du noch nicht gelernt hast (gepunktet unterstrichen): ${t.newWords.join('、')}` : 'Alle Wörter in diesem Text gehören zu deinem Wortschatz.';
    clear(host).append(h('h2', { class: 'mt' }, title(t.titleTokens), h('span', { class: 'muted', style: { fontWeight: 400 } }, '  ' + t.de)), info, reader.el);
  }
  const doneBtn = h('button', { class: 'btn secondary mt', onclick: () => { logEvent('reading', 'mine', true); toast('Als gelesen gespeichert.'); } }, 'Gelesen');
  view.append(back(),
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Text aus meinen Wörtern'), h('p', { class: 'lead' }, `Du hast bisher ${learned.size} Wörter gelernt.`)), h('button', { class: 'btn', onclick: draw }, 'Neuer Text')),
    h('div', { class: 'row' }, h('strong', null, 'Wortschatz'), seg([{ value: 0, label: 'Nur gelernte' }, { value: 1, label: '+ ganz HSK 1' }, { value: 2, label: '+ HSK 1–2' }, { value: 3, label: '+ HSK 1–3' }], base, (v) => { base = v; kvSet('readBase', v); draw(); })),
    host, doneBtn,
    h('p', { class: 'tiny muted mt' }, 'Die App setzt diese Texte auf dem Gerät aus Satzbausteinen zusammen, ohne KI. Freiere Geschichten aus deinen Wörtern bekommst du über ', h('a', { href: '#/read/own' }, 'Eigene Texte'), '.'));
  await draw();
  return { destroy: () => reader?.destroy() };
}

/** Zeilen „中文 | Deutsch“ oder Fließtext in Lesezeilen umwandeln. */
async function toLines(text) {
  const dict = await loadDict();
  const rows = text.split(/\n+/).map((x) => x.trim()).filter(Boolean).flatMap((row) => {
    const [zh, ...de] = row.split(/[|｜]/);
    if (de.length) return [{ zh: zh.trim(), de: de.join('|').trim() }];
    return (row.match(/[^。！？!?]+[。！？!?]*[”’」]?/g) || []).map((x) => ({ zh: x.trim(), de: '' }));
  }).filter((r) => /[㐀-鿿]/.test(r.zh));
  return rows.map((r) => {
    const tokens = parseText(r.zh.replace(/[[\]]/g, ''), 7);
    for (const t of tokens) if (!t.punct && !t.w && dict[t.t]) { t.p = t.p || dict[t.t][0][0]; t.g = t.g || String(dict[t.t][0][1] || '').split(/[;,]/)[0]; }
    return { tokens, zh: r.zh, de: r.de };
  });
}

function promptFor(known, base) {
  const words = new Set(known);
  for (const l of LEVELS) if (l <= base) for (const w of D.words[l]) words.add(w.h);
  return `Schreibe mir eine kurze, natürliche Geschichte auf Chinesisch (vereinfachte Zeichen, 8 bis 12 Sätze) zum Lesenüben.
Benutze möglichst nur Wörter aus der Liste unten. Höchstens 5 andere Wörter sind erlaubt.
Gib nur die Geschichte aus, ein Satz pro Zeile, genau in diesem Format:
中文 | deutsche Übersetzung

Meine Wörter: ${[...words].slice(0, 900).join('、')}`;
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Kopiert. Jetzt in Claude einfügen.'); } catch (e) {
    const ta = h('textarea', { rows: '8', readonly: true }); ta.value = text;
    modal({ title: 'Text markieren und kopieren', body: ta });
  }
}

async function own(view, id) {
  const texts = await kvGet('ownTexts', []);
  const known = await knownWords();
  if (id) {
    const t = texts.find((x) => String(x.id) === id);
    if (!t) { location.hash = '#/read/own'; return null; }
    const r = await createReader(await toLines(t.text), { known });
    view.append(back('#/read/own', 'Eigene Texte'), h('div', { class: 'page-head' }, h('h1', null, t.title)), r.el,
      h('div', { class: 'btn-row mt' },
        h('button', { class: 'btn', onclick: () => { logEvent('reading', 'own', true); toast('Als gelesen gespeichert.'); } }, 'Gelesen'),
        h('button', { class: 'btn ghost', onclick: async () => { if (await confirmDialog('Text löschen?', `„${t.title}“ wird vom Gerät gelöscht.`, 'Löschen', 'danger')) { await kvSet('ownTexts', texts.filter((x) => x !== t)); location.hash = '#/read/own'; } } }, 'Löschen')),
      h('p', { class: 'tiny muted mt' }, 'Pinyin und Bedeutung pro Wort kommen automatisch aus dem Wörterbuch. Bei Zeichen mit mehreren Lesungen kann die falsche angezeigt werden.'));
    return r;
  }
  const base = await kvGet('readBase', 0);
  const name = h('input', { type: 'text', placeholder: 'Titel (optional)' });
  const ta = h('textarea', { rows: '7', placeholder: '今天天气很好。 | Heute ist das Wetter schön.' });
  view.append(back(),
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Eigene Texte'), h('p', { class: 'lead' }, 'Text einfügen und mit Pinyin und Worterklärungen lesen.'))),
    h('div', { class: 'card beige mb' }, h('h3', null, 'Geschichte aus deinen Wörtern von Claude schreiben lassen'),
      h('p', { class: 'small' }, 'Die Anfrage enthält deine gelernten Wörter. Kopiere sie, füge sie in Claude ein und setze die Antwort unten ein.'),
      known.size + base === 0 ? h('p', { class: 'small muted' }, 'Du hast noch keine Wörter gelernt, deshalb wird HSK 1 verwendet.') : null,
      h('button', { class: 'btn small', onclick: () => copy(promptFor(known, known.size + base === 0 ? 1 : base)) }, 'Anfrage kopieren')),
    h('div', { class: 'card' }, h('div', { class: 'stack' }, name, ta, h('p', { class: 'small muted', style: { margin: 0 } }, 'Ein Satz pro Zeile. Mit „|“ dahinter kannst du die Übersetzung angeben.'),
      h('div', null, h('button', { class: 'btn', onclick: async () => {
        const text = ta.value.trim();
        if (!/[㐀-鿿]/.test(text)) { toast('Bitte einen chinesischen Text einfügen.'); return; }
        const t = { id: Date.now(), title: name.value.trim() || text.split(/[|｜\n。！？]/)[0].slice(0, 14), text, ts: Date.now() };
        await kvSet('ownTexts', [t, ...texts]);
        location.hash = `#/read/own/${t.id}`;
      } }, 'Speichern und lesen')))),
    texts.length ? h('div', { class: 'card mt' }, h('h3', null, 'Gespeichert'), texts.map((t) => h('a', { class: 'list-row', href: `#/read/own/${t.id}`, style: { textDecoration: 'none' } }, h('span', { class: 'han', style: { fontSize: '20px', flex: 1 } }, t.title), h('span', { class: 'small muted' }, fmtDate(t.ts))))) : '');
  return null;
}
