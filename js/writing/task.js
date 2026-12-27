// Schreibaufgaben: Nachzeichnen, freies Schreiben mit Hinweis, Schreiben aus dem Gedächtnis, geführter Modus.
import { h, clear } from '../ui.js';
import { getSettings } from '../db.js';
import { D, getCharData, loadDict, charPinyin, levelOfChar } from '../data.js';
import { recordWriting } from '../srs.js';
import { createPad, padTools } from './pad.js';
import { charSvg, strokeHintSvg, evaluateOrder, createAnimator } from './strokes.js';
import { classify } from './recognize.js';
import { speakBtn } from '../tts.js';

/* global HanziWriter */

export async function charGloss(c) {
  const w = D.wordMap.get(c);
  const s = await getSettings();
  if (w && (w.de || w.en)) return { p: w.p, m: (s.meaningLang !== 'en' && w.de) || w.en || w.de };
  const dict = await loadDict();
  const e = dict[c];
  if (e) return { p: e.map((x) => x[0]).join(' / '), m: e.map((x) => x[1]).join(' · '), en: true };
  return { p: charPinyin(c), m: '' };
}

const LABEL = {
  ok: 'Richtig erkannt',
  other: 'Anderes Zeichen erkannt',
  unclear: 'Nicht eindeutig erkannt',
  none: 'Keine verwertbare Eingabe',
};

/**
 * mode: 'trace' (transparente Vorlage) | 'free' (ohne Vorlage, Hinweis möglich) | 'memory' (keine Hilfe)
 */
export async function writeTask({ char, mode = 'trace', onResult = () => {}, record = true, autoNextLabel = null, onNext = null }) {
  const s = await getSettings();
  const data = await getCharData(char);
  const root = h('div', { class: 'stack' });
  let hintIndex = null;
  let revealed = false;

  const pad = createPad({ onChange: () => { if (hintIndex != null) showHint(false); } });
  if (mode === 'trace') pad.setUnderlay(charSvg(data, { opacity: s.templateOpacity ?? 0.22, color: '#5B5146' }));

  function showHint(on) {
    if (!on) { hintIndex = null; if (mode !== 'trace' && !revealed) pad.setUnderlay(null); return; }
    hintIndex = Math.min(pad.strokeCount, data.strokes.length - 1);
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'position:absolute;inset:0';
    const base = charSvg(data, { opacity: 0.1, color: '#5B5146', upto: hintIndex });
    const hint = strokeHintSvg(data, hintIndex, 0.4);
    for (const n of [base, hint]) { n.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; wrapper.appendChild(n); }
    pad.setUnderlay(wrapper);
  }

  const resultBox = h('div');
  const checkBtn = h('button', { class: 'btn' }, 'Prüfen');
  const extra = [];
  if (mode === 'free') extra.push(h('button', { class: 'btn small secondary', onclick: () => showHint(true) }, '💡 Nächster Strich'));
  const tools = padTools(pad, extra);

  checkBtn.addEventListener('click', async () => {
    checkBtn.disabled = true;
    checkBtn.textContent = 'Erkenne …';
    try {
      const res = await classify(pad.strokes, char);
      const order = pad.strokes.length ? evaluateOrder(pad.strokes, data) : null;
      const recognized = res.outcome === 'ok';
      await renderResult(res, recognized ? order : null);
      let progress = null;
      if (record) progress = await recordWriting(char, levelOfChar(char), { mode, outcome: res.outcome, recognized, orderOk: recognized && order ? order.ok : null, altChar: res.recognized });
      onResult({ ...res, recognized, order, progress });
    } catch (e) {
      clear(resultBox).appendChild(h('div', { class: 'notice' }, 'Erkennung nicht verfügbar: ' + e.message));
    } finally {
      checkBtn.disabled = false;
      checkBtn.textContent = 'Erneut prüfen';
    }
  });

  async function renderResult(res, order) {
    clear(resultBox);
    const cls = res.outcome;
    let gloss = null;
    if (res.recognized) gloss = await charGloss(res.recognized);
    const title = LABEL[cls];
    const body = h('div', { style: { flex: 1 } },
      h('div', { class: 'rc-title' }, title),
      res.recognized ? h('div', null, h('span', { class: 'han', style: { fontSize: '20px' } }, res.recognized), ' · ', gloss?.p || '', gloss?.m ? ' – ' + gloss.m : '', gloss?.en ? h('span', { class: 'chip', style: { marginLeft: '6px' } }, 'EN · CC-CEDICT') : null) : null,
      res.close ? h('div', { class: 'small' }, 'Knapp erkannt – dein Zeichen lag fast gleichauf mit einem ähnlichen Zeichen. Achte auf saubere Proportionen.') : null,
      cls === 'other' ? h('div', { class: 'small' },`Gefordert war ${char}. Du hast ein anderes gültiges Zeichen geschrieben.`) : null,
      cls === 'unclear' ? h('div', { class: 'small' }, res.reason || 'Die Erkennung schwankt zwischen mehreren Zeichen.') : null,
      cls === 'none' ? h('div', { class: 'small' }, res.reason || '') : null,
      res.candidates?.length ? h('div', { class: 'cands' }, h('span', { class: 'tiny muted', style: { background: 'none', fontFamily: 'inherit', fontSize: '12px' } }, 'Kandidaten:'), res.candidates.slice(0, 6).map((x) => h('span', { title: x.score.toFixed(2) }, x.c))) : null,
    );
    resultBox.appendChild(h('div', { class: 'result-card ' + cls }, h('div', { class: 'rc-char' }, res.recognized || '？'), body));
    if (order) {
      resultBox.appendChild(h('div', { class: 'card flat mt-s' },
        h('div', { class: 'row between' }, h('strong', null, 'Strichfolge'), h('span', { class: 'chip ' + (order.ok ? 'ok' : 'warn') }, order.ok ? 'korrekt' : 'Abweichungen')),
        order.issues.length ? h('ul', { class: 'order-report' }, order.issues.slice(0, 6).map((i) => h('li', null, i.text))) : h('div', { class: 'small muted mt-s' }, `${order.written} von ${order.expected} Strichen in richtiger Reihenfolge und Richtung.`),
        h('div', { class: 'tiny muted mt-s' }, 'Die Strichfolge wird getrennt von der Zeichenerkennung bewertet (Heuristik: Vergleich mit den Referenz-Mittellinien).')));
    }
    if (cls !== 'ok') {
      resultBox.appendChild(h('div', { class: 'btn-row mt-s' },
        h('button', { class: 'btn small secondary', onclick: () => { revealed = true; pad.setUnderlay(charSvg(data, { opacity: 0.25, color: '#A8432F' })); } }, 'Richtiges Zeichen einblenden'),
        h('button', { class: 'btn small secondary', onclick: () => showAnimationModal(char) }, 'Strichfolge ansehen')));
    }
    if (onNext) resultBox.appendChild(h('div', { class: 'btn-row mt-s' }, h('button', { class: 'btn', onclick: onNext }, autoNextLabel || 'Weiter')));
  }

  root.append(pad.el, tools, h('div', { class: 'row', style: { justifyContent: 'center' } }, checkBtn), resultBox);
  return { el: root, pad, destroy: () => pad.destroy() };
}

/** Stufe 3 (geführt): Hanzi-Writer-Quiz prüft jeden Strich in Reihenfolge und Richtung. */
export async function guidedTask({ char, showOutline = false, onDone = () => {}, record = true }) {
  const data = await getCharData(char);
  const root = h('div', { class: 'stack' });
  const host = h('div', { class: 'pad-wrap' });
  const { gridSvg } = await import('./pad.js');
  host.appendChild(gridSvg());
  const target = h('div', { class: 'hw-host' });
  host.appendChild(target);
  const status = h('div', { class: 'small muted', style: { textAlign: 'center' } }, `Schreibe Strich 1 von ${data.strokes.length}.`);
  let writer = null;
  let mistakes = 0;

  function start(outline) {
    clear(target);
    mistakes = 0;
    const size = Math.max(200, Math.round(host.getBoundingClientRect().width || 400));
    writer = HanziWriter.create(target, char, {
      width: size, height: size, padding: 0, showCharacter: false, showOutline: outline,
      strokeColor: '#1D1D1F', outlineColor: '#E6DED1', highlightColor: '#A8432F', drawingColor: '#1D1D1F',
      drawingWidth: Math.max(14, size / 26), showHintAfterMisses: 2, highlightOnComplete: true,
      charDataLoader: (c, onLoad) => onLoad(data),
    });
    const svg = target.querySelector('svg');
    if (svg) { svg.style.width = '100%'; svg.style.height = '100%'; svg.setAttribute('viewBox', `0 0 ${size} ${size}`); }
    writer.quiz({
      leniency: 1.1,
      onMistake: (d) => { mistakes++; status.textContent = `Strich ${d.strokeNum + 1}: nicht korrekt (Reihenfolge, Richtung oder Form). ${d.mistakesOnStroke >= 2 ? 'Hinweis wird angezeigt.' : 'Versuche es noch einmal.'}`; },
      onCorrectStroke: (d) => { status.textContent = d.strokesRemaining ? `Richtig! Strich ${d.strokeNum + 2} von ${data.strokes.length}.` : 'Fertig!'; },
      onComplete: async (d) => {
        status.textContent = d.totalMistakes === 0 ? 'Perfekt – alle Striche in richtiger Reihenfolge.' : `Geschafft mit ${d.totalMistakes} Fehlversuch(en).`;
        if (record) await recordWriting(char, levelOfChar(char), { mode: 'guided', mistakes: d.totalMistakes, orderOk: d.totalMistakes === 0 });
        onDone(d);
      },
    });
  }

  let outline = showOutline;
  const outlineBtn = h('button', { class: 'btn small secondary' + (outline ? ' on' : '') }, 'Schwache Vorlage');
  outlineBtn.addEventListener('click', () => { outline = !outline; outlineBtn.classList.toggle('on', outline); start(outline); });
  root.append(host, status, h('div', { class: 'pad-tools' },
    h('button', { class: 'btn small secondary', onclick: () => start(outline) }, '↺ Neu beginnen'),
    outlineBtn,
    h('button', { class: 'btn small secondary', onclick: () => writer && writer.highlightStroke && writer.quiz && showAnimationModal(char) }, 'Strichfolge')));
  requestAnimationFrame(() => start(outline));
  return { el: root, destroy: () => writer && writer.cancelQuiz && writer.cancelQuiz() };
}

/** Animations-Player mit Steuerung (Stufe 2). */
export async function animationPlayer(char, { autoplay = true } = {}) {
  const data = await getCharData(char);
  const counter = h('span', { class: 'stroke-counter' });
  const playBtn = h('button', { class: 'btn small icon', title: 'Abspielen / Pause' }, '▶');
  const anim = createAnimator(data, {
    onUpdate: ({ index, total, playing }) => { counter.textContent = `Strich ${Math.min(index + (playing ? 1 : 0), total)} / ${total}`; playBtn.textContent = playing ? '❚❚' : '▶'; },
  });
  playBtn.addEventListener('click', () => anim.toggle());
  const box = h('div', { class: 'anim-box' });
  const { gridSvg } = await import('./pad.js');
  box.append(gridSvg(), anim.svg);
  let speed = 1;
  const speedBtn = h('button', { class: 'btn small secondary', title: 'Geschwindigkeit' }, '1×');
  speedBtn.addEventListener('click', () => { speed = speed === 1 ? 0.5 : speed === 0.5 ? 2 : 1; anim.setSpeed(speed); speedBtn.textContent = speed + '×'; });
  let nums = false;
  const numBtn = h('button', { class: 'btn small secondary', title: 'Strichnummern' }, '123');
  numBtn.addEventListener('click', () => { nums = !nums; anim.setNumbers(nums); numBtn.classList.toggle('on', nums); });
  const el = h('div', null, box,
    h('div', { class: 'anim-controls' },
      h('button', { class: 'btn small secondary icon', title: 'Vorheriger Strich', onclick: () => anim.prev() }, '‹'),
      playBtn,
      h('button', { class: 'btn small secondary icon', title: 'Nächster Strich (Schritt)', onclick: () => anim.next() }, '›'),
      counter),
    h('div', { class: 'anim-controls' },
      h('button', { class: 'btn small secondary', onclick: () => { anim.setStepMode(false); anim.restart(); } }, '↺ Wiederholen'),
      h('button', { class: 'btn small secondary', onclick: () => anim.showAll() }, 'Ganzes Zeichen'),
      speedBtn, numBtn));
  if (autoplay) setTimeout(() => anim.play(), 300);
  return { el, anim, total: data.strokes.length, destroy: () => anim.destroy() };
}

export async function showAnimationModal(char) {
  const { modal } = await import('../ui.js');
  const p = await animationPlayer(char);
  const g = await charGloss(char);
  await modal({ title: `${char} · ${g.p}`, body: h('div', null, h('p', { class: 'muted' }, `${p.total} Striche`, ' ', speakBtn({ h: char, p: g.p })), p.el) });
  p.destroy();
}
