// Grammatik HSK 3.0 – Stufen 4 bis 6 (Auswahl)
export const G4 = [
  {
    id: 'g4-lian', level: 4, title: '连……都/也……: sogar', pattern: '连 + Extremfall + 都/也 + Verb',
    explain: ['Mit <strong>连</strong> hebst du einen extremen Fall hervor: „sogar“, verneint „nicht einmal“.', 'Das betonte Element steht direkt hinter 连, danach folgt immer <strong>都</strong> oder <strong>也</strong>.'],
    structure: '连孩子都知道。',
    examples: [
      { zh: '这个问题连孩子都会回答。', py: 'Zhège wèntí lián háizi dōu huì huídá.', de: 'Diese Frage kann sogar ein Kind beantworten.' },
      { zh: '他忙得连饭也没吃。', py: 'Tā máng de lián fàn yě méi chī.', de: 'Er war so beschäftigt, dass er nicht einmal gegessen hat.' },
    ],
    mistakes: [{ wrong: '他连饭没吃。', right: '他连饭也没吃。', why: 'Nach 连 darf 都 oder 也 nicht fehlen.' }],
    compare: '也 allein heißt „auch“; erst mit 连 wird daraus „sogar“.',
    exercises: [
      { type: 'fill', zh: '他＿＿自己的名字都不会写。', options: ['连', '把', '被'], answer: 0, de: 'Er kann nicht einmal seinen eigenen Namen schreiben.' },
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['她连周末都工作。', '她连周末工作。', '连她工作周末都。'], answer: 0 },
    ],
  },
  {
    id: 'g4-zhiyao', level: 4, title: '只要……就…… und 只有……才……', pattern: '只要 A 就 B · 只有 A 才 B',
    explain: ['<strong>只要……就……</strong>: „wenn nur“. A genügt, andere Wege sind möglich.', '<strong>只有……才……</strong>: „nur wenn“. A ist die einzige Möglichkeit.'],
    structure: '只要努力，就能学会。· 只有努力，才能学会。',
    examples: [
      { zh: '只要你有时间，我们就去。', py: 'Zhǐyào nǐ yǒu shíjiān, wǒmen jiù qù.', de: 'Wenn du nur Zeit hast, gehen wir hin.' },
      { zh: '只有多写，才能记住汉字。', py: 'Zhǐyǒu duō xiě, cái néng jìzhù Hànzì.', de: 'Nur wenn man viel schreibt, kann man sich die Zeichen merken.' },
    ],
    mistakes: [{ wrong: '只有多写，就能记住。', right: '只有多写，才能记住。', why: '只有 gehört zu 才, 只要 gehört zu 就.' }],
    compare: '如果……就…… ist eine neutrale Bedingung ohne „genügt“ oder „nur so“.',
    exercises: [
      { type: 'fill', zh: '只有他来，我＿＿去。', options: ['才', '就', '都'], answer: 0, de: 'Nur wenn er kommt, gehe ich hin.' },
      { type: 'fill', zh: '只要不下雨，我们＿＿去爬山。', options: ['就', '才', '还'], answer: 0, de: 'Solange es nicht regnet, gehen wir wandern.' },
    ],
  },
  {
    id: 'g4-buguan', level: 4, title: '不管……都……: egal', pattern: '不管 + Fragewort / A 还是 B + 都 + Verb',
    explain: ['<strong>不管</strong> leitet ein, was keine Rolle spielt. Danach steht eine offene Form: Fragewort, 多 + Adjektiv, A-不-A oder A 还是 B.', 'Im zweiten Teil steht <strong>都</strong> oder 也. <strong>无论</strong> bedeutet dasselbe und klingt schriftlicher.'],
    structure: '不管多忙，他都运动。',
    examples: [
      { zh: '不管多忙，他每天都看书。', py: 'Bùguǎn duō máng, tā měi tiān dōu kàn shū.', de: 'Egal, wie beschäftigt er ist, er liest jeden Tag.' },
      { zh: '不管你去不去，我都要去。', py: 'Bùguǎn nǐ qù bu qù, wǒ dōu yào qù.', de: 'Ich gehe hin, egal ob du mitkommst oder nicht.' },
    ],
    mistakes: [{ wrong: '不管很忙，他都看书。', right: '不管多忙，他都看书。', why: 'Nach 不管 steht keine feste Aussage wie 很忙.' }],
    compare: '虽然 nennt eine Tatsache, 不管 lässt alle Möglichkeiten offen.',
    exercises: [
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['不管多贵，我都买。', '不管很贵，我都买。', '不管贵，我买。'], answer: 0 },
      { type: 'fill', zh: '不管谁问他，他＿＿不说。', options: ['都', '就', '才'], answer: 0, de: 'Egal wer ihn fragt, er sagt nichts.' },
    ],
  },
  {
    id: 'g4-jiran', level: 4, title: '既然……就……: da nun einmal', pattern: '既然 + bekannte Tatsache，就 + Schluss',
    explain: ['<strong>既然</strong> nennt etwas, das beide schon wissen, und zieht daraus einen Schluss.', 'Im zweiten Teil steht meist ein Vorschlag, eine Frage oder ein Urteil mit <strong>就</strong>.'],
    structure: '既然来了，就坐一会儿吧。',
    examples: [
      { zh: '既然你累了，就早点儿休息吧。', py: 'Jìrán nǐ lèi le, jiù zǎodiǎnr xiūxi ba.', de: 'Wenn du schon müde bist, ruh dich doch früher aus.' },
      { zh: '既然大家都同意，我们就这么做。', py: 'Jìrán dàjiā dōu tóngyì, wǒmen jiù zhème zuò.', de: 'Da alle einverstanden sind, machen wir es so.' },
    ],
    mistakes: [{ wrong: '既然下雨，所以我没去。', right: '因为下雨，所以我没去。', why: 'Für einen neuen, sachlichen Grund steht 因为.' }],
    compare: '因为 erklärt einen Grund, 既然 baut auf Bekanntem auf.',
    exercises: [
      { type: 'fill', zh: '＿＿来了，就一起吃饭吧。', options: ['既然', '虽然', '不但'], answer: 0, de: 'Wo du schon da bist, iss doch mit uns.' },
    ],
  },
  {
    id: 'g4-nandao', level: 4, title: 'Rhetorische Frage mit 难道', pattern: '难道 + Aussage + 吗？',
    explain: ['<strong>难道……吗？</strong> heißt „etwa …?“. Gemeint ist das Gegenteil des Gesagten.', '难道 steht vor oder direkt nach dem Subjekt.'],
    structure: '难道你不知道吗？',
    examples: [
      { zh: '难道你不认识我了吗？', py: 'Nándào nǐ bú rènshi wǒ le ma?', de: 'Erkennst du mich etwa nicht mehr?' },
      { zh: '这么简单的事，难道他不会做吗？', py: 'Zhème jiǎndān de shì, nándào tā bú huì zuò ma?', de: 'Kann er so etwas Einfaches etwa nicht?' },
    ],
    mistakes: [{ wrong: '难道你去哪儿？', right: '难道你要走吗？', why: '难道 steht in Ja/Nein-Fragen, nicht mit Fragewörtern.' }],
    compare: '不是……吗？ ist milder: „… ist doch so, oder?“',
    exercises: [
      { type: 'fill', zh: '＿＿你忘了今天是什么日子吗？', options: ['难道', '原来', '只要'], answer: 0, de: 'Hast du etwa vergessen, was heute für ein Tag ist?' },
    ],
  },
  {
    id: 'g4-duilaishuo', level: 4, title: '对……来说: für jemanden', pattern: '对 + Person + 来说，Aussage',
    explain: ['<strong>对……来说</strong> gibt an, aus wessen Sicht etwas gilt.', 'Es steht meist am Satzanfang.'],
    structure: '对我来说，写字很难。',
    examples: [
      { zh: '对我来说，听比写容易。', py: 'Duì wǒ lái shuō, tīng bǐ xiě róngyì.', de: 'Für mich ist Hören leichter als Schreiben.' },
      { zh: '对孩子来说，玩儿也很重要。', py: 'Duì háizi lái shuō, wánr yě hěn zhòngyào.', de: 'Für Kinder ist auch Spielen sehr wichtig.' },
    ],
    mistakes: [{ wrong: '为我来说，这很难。', right: '对我来说，这很难。', why: 'Feste Verbindung mit 对.' }],
    compare: '我觉得 drückt eine Meinung aus, 对我来说 eine persönliche Lage.',
    exercises: [
      { type: 'fill', zh: '＿＿他来说，这个工作不难。', options: ['对', '为', '给'], answer: 0, de: 'Für ihn ist diese Arbeit nicht schwer.' },
    ],
  },
  {
    id: 'g4-youyu', level: 4, title: '由于……因此……: aufgrund, daher', pattern: '由于 + Grund，因此 + Folge',
    explain: ['Schriftliche Form von 因为……所以……. Häufig in Nachrichten und Berichten.', '<strong>因此</strong> kann auch allein einen neuen Satz beginnen.'],
    structure: '由于天气不好，因此比赛取消了。',
    examples: [
      { zh: '由于下大雪，飞机不能起飞。', py: 'Yóuyú xià dàxuě, fēijī bù néng qǐfēi.', de: 'Wegen starken Schneefalls kann das Flugzeug nicht starten.' },
      { zh: '他工作很努力，因此大家都相信他。', py: 'Tā gōngzuò hěn nǔlì, yīncǐ dàjiā dōu xiāngxìn tā.', de: 'Er arbeitet fleißig, daher vertrauen ihm alle.' },
    ],
    mistakes: [{ wrong: '他没来，由于生病。', right: '他没来，因为他生病了。', why: '由于 steht normalerweise im ersten Satzteil.' }],
    compare: '因为 passt immer, 由于 vor allem schriftlich.',
    exercises: [
      { type: 'mc', q: 'Was klingt am schriftlichsten?', options: ['由于下雨，比赛取消了。', '下雨了，没比赛。', '因为下雨，不比了。'], answer: 0 },
    ],
  },
  {
    id: 'g4-qilai', level: 4, title: 'Verb + 起来: beginnen / wirken', pattern: 'Verb/Adjektiv + 起来',
    explain: ['Neben „hinauf“ bedeutet <strong>起来</strong>: Eine Handlung oder ein Zustand <strong>beginnt</strong>.', 'Nach 看、听、吃 usw. drückt es einen <strong>Eindruck</strong> aus: „sieht aus, klingt, schmeckt“.'],
    structure: '笑起来 · 看起来很好',
    examples: [
      { zh: '听到这个消息，他笑了起来。', py: 'Tīngdào zhège xiāoxi, tā xiàole qǐlai.', de: 'Als er die Nachricht hörte, fing er an zu lachen.' },
      { zh: '你看起来有点儿累。', py: 'Nǐ kàn qǐlai yǒudiǎnr lèi.', de: 'Du siehst etwas müde aus.' },
    ],
    mistakes: [{ wrong: '他唱起来歌了。', right: '他唱起歌来了。', why: 'Das Objekt steht zwischen 起 und 来.' }],
    compare: '下去 heißt „weiter so“, 起来 „fängt an“.',
    exercises: [
      { type: 'fill', zh: '天气慢慢热＿＿了。', options: ['起来', '下去', '出来'], answer: 0, de: 'Es wird allmählich warm.' },
    ],
  },
];

export const G5 = [
  {
    id: 'g5-jishi', level: 5, title: '即使……也……: selbst wenn', pattern: '即使 + Annahme，也 + Ergebnis',
    explain: ['<strong>即使……也……</strong> nennt eine angenommene Bedingung, die nichts am Ergebnis ändert.', 'Umgangssprachlich sagt man auch <strong>就算……也……</strong>.'],
    structure: '即使下雨，我也去。',
    examples: [
      { zh: '即使很晚，他也会给妈妈打电话。', py: 'Jíshǐ hěn wǎn, tā yě huì gěi māma dǎ diànhuà.', de: 'Selbst wenn es spät ist, ruft er seine Mutter an.' },
      { zh: '即使失败了，也没关系。', py: 'Jíshǐ shībài le, yě méi guānxi.', de: 'Selbst wenn es misslingt, ist es nicht schlimm.' },
    ],
    mistakes: [{ wrong: '即使下雨，但是我去。', right: '即使下雨，我也去。', why: '即使 wird mit 也 fortgesetzt, nicht mit 但是.' }],
    compare: '虽然 = Tatsache („obwohl“), 即使 = Annahme („selbst wenn“).',
    exercises: [
      { type: 'fill', zh: '即使你不说，我＿＿知道。', options: ['也', '就', '但'], answer: 0, de: 'Selbst wenn du nichts sagst, weiß ich es.' },
    ],
  },
  {
    id: 'g5-yuqi', level: 5, title: '与其……不如……: lieber … als', pattern: '与其 A，不如 B',
    explain: ['Von zwei Möglichkeiten ist <strong>B die bessere</strong>: „statt A lieber B“.', 'Achtung bei der Reihenfolge: Das Abgelehnte steht zuerst.'],
    structure: '与其等他，不如自己做。',
    examples: [
      { zh: '与其在家看电视，不如出去走走。', py: 'Yǔqí zài jiā kàn diànshì, bùrú chūqu zǒuzou.', de: 'Statt zu Hause fernzusehen, geht man lieber etwas hinaus.' },
      { zh: '与其后悔，不如现在开始努力。', py: 'Yǔqí hòuhuǐ, bùrú xiànzài kāishǐ nǔlì.', de: 'Fang lieber jetzt an, dich anzustrengen, als es zu bereuen.' },
    ],
    mistakes: [{ wrong: '不如坐车，与其走路。', right: '与其坐车，不如走路。', why: '与其 kommt immer zuerst.' }],
    compare: 'A 不如 B allein heißt: A ist nicht so gut wie B.',
    exercises: [
      { type: 'mc', q: '„与其坐车，不如走路。“ Was ist besser?', options: ['Zu Fuß gehen', 'Fahren', 'Beides gleich'], answer: 0 },
    ],
  },
  {
    id: 'g5-fei', level: 5, title: '非……不可: unbedingt müssen', pattern: '非 + Verb/Nomen + 不可',
    explain: ['Doppelte Verneinung mit starker Betonung: „es geht nicht ohne“, also <strong>unbedingt müssen</strong>.', 'Gesprochen auch <strong>非得……不可</strong> oder nur 非要…….'],
    structure: '我非去不可。',
    examples: [
      { zh: '这件事非他不可。', py: 'Zhè jiàn shì fēi tā bùkě.', de: 'Für diese Sache kommt nur er infrage.' },
      { zh: '再不走，我们非迟到不可。', py: 'Zài bù zǒu, wǒmen fēi chídào bùkě.', de: 'Wenn wir jetzt nicht gehen, kommen wir garantiert zu spät.' },
    ],
    mistakes: [{ wrong: '我非去。', right: '我非去不可。', why: 'Der zweite Teil 不可 gehört dazu.' }],
    compare: '必须 ist neutral, 非……不可 deutlich stärker.',
    exercises: [
      { type: 'fill', zh: '你病得这么重，非去医院＿＿。', options: ['不可', '不会', '不能'], answer: 0, de: 'Du bist so krank, du musst unbedingt ins Krankenhaus.' },
    ],
  },
  {
    id: 'g5-yifangmian', level: 5, title: '一方面……另一方面……', pattern: '一方面 A，另一方面 B',
    explain: ['Stellt zwei Seiten, Gründe oder Ziele nebeneinander: „einerseits … andererseits“.', 'Anders als im Deutschen müssen die Seiten kein Gegensatz sein.'],
    structure: '一方面学习，另一方面工作。',
    examples: [
      { zh: '他去北京，一方面是工作，另一方面是看朋友。', py: 'Tā qù Běijīng, yì fāngmiàn shì gōngzuò, lìng yì fāngmiàn shì kàn péngyou.', de: 'Er fährt einerseits beruflich nach Peking, andererseits, um Freunde zu besuchen.' },
    ],
    mistakes: [{ wrong: '他一方面走路，另一方面唱歌。', right: '他一边走路，一边唱歌。', why: 'Für gleichzeitige Handlungen steht 一边……一边…….' }],
    compare: '一边……一边…… = gleichzeitig tun.',
    exercises: [
      { type: 'mc', q: 'Er isst und sieht dabei fern. Was passt?', options: ['他一边吃饭，一边看电视。', '他一方面吃饭，另一方面看电视。'], answer: 0 },
    ],
  },
  {
    id: 'g5-dangzuo', level: 5, title: '把 A 当作 B: als etwas betrachten', pattern: '把 A 当作 / 看成 / 变成 B',
    explain: ['Mit <strong>把 A 当作 B</strong> sagst du, wofür jemand etwas hält oder als was er es behandelt.', 'Nach demselben Muster: 看成 (ansehen als), 变成 (machen zu), 翻译成 (übersetzen in).'],
    structure: '我把他当作朋友。',
    examples: [
      { zh: '她把学生当作自己的孩子。', py: 'Tā bǎ xuésheng dàngzuò zìjǐ de háizi.', de: 'Sie behandelt die Schüler wie ihre eigenen Kinder.' },
      { zh: '请把这句话翻译成中文。', py: 'Qǐng bǎ zhè jù huà fānyì chéng Zhōngwén.', de: 'Bitte übersetze diesen Satz ins Chinesische.' },
    ],
    mistakes: [{ wrong: '我当作他朋友。', right: '我把他当作朋友。', why: 'A und B brauchen hier 把.' }],
    compare: '当 mit viertem Ton: halten für. 当 mit erstem Ton: arbeiten als.',
    exercises: [
      { type: 'order', zh: '我把他当作朋友。', de: 'Ich betrachte ihn als Freund.' },
    ],
  },
  {
    id: 'g5-suizhe', level: 5, title: '随着: im Zuge von', pattern: '随着 + Entwicklung，Veränderung',
    explain: ['<strong>随着</strong> verknüpft zwei Entwicklungen: „mit, im Zuge von“.', 'Danach steht eine Nomengruppe, meist mit 的 und Wörtern wie 发展、提高、变化.'],
    structure: '随着科技的发展，生活更方便了。',
    examples: [
      { zh: '随着经济的发展，城市越来越大。', py: 'Suízhe jīngjì de fāzhǎn, chéngshì yuè lái yuè dà.', de: 'Mit der wirtschaftlichen Entwicklung werden die Städte immer größer.' },
    ],
    mistakes: [{ wrong: '随着经济发展了，城市变大。', right: '随着经济的发展，城市变大了。', why: 'Nach 随着 folgt eine Nomengruppe, kein ganzer Satz mit 了.' }],
    compare: '跟着 heißt wörtlich „hinterhergehen“.',
    exercises: [
      { type: 'fill', zh: '＿＿年龄的增长，他的想法变了。', options: ['随着', '沿着', '跟着'], answer: 0, de: 'Mit zunehmendem Alter änderten sich seine Ansichten.' },
    ],
  },
  {
    id: 'g5-yibian', level: 5, title: '以便: damit', pattern: 'Handlung，以便 + Zweck',
    explain: ['<strong>以便</strong> leitet im zweiten Satzteil den Zweck ein: „damit, um … zu“.', 'Schriftlich und förmlich.'],
    structure: '请早点儿到，以便做准备。',
    examples: [
      { zh: '请留下电话，以便我们联系您。', py: 'Qǐng liúxià diànhuà, yǐbiàn wǒmen liánxì nín.', de: 'Bitte hinterlassen Sie Ihre Telefonnummer, damit wir Sie erreichen können.' },
    ],
    mistakes: [{ wrong: '以便学中文，我去中国。', right: '为了学中文，我去中国。', why: '以便 steht nie am Satzanfang.' }],
    compare: '为了 + Zweck steht vorne, 以便 + Zweck hinten.',
    exercises: [
      { type: 'fill', zh: '请写清楚，＿＿别人看懂。', options: ['以便', '为了', '因为'], answer: 0, de: 'Bitte schreib deutlich, damit andere es lesen können.' },
    ],
  },
  {
    id: 'g5-faner', level: 5, title: '却 und 反而: jedoch, im Gegenteil', pattern: 'Subjekt + 却 / 反而 + Verb',
    explain: ['<strong>却</strong> ist ein Adverb und steht <strong>nach dem Subjekt</strong>: „jedoch“.', '<strong>反而</strong> betont das Gegenteil des Erwarteten: „stattdessen, sogar im Gegenteil“.'],
    structure: '他没生气，反而笑了。',
    examples: [
      { zh: '他很有钱，却不快乐。', py: 'Tā hěn yǒu qián, què bú kuàilè.', de: 'Er ist reich, aber nicht glücklich.' },
      { zh: '吃了药，他的病反而更重了。', py: 'Chīle yào, tā de bìng fǎn’ér gèng zhòng le.', de: 'Nach der Medizin wurde seine Krankheit sogar schlimmer.' },
    ],
    mistakes: [{ wrong: '我等他，却他没来。', right: '我等他，他却没来。', why: '却 steht nach dem Subjekt.' }],
    compare: '但是 steht vor dem Subjekt und lässt sich mit 却 verbinden: 但是他却…….',
    exercises: [
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['我去了，他却没去。', '我去了，却他没去。'], answer: 0 },
    ],
  },
];

export const G6 = [
  {
    id: 'g6-yiwei', level: 6, title: '以……为……: als … nehmen', pattern: '以 A 为 B',
    explain: ['Schriftliches Muster für „A als B nehmen“ oder „A zum B haben“.', 'Häufig sind 以……为主 (hauptsächlich), 以……为例 (als Beispiel), 以……为中心 (im Mittelpunkt).'],
    structure: '以米饭为主',
    examples: [
      { zh: '南方人以米饭为主。', py: 'Nánfāngrén yǐ mǐfàn wéi zhǔ.', de: 'Im Süden isst man hauptsächlich Reis.' },
      { zh: '我们以这座城市为例。', py: 'Wǒmen yǐ zhè zuò chéngshì wéi lì.', de: 'Wir nehmen diese Stadt als Beispiel.' },
    ],
    mistakes: [{ wrong: '以米饭是主。', right: '以米饭为主。', why: 'In dieser Form steht 为 (wéi), nicht 是.' }],
    compare: '把 A 当作 B ist die gesprochene Entsprechung.',
    exercises: [
      { type: 'fill', zh: '这个班以练习口语＿＿主。', options: ['为', '是', '做'], answer: 0, de: 'In diesem Kurs wird hauptsächlich Sprechen geübt.' },
    ],
  },
  {
    id: 'g6-zhisuoyi', level: 6, title: '之所以……是因为……', pattern: 'Subjekt + 之所以 + Folge，是因为 + Grund',
    explain: ['Dreht 因为……所以…… um: Erst kommt die <strong>Folge</strong>, dann betont der <strong>Grund</strong>.', '之所以 steht nach dem Subjekt.'],
    structure: '他之所以成功，是因为努力。',
    examples: [
      { zh: '他之所以成功，是因为他从不放弃。', py: 'Tā zhī suǒyǐ chénggōng, shì yīnwèi tā cóng bú fàngqì.', de: 'Er ist deshalb erfolgreich, weil er nie aufgibt.' },
    ],
    mistakes: [{ wrong: '之所以他成功，因为努力。', right: '他之所以成功，是因为努力。', why: 'Subjekt zuerst, und im zweiten Teil 是因为.' }],
    compare: '因为……所以…… nennt zuerst den Grund.',
    exercises: [
      { type: 'fill', zh: '我之所以没去，＿＿我病了。', options: ['是因为', '所以', '因此'], answer: 0, de: 'Ich bin deshalb nicht hingegangen, weil ich krank war.' },
    ],
  },
  {
    id: 'g6-chufei', level: 6, title: '除非……否则……: es sei denn', pattern: '除非 + Bedingung，否则 + Folge',
    explain: ['<strong>除非</strong> nennt die einzige Bedingung, <strong>否则</strong> sagt, was sonst geschieht.', 'Auch möglich: 除非……才……, „nur wenn“.'],
    structure: '除非你去，否则我不去。',
    examples: [
      { zh: '除非你道歉，否则她不会原谅你。', py: 'Chúfēi nǐ dàoqiàn, fǒuzé tā bú huì yuánliàng nǐ.', de: 'Sie wird dir nicht verzeihen, es sei denn, du entschuldigst dich.' },
    ],
    mistakes: [{ wrong: '除非你不去，否则我不去。', right: '除非你去，否则我不去。', why: 'Nach 除非 steht die Bedingung ohne Verneinung.' }],
    compare: '只有……才…… drückt dieselbe Bedingung positiv aus.',
    exercises: [
      { type: 'fill', zh: '除非下大雨，＿＿比赛不会取消。', options: ['否则', '所以', '而且'], answer: 0, de: 'Das Spiel wird nicht abgesagt, es sei denn, es regnet stark.' },
    ],
  },
  {
    id: 'g6-fanshi', level: 6, title: '凡是……都……: alle, die', pattern: '凡是 + Gruppe + 都 + Aussage',
    explain: ['<strong>凡是</strong> fasst ausnahmslos alle einer Gruppe zusammen.', 'Es steht am Satzanfang und wird mit <strong>都</strong> fortgesetzt.'],
    structure: '凡是学生都可以参加。',
    examples: [
      { zh: '凡是去过那里的人都说很美。', py: 'Fánshì qùguo nàli de rén dōu shuō hěn měi.', de: 'Alle, die schon dort waren, sagen, dass es sehr schön ist.' },
    ],
    mistakes: [{ wrong: '我喜欢凡是水果。', right: '凡是水果我都喜欢。', why: '凡是 kann nicht beim Objekt hinter dem Verb stehen.' }],
    compare: '所有 ist neutral und auch hinter dem Verb möglich.',
    exercises: [
      { type: 'fill', zh: '＿＿他写的书，我都看过。', options: ['凡是', '即使', '除非'], answer: 0, de: 'Alle Bücher, die er geschrieben hat, habe ich gelesen.' },
    ],
  },
  {
    id: 'g6-hekuang', level: 6, title: '何况: geschweige denn', pattern: 'Aussage，何况 + stärkerer Fall + (呢)',
    explain: ['<strong>何况</strong> steigert: Wenn schon A gilt, dann B erst recht.', 'Oft mit 连……都…… im ersten Teil und 呢 am Ende.'],
    structure: '连大人都怕，何况孩子呢？',
    examples: [
      { zh: '这个字连老师都不认识，何况学生呢？', py: 'Zhège zì lián lǎoshī dōu bú rènshi, hékuàng xuésheng ne?', de: 'Dieses Zeichen kennt nicht einmal der Lehrer, geschweige denn die Schüler.' },
    ],
    mistakes: [{ wrong: '何况孩子怕，大人也怕。', right: '大人都怕，何况孩子呢？', why: 'Der stärkere Fall steht im zweiten Teil.' }],
    compare: '而且 fügt nur hinzu, 何况 steigert.',
    exercises: [
      { type: 'fill', zh: '走路都要一个小时，＿＿还拿着行李呢？', options: ['何况', '否则', '从而'], answer: 0, de: 'Schon zu Fuß dauert es eine Stunde, erst recht mit Gepäck.' },
    ],
  },
  {
    id: 'g6-miande', level: 6, title: '免得: damit nicht', pattern: 'Handlung，免得 + Unerwünschtes',
    explain: ['<strong>免得</strong> nennt, was man vermeiden will: „damit nicht, sonst“.', 'Schriftlich steht dafür <strong>以免</strong>. Danach folgt <strong>keine</strong> Verneinung.'],
    structure: '带上雨伞，免得淋雨。',
    examples: [
      { zh: '你给妈妈打个电话，免得她担心。', py: 'Nǐ gěi māma dǎ ge diànhuà, miǎnde tā dānxīn.', de: 'Ruf deine Mutter an, damit sie sich keine Sorgen macht.' },
    ],
    mistakes: [{ wrong: '早点儿走，免得不迟到。', right: '早点儿走，免得迟到。', why: '免得 enthält die Verneinung schon.' }],
    compare: '以便 = damit etwas gelingt, 免得 = damit etwas nicht passiert.',
    exercises: [
      { type: 'fill', zh: '多穿点儿衣服，＿＿感冒。', options: ['免得', '以便', '从而'], answer: 0, de: 'Zieh dich wärmer an, damit du dich nicht erkältest.' },
    ],
  },
  {
    id: 'g6-conger', level: 6, title: '从而: und dadurch', pattern: 'Handlung，从而 + Ergebnis',
    explain: ['<strong>从而</strong> verbindet eine Maßnahme mit ihrem Ergebnis.', 'Beide Teile haben dasselbe Subjekt, das im zweiten Teil wegfällt. Schriftsprache.'],
    structure: '改变方法，从而提高水平。',
    examples: [
      { zh: '他每天练习，从而提高了水平。', py: 'Tā měi tiān liànxí, cóng’ér tígāole shuǐpíng.', de: 'Er übte täglich und verbesserte dadurch sein Niveau.' },
    ],
    mistakes: [{ wrong: '他病了，从而我去看他。', right: '他病了，所以我去看他。', why: 'Bei wechselndem Subjekt steht 所以.' }],
    compare: '因此 = daher (auch mit neuem Subjekt), 从而 = und dadurch.',
    exercises: [
      { type: 'mc', q: 'Was bedeutet 从而?', options: ['und dadurch', 'obwohl', 'es sei denn'], answer: 0 },
    ],
  },
  {
    id: 'g6-ningke', level: 6, title: '宁可……也……: lieber … als', pattern: '宁可 A，也不 B · 宁可 A，也要 B',
    explain: ['Man nimmt das unangenehme A in Kauf, um B zu vermeiden (<strong>也不</strong>) oder zu erreichen (<strong>也要</strong>).', 'Gleichbedeutend: 宁愿.'],
    structure: '宁可走路，也不坐他的车。',
    examples: [
      { zh: '我宁可不睡觉，也要把书看完。', py: 'Wǒ nìngkě bú shuìjiào, yě yào bǎ shū kànwán.', de: 'Lieber schlafe ich nicht, als das Buch nicht zu Ende zu lesen.' },
      { zh: '他宁可自己做，也不找人帮忙。', py: 'Tā nìngkě zìjǐ zuò, yě bù zhǎo rén bāngmáng.', de: 'Er macht es lieber selbst, als jemanden um Hilfe zu bitten.' },
    ],
    mistakes: [{ wrong: '宁可喝茶，不如喝水。', right: '与其喝茶，不如喝水。', why: '不如 gehört zu 与其, nicht zu 宁可.' }],
    compare: '与其 A 不如 B: B ist besser. 宁可 A 也不 B: A wird gewählt.',
    exercises: [
      { type: 'mc', q: '„他宁可走路，也不坐车。“ Was macht er?', options: ['Er geht zu Fuß', 'Er fährt', 'Er bleibt zu Hause'], answer: 0 },
    ],
  },
];
