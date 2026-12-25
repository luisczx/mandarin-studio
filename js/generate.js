// Baut kurze Lesetexte aus dem gelernten Wortschatz: Textgerüste mit austauschbaren Wörtern.
// Läuft komplett offline auf dem Gerät (Bausteinprinzip, keine KI).
import { parseText } from './data.js';
import { shuffle } from './ui.js';

const P = (zh, nom, akk, pron, Pron, z) => ({ zh, nom, akk, pron, Pron, z });
const SLOTS = {
  P: [
    P('我妈妈', 'meine Mutter', 'meine Mutter', 'sie', 'Sie', '她'), P('我爸爸', 'mein Vater', 'meinen Vater', 'er', 'Er', '他'),
    P('我姐姐', 'meine ältere Schwester', 'meine ältere Schwester', 'sie', 'Sie', '她'), P('我哥哥', 'mein älterer Bruder', 'meinen älteren Bruder', 'er', 'Er', '他'),
    P('我奶奶', 'meine Oma', 'meine Oma', 'sie', 'Sie', '她'), P('我爷爷', 'mein Opa', 'meinen Opa', 'er', 'Er', '他'),
    P('我朋友', 'mein Freund', 'meinen Freund', 'er', 'Er', '他'), P('我同学', 'meine Mitschülerin', 'meine Mitschülerin', 'sie', 'Sie', '她'),
  ],
  L: [
    { zh: '学校', in: 'in die Schule', at: 'in der Schule' }, { zh: '商店', in: 'in den Laden', at: 'im Laden' },
    { zh: '书店', in: 'in die Buchhandlung', at: 'in der Buchhandlung' }, { zh: '图书馆', in: 'in die Bibliothek', at: 'in der Bibliothek' }, { zh: '饭店', in: 'ins Restaurant', at: 'im Restaurant' },
    { zh: '电影院', in: 'ins Kino', at: 'im Kino' }, { zh: '公园', in: 'in den Park', at: 'im Park' }, { zh: '超市', in: 'in den Supermarkt', at: 'im Supermarkt' }, { zh: '商场', in: 'ins Kaufhaus', at: 'im Kaufhaus' },
  ],
  F: [{ zh: '面包', de: 'Brot' }, { zh: '鸡蛋', de: 'Eier' }, { zh: '包子', de: 'Baozi' }, { zh: '米饭', de: 'Reis' }, { zh: '面条儿', de: 'Nudeln' }, { zh: '水果', de: 'Obst' }, { zh: '饺子', de: 'Jiaozi' }, { zh: '苹果', de: 'Äpfel' }, { zh: '肉', de: 'Fleisch' }, { zh: '鱼', de: 'Fisch' }],
  D: [{ zh: '水', de: 'Wasser' }, { zh: '茶', de: 'Tee' }, { zh: '牛奶', de: 'Milch' }, { zh: '咖啡', de: 'Kaffee' }, { zh: '奶茶', de: 'Milchtee' }],
  A: [{ zh: '看书', de: 'lesen' }, { zh: '看电视', de: 'fernsehen' }, { zh: '看电影', de: 'einen Film sehen' }, { zh: '唱歌', de: 'singen' }, { zh: '学习汉语', de: 'Chinesisch lernen' }, { zh: '写汉字', de: 'Zeichen schreiben' }, { zh: '听音乐', de: 'Musik hören' }, { zh: '休息', de: 'mich ausruhen' }],
  W: [{ zh: '很热', de: 'heiß' }, { zh: '很冷', de: 'kalt' }, { zh: '很好', de: 'schön' }, { zh: '不好', de: 'schlecht' }],
};

// {S} = Person: beim ersten Mal ausgeschrieben, danach 他/她.
const FRAMES = [
  { id: 'frei', title: '今天不上班', de: 'Ein freier Tag', lines: [
    ['今天我不上班。', 'Heute arbeite ich nicht.'],
    ['今天的天气{W}。', 'Das Wetter ist heute {W.de}.'],
    ['早上我吃{F}，喝{D}。', 'Morgens esse ich {F.de} und trinke {D.de}.'],
    ['{S}问我：“你今天想做什么？”', '{S} fragt mich: „Was möchtest du heute machen?“'],
    ['我说：“我想{A}。”', 'Ich sage: „Ich möchte {A.de}.“'],
    ['下午我们一起去{L}。', 'Am Nachmittag gehen wir zusammen {L.in}.'],
    ['那里的人很多。', 'Dort sind viele Leute.'],
    ['晚上我们回家吃饭。', 'Abends gehen wir zum Essen nach Hause.'],
    ['今天很累，也很高兴。', 'Heute war es anstrengend, aber auch schön.'],
  ] },
  { id: 'treffen', title: '你也在这里', de: 'Zufällig getroffen', lines: [
    ['我现在在{L}。', 'Ich bin gerade {L.at}.'],
    ['这里的人很多。', 'Hier sind viele Leute.'],
    ['我看见{P}了。', 'Ich sehe {P.akk}.'],
    ['{S}说：“你也在这里！”', '{S} sagt: „Du bist ja auch hier!“'],
    ['{S}问我：“你吃饭了吗？”', '{S} fragt mich: „Hast du schon gegessen?“'],
    ['我说：“没有，我想吃{F}。”', 'Ich sage: „Nein, ich möchte {F.de} essen.“'],
    ['“我也想吃，我们一起去吧！”', '„Ich auch, gehen wir zusammen!“'],
    ['我们吃了{F}，还喝了{D}。', 'Wir haben {F.de} gegessen und auch {D.de} getrunken.'],
  ] },
  { id: 'anruf', title: '打电话', de: 'Ein Anruf', lines: [
    ['晚上，{P}给我打电话。', 'Abends ruft {P.nom} mich an.'],
    ['{S}问：“你在做什么？”', '{S} fragt: „Was machst du gerade?“'],
    ['我说：“我在家，想{A}。”', 'Ich sage: „Ich bin zu Hause und möchte {A.de}.“'],
    ['“你明天有时间吗？”', '„Hast du morgen Zeit?“'],
    ['“有，我明天不忙。”', '„Ja, morgen habe ich nicht viel zu tun.“'],
    ['“那我们去{L}吧。”', '„Dann lass uns {L.in} gehen.“'],
    ['“好，我也想去！”', '„Gut, ich möchte auch hin!“'],
    ['“明天见！”', '„Bis morgen!“'],
  ] },
  { id: 'essen', title: '我最爱吃的', de: 'Mein Lieblingsessen', lines: [
    ['我最爱吃{F}。', 'Am liebsten esse ich {F.de}.'],
    ['{S}说：“你怎么天天吃{F}？”', '{S} sagt: „Wieso isst du jeden Tag {F.de}?“'],
    ['我说：“很好吃，也不贵。”', 'Ich sage: „Es schmeckt sehr gut und ist nicht teuer.“'],
    ['今天我们在家做饭。', 'Heute kochen wir zu Hause.'],
    ['我去买东西，{S}做菜。', 'Ich gehe einkaufen, {s} kocht.'],
    ['我们还喝了{D}。', 'Wir haben auch {D.de} getrunken.'],
    ['{S}说：“真好吃！”', '{S} sagt: „Wirklich lecker!“'],
    ['我很高兴。', 'Ich freue mich.'],
  ] },
  { id: 'zeichen', title: '我学写字', de: 'Ich lerne schreiben', lines: [
    ['我在学习写汉字。', 'Ich lerne gerade, chinesische Zeichen zu schreiben.'],
    ['汉字很多，也很难。', 'Es gibt viele Zeichen, und sie sind schwer.'],
    ['{S}会写很多字。', '{S} kann viele Zeichen schreiben.'],
    ['{S}教我写“我”和“你”。', '{S} bringt mir bei, „ich“ und „du“ zu schreiben.'],
    ['我写得很慢。', 'Ich schreibe sehr langsam.'],
    ['{S}说：“没关系，写对了就很好。”', '{S} sagt: „Macht nichts, Hauptsache richtig.“'],
    ['现在我会写很多字了。', 'Jetzt kann ich viele Zeichen schreiben.'],
    ['我还想学。', 'Ich möchte noch mehr lernen.'],
  ] },
  { id: 'sonntag', title: '没有人', de: 'Niemand da', lines: [
    ['我今天起来晚了。', 'Heute bin ich zu spät aufgestanden.'],
    ['我没有时间吃早饭。', 'Ich habe keine Zeit zum Frühstücken.'],
    ['我想：“老师会生气的！”', 'Ich denke: „Der Lehrer wird böse sein!“'],
    ['我很快地跑到学校。', 'Ich renne schnell zur Schule.'],
    ['学校里没有人。', 'In der Schule ist niemand.'],
    ['我给{P}打电话。', 'Ich rufe {P.akk} an.'],
    ['{S}笑了：“今天是星期天！”', '{S} lacht: „Heute ist Sonntag!“'],
    ['我回家吃了{F}，还想睡觉。', 'Ich bin nach Hause gegangen, habe {F.de} gegessen und will nur noch schlafen.'],
  ] },
];

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const unknownIn = (text, known) => new Set(parseText(text).filter((t) => t.w && !known.has(t.t)).map((t) => t.t));

function pickSlots(known) {
  const out = {};
  for (const [k, opts] of Object.entries(SLOTS)) {
    const mixed = shuffle(opts);
    out[k] = mixed.sort((a, b) => unknownIn(a.zh, known).size - unknownIn(b.zh, known).size)[0];
  }
  return out;
}

function build(frame, known, minLines) {
  const slots = pickSlots(known);
  const zhFill = (s, named) => s.replace(/\{(\w)\}/g, (_, k) => (k === 'S' ? (named ? slots.P.z : slots.P.zh) : slots[k].zh));
  // Zeilen ganz aus bekannten Wörtern zuerst; bei zu wenigen die mit den wenigsten neuen Wörtern ergänzen.
  const scored = frame.lines.map((l, i) => ({ l, i, n: unknownIn(zhFill(l[0], false), known).size }));
  const chosen = new Set(scored.filter((x) => x.n === 0).map((x) => x.i));
  for (const x of scored.filter((y) => y.n > 0).sort((a, b) => a.n - b.n || a.i - b.i)) { if (chosen.size >= minLines) break; chosen.add(x.i); }
  let named = false;
  const lines = [];
  for (const { l: [zh, de], i } of scored) {
    if (!chosen.has(i)) continue;
    const z = zhFill(zh, named);
    const subj = named ? slots.P.pron : slots.P.nom;
    const d = de.replace(/\{(\w)(?:\.(\w+))?\}/g, (_, k, f) => (k === 'S' ? cap(subj) : k === 's' ? subj : slots[k][f]));
    if (/\{[SP]\}/.test(zh)) named = true;
    const tokens = parseText(z);
    lines.push({ tokens, zh: tokens.map((t) => t.t).join(''), de: cap(d) });
  }
  const news = new Set(lines.flatMap((x) => x.tokens.filter((t) => t.w && !known.has(t.t)).map((t) => t.t)));
  return { id: frame.id, titleTokens: parseText(frame.title), de: frame.de, lines, newWords: [...news] };
}

let lastId = null;
export function generateText(known, minLines = 5) {
  const all = shuffle(FRAMES).filter((f) => f.id !== lastId).map((f) => build(f, known, minLines));
  // Texte ohne neue Wörter bevorzugen, unter den drei besten zufällig wählen
  all.sort((a, b) => a.newWords.length - b.newWords.length);
  const good = all.filter((t) => !t.newWords.length);
  const pool = good.length ? good : all.slice(0, 2);
  const t = pool[Math.floor(Math.random() * pool.length)];
  lastId = t.id;
  return t;
}
