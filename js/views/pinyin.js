// Kompakter, überspringbarer Vorkurs: Töne, Tonsandhi, Pinyin-Besonderheiten, Tonhör-Übung.
import { h, clear, shuffle } from '../ui.js';
import { D } from '../data.js';
import { speak, speakBtn, speakIcon } from '../tts.js';
import { logEvent } from '../db.js';

const TONES = [
  { h: '妈', p: 'mā', n: '1. Ton', d: 'hoch und gleichbleibend (55)' },
  { h: '麻', p: 'má', n: '2. Ton', d: 'steigend, wie eine Frage (35)' },
  { h: '马', p: 'mǎ', n: '3. Ton', d: 'tief, fallend-steigend; im Satz meist nur tief (214)' },
  { h: '骂', p: 'mà', n: '4. Ton', d: 'scharf fallend (51)' },
  { h: '吗', p: 'ma', n: 'neutraler Ton', d: 'kurz und leicht, ohne Zeichen' },
];

function toneOf(syl) {
  if (/[āēīōūǖ]/.test(syl)) return 1;
  if (/[áéíóúǘ]/.test(syl)) return 2;
  if (/[ǎěǐǒǔǚ]/.test(syl)) return 3;
  if (/[àèìòùǜ]/.test(syl)) return 4;
  return 0;
}

export async function render(view) {
  const quizBox = h('div', { class: 'card' });
  const pool = D.words[1].filter((w) => w.h.length === 1 && w.c && !w.p.includes(' ') && /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+$/.test(w.p) && toneOf(w.p) > 0);
  let score = 0, n = 0;

  function quiz() {
    const w = shuffle(pool)[0];
    const t = toneOf(w.p);
    clear(quizBox).append(
      h('div', { class: 'row between' }, h('h3', { style: { margin: 0 } }, 'Töne unterscheiden'), h('span', { class: 'small muted' }, n ? `${score}/${n} richtig` : 'Sprachausgabe (TTS)')),
      h('p', { class: 'small muted' }, 'Hör dir die Silbe an und wähle den Ton.'),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => speak(w.h, { rate: 0.7 }) }, speakIcon(), 'Abspielen'), h('span', { class: 'han hidden', id: 'tq-sol', style: { fontSize: '28px' } }, `${w.h} ${w.p}`)),
      h('div', { class: 'options' }, [1, 2, 3, 4].map((k) => {
        const b = h('button', { class: 'option' }, `${k}. Ton`);
        b.addEventListener('click', () => {
          n++; if (k === t) score++;
          quizBox.querySelectorAll('.option').forEach((x, j) => { x.disabled = true; if (j + 1 === t) x.classList.add('correct'); });
          if (k !== t) b.classList.add('wrong');
          quizBox.querySelector('#tq-sol').classList.remove('hidden');
          logEvent('tone', w.h, k === t);
          setTimeout(quiz, 1400);
        });
        return b;
      })));
    setTimeout(() => speak(w.h, { rate: 0.7 }), 250);
  }

  view.append(
    h('a', { class: 'back', href: '#/path' }, '‹ Lernpfad'),
    h('div', { class: 'page-head' }, h('div', null, h('h1', null, 'Pinyin & Töne – kompakt'), h('p', { class: 'lead' }, 'Du sprichst Mandarin bereits – dieser Vorkurs ordnet nur die Schreibweise. Jederzeit überspringbar.')), h('a', { class: 'btn secondary', href: '#/lesson/1-01' }, 'Überspringen → Lektion 1')),
    h('div', { class: 'notice info mb' }, 'Audio = Sprachausgabe des Geräts (Web Speech API, zh-CN), keine Muttersprachler-Aufnahme.'),
    h('h2', null, 'Die vier Töne und der neutrale Ton'),
    h('div', { class: 'tone-grid' }, TONES.map((t) => h('button', { class: 'tone-card', onclick: () => speak(t.h, { rate: 0.7 }) }, h('div', { class: 'tc-h' }, t.h), h('div', { class: 'tc-p' }, t.p), h('div', { class: 'small' }, t.n), h('div', { class: 'tiny muted' }, t.d)))),
    h('div', { class: 'grid cols-2 mt' },
      h('div', { class: 'card' }, h('h3', null, 'Tonsandhi'), h('div', { class: 'prose small' },
        h('p', { html: '<strong>3 + 3 → 2 + 3:</strong> 你好 wird <em>ní hǎo</em> gesprochen, geschrieben bleibt <em>nǐ hǎo</em>.' }),
        h('p', { html: '<strong>不</strong> wird vor einem 4. Ton zu <em>bú</em>: 不是 búshì, 不对 búduì.' }),
        h('p', { html: '<strong>一</strong> wird vor einem 4. Ton zu <em>yí</em> (一个 yí gè), vor 1./2./3. Ton zu <em>yì</em> (一起 yìqǐ); allein, beim Zählen und als Ordnungszahl bleibt <em>yī</em>.' }),
        h('p', { class: 'muted', html: 'In dieser App sind 一 und 不 im Pinyin so geschrieben, wie sie gesprochen werden.' }))),
      h('div', { class: 'card' }, h('h3', null, 'Pinyin-Stolpersteine'), h('div', { class: 'prose small' },
        h('p', { html: '<strong>j q x + u</strong> = ü: ju, qu, xu werden mit ü gesprochen (去 qù).' }),
        h('p', { html: '<strong>zh ch sh r</strong> (retroflex) vs. <strong>z c s</strong>: 知 zhī – 资 zī, 吃 chī – 次 cì.' }),
        h('p', { html: '<strong>-i</strong> nach z c s zh ch sh r ist kein „i“, sondern ein summender Vokal: 是 shì, 字 zì.' }),
        h('p', { html: '<strong>Tonzeichen</strong> stehen auf a/e, bei <em>ou</em> auf o, sonst auf dem letzten Vokal: 好 hǎo, 走 zǒu, 对 duì, 六 liù.' }),
        h('p', { html: '<strong>Apostroph</strong> trennt Silben vor a/o/e: 女儿 nǚ\'ér.' })))),
    h('h2', { class: 'mt' }, 'Hörübung'),
    quizBox,
    h('div', { class: 'card flat mt' }, h('h3', null, 'Beispiele zum Nachsprechen'), [['你好', 'nǐ hǎo (gesprochen: ní hǎo)'], ['不是', 'bú shì'], ['一起', 'yìqǐ'], ['谢谢', 'xièxie'], ['中国', 'Zhōngguó']].map(([z, p]) => h('div', { class: 'example' }, speakBtn(z), h('div', null, h('div', { class: 'ex-zh' }, z), h('div', { class: 'ex-py' }, p))))),
  );
  quiz();
}
