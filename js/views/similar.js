// Ähnliche Zeichen unterscheiden und Zeichen nach Bausteinen (Radikalen) ansehen.
import { h, clear, seg, shuffle } from '../ui.js';
import { D, LEVELS, levelOfChar, wordsWithChar, charPinyin } from '../data.js';
import { db, logEvent, kvGet, kvSet } from '../db.js';
import { runSession, resultsView } from '../exercises.js';

const GROUPS = ['己已', '买卖', '我找', '人入八', '大太天夫', '日白百目自', '土上工', '午牛', '千干', '未末木本', '问间门', '见贝现', '几九', '力办为', '今令', '他她它地', '你您', '这还边过', '哪那', '请情清晴', '老考', '车东', '左右有', '外处', '话活', '北比', '休体', '喝渴', '快块', '跑跟路', '读卖', '拿拾', '会合', '师帅', '错借', '远院', '房放', '晚眼', '辆两', '住往', '历厉', '农衣', '第弟', '开并', '因回四', '字学', '近进', '识只', '员贵', '早草', '绿练', '经轻', '名各', '元远完', '楼数', '方万', '士土', '王主', '写与', '听近', '饭馆', '睡眼', '真直', '半平', '银很', '租组', '坐座'];

const RADICALS = { '氵': 'Wasser', '亻': 'Mensch', '口': 'Mund', '讠': 'Sprache', '扌': 'Hand', '木': 'Holz, Baum', '女': 'Frau', '心': 'Herz', '忄': 'Herz, Gefühl', '辶': 'gehen, Weg', '艹': 'Gras, Pflanze', '日': 'Sonne', '月': 'Mond, Fleisch', '土': 'Erde', '钅': 'Metall', '饣': 'Essen', '纟': 'Seide, Faden', '火': 'Feuer', '灬': 'Feuer', '目': 'Auge', '足': 'Fuß', '⻊': 'Fuß', '宀': 'Dach', '门': 'Tor', '王': 'Jade', '竹': 'Bambus', '⺮': 'Bambus', '衤': 'Kleidung', '礻': 'Ritual', '阝': 'Hügel, Ort', '彳': 'Schritt', '刂': 'Messer', '刀': 'Messer', '力': 'Kraft', '又': 'rechte Hand', '囗': 'Umschließung', '广': 'Gebäude', '疒': 'Krankheit', '禾': 'Getreide', '石': 'Stein', '山': 'Berg', '车': 'Fahrzeug', '贝': 'Muschel, Geld', '页': 'Kopf', '走': 'gehen', '大': 'groß', '人': 'Mensch', '田': 'Feld', '攵': 'Handlung', '子': 'Kind', '巾': 'Tuch', '冫': 'Eis', '犭': 'Tier', '雨': 'Regen', '米': 'Reis', '马': 'Pferd', '弓': 'Bogen', '尸': 'Körper', '寸': 'Daumenbreite', '八': 'acht, teilen', '十': 'zehn', '一': 'eins', '白': 'weiß', '户': 'Tür', '手': 'Hand', '见': 'sehen', '工': 'Arbeit', '小': 'klein', '羊': 'Schaf', '酉': 'Weingefäß', '耳': 'Ohr', '示': 'Ritual', '立': 'stehen', '方': 'Richtung, Quadrat', '言': 'Sprache', '水': 'Wasser' };

export async function render(view, parts) {
  const rows = await db.chars.toArray();
  let upTo = await kvGet('similarUpTo', 3);
  const groupsNow = () => GROUPS.map((g) => [...g].filter((c) => D.chars[c] && levelOfChar(c) <= upTo)).filter((g) => g.length > 1);
  // Eigene Verwechslungen aus der Schreiberkennung
  const mineG = rows.flatMap((r) => Object.keys(r.errors?.alt || {}).filter((a) => D.chars[a] && a !== r.c).map((a) => [r.c, a]));

  function itemsFrom(gs, max) {
    const items = [];
    for (const g of shuffle(gs)) for (const c of shuffle(g).slice(0, 2)) {
      const others = new Set(g.filter((x) => x !== c));
      // nur Wörter, bei denen kein anderes Zeichen der Gruppe ebenfalls ein echtes Wort mit gleicher Lesung ergibt
      const w = shuffle(wordsWithChar(c, 6)).find((x) => ![...others].some((o) => D.wordMap.get(x.h.replace(c, o))?.p === x.p));
      if (w) items.push({ type: 'similar', word: w, char: c, options: shuffle(g).slice(0, 4).includes(c) ? shuffle(g.length > 4 ? [c, ...[...others].slice(0, 3)] : g) : [c, ...others].slice(0, 4) });
    }
    return shuffle(items).slice(0, max);
  }
  async function start(gs) {
    const box = h('div');
    clear(view).appendChild(box);
    await runSession(box, itemsFrom(gs, 12), { title: 'Ähnliche Zeichen', srs: false, onFinish: async (res) => {
      for (const r of res) await logEvent('similar', r.item.char, r.ok);
      clear(view).appendChild(resultsView(res, { onRetry: () => start(gs), backHref: '#/write', backLabel: 'Zum Schreiben' }));
    } });
  }

  const card = (c) => h('a', { class: 'sim-char', href: `#/char/${c}` }, h('span', { class: 'han' }, c), h('small', null, charPinyin(c)));
  const body = h('div', { class: 'mt' });
  const similar = () => { const groups = groupsNow(); clear(body).append(
    h('div', { class: 'btn-row mb' }, h('button', { class: 'btn', onclick: () => start(groups) }, 'Übung starten'),
      mineG.length ? h('button', { class: 'btn secondary', onclick: () => start(mineG) }, `Meine Verwechslungen (${mineG.length})`) : null),
    h('p', { class: 'small muted' }, 'Zeichen antippen, um sie zu üben. Verwechselst du beim Schreiben Zeichen, tauchen sie hier als eigene Übung auf.'),
    h('div', { class: 'grid cols-3' }, groups.map((g) => h('div', { class: 'card sim-group' }, g.map(card))))); };
  const draw = () => (tab === 'parts' ? parts2 : similar)();
  const parts2 = () => {
    const by = {};
    for (const l of LEVELS) if (l <= upTo) for (const c of D.charList[l]) { const r = D.chars[c].r; if (r && RADICALS[r]) (by[r] = by[r] || []).push(c); }
    clear(body).append(h('p', { class: 'small muted' }, 'Der Baustein gibt oft einen Hinweis auf die Bedeutung. Sortiert nach Häufigkeit in den gewählten Stufen.'),
      ...Object.entries(by).filter(([, cs]) => cs.length > 3).sort((a, b) => b[1].length - a[1].length).map(([r, cs]) => h('div', { class: 'card mb' }, h('h3', null, h('span', { class: 'han', style: { fontSize: '28px' } }, r), ` ${RADICALS[r]} `, h('span', { class: 'small muted' }, `${cs.length} Zeichen`)), h('div', { class: 'sim-group' }, cs.map(card)))));
  };
  let tab = parts[0] === 'parts' ? 'parts' : 'similar';
  view.append(h('a', { class: 'back', href: '#/write' }, '‹ Schreiben'), h('div', { class: 'page-head' }, h('h1', null, 'Zeichen vergleichen')),
    h('div', { class: 'row' }, seg([{ value: 'similar', label: 'Ähnliche Zeichen' }, { value: 'parts', label: 'Nach Bausteinen' }], tab, (v) => { tab = v; draw(); }),
      seg([{ value: 3, label: 'HSK 1–3' }, { value: 6, label: 'HSK 1–6' }, { value: 7, label: 'HSK 1–9' }], upTo, (v) => { upTo = v; kvSet('similarUpTo', v); draw(); })), body);
  draw();
}
