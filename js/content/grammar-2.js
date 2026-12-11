// Grammatik HSK 3.0 – Stufe 2
export const G2 = [
  {
    id: 'g2-bi', level: 2, title: 'Vergleiche mit 比、没有、一样', pattern: 'A + 比 + B + Adjektiv',
    explain: [
      '<strong>A 比 B + Adjektiv</strong>: A ist …er als B. Vor dem Adjektiv steht <strong>kein 很</strong>; erlaubt sind 更 (noch) oder eine Mengenangabe danach (一点儿、多了).',
      'Verneinung: <strong>A 没有 B + Adjektiv</strong> (A ist nicht so … wie B).',
      'Gleichheit: <strong>A 跟 B 一样 (+ Adjektiv)</strong>.',
    ],
    structure: '他比我高。· 他比我高一点儿。· 我没有他高。· 我跟他一样高。',
    examples: [
      { zh: '今天比昨天冷。', py: 'Jīntiān bǐ zuótiān lěng.', de: 'Heute ist es kälter als gestern.' },
      { zh: '哥哥比我大三岁。', py: 'Gēge bǐ wǒ dà sān suì.', de: 'Mein Bruder ist drei Jahre älter als ich.' },
      { zh: '我的汉字没有你的好看。', py: 'Wǒ de Hànzì méiyǒu nǐ de hǎokàn.', de: 'Meine Zeichen sind nicht so schön wie deine.' },
      { zh: '这个跟那个一样贵。', py: 'Zhège gēn nàge yíyàng guì.', de: 'Dieses ist genauso teuer wie jenes.' },
    ],
    mistakes: [
      { wrong: '他比我很高。', right: '他比我高。/ 他比我更高。', why: 'Im 比-Satz kein 很.' },
      { wrong: '他不比我高。(als normale Verneinung)', right: '他没有我高。', why: '不比 widerspricht nur einer Annahme; normal ist 没有.' },
    ],
    compare: 'Mengenangabe steht nach dem Adjektiv: 贵一点儿、大三岁、好多了.',
    exercises: [
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['他比我高一点儿。', '他比我很高。', '他比我一点儿高。'], answer: 0 },
      { type: 'fill', zh: '我＿＿他高。', options: ['没有', '不', '不比有'], answer: 0, de: 'Ich bin nicht so groß wie er.' },
      { type: 'order', zh: '今天比昨天冷。', de: 'Heute ist es kälter als gestern.' },
    ],
  },
  {
    id: 'g2-guo', level: 2, title: 'Erfahrung mit 过', pattern: 'Verb + 过 + (Objekt)',
    explain: [
      '<strong>过</strong> nach dem Verb: „schon einmal (in der Vergangenheit) erlebt“.',
      'Verneinung: <strong>没(有) + Verb + 过</strong> – hier bleibt 过 erhalten!',
      'Häufig mit Häufigkeit: 我去过两次。',
    ],
    structure: '我去过中国。· 我没吃过北京烤鸭。',
    examples: [
      { zh: '你去过上海吗？', py: 'Nǐ qùguo Shànghǎi ma?', de: 'Warst du schon einmal in Shanghai?' },
      { zh: '我没看过这个电影。', py: 'Wǒ méi kànguo zhège diànyǐng.', de: 'Diesen Film habe ich noch nie gesehen.' },
      { zh: '我学过一年汉语。', py: 'Wǒ xuéguo yì nián Hànyǔ.', de: 'Ich habe ein Jahr lang Chinesisch gelernt.' },
    ],
    mistakes: [
      { wrong: '我没去过了。', right: '我没去过。', why: 'Kein 了 nach 没……过.' },
    ],
    compare: '了 = Handlung abgeschlossen (konkret); 过 = Erfahrung (irgendwann einmal).',
    exercises: [
      { type: 'fill', zh: '我没吃＿＿这个菜。', options: ['过', '了', '着'], answer: 0, de: 'Dieses Gericht habe ich noch nie gegessen.' },
      { type: 'order', zh: '你去过上海吗？', de: 'Warst du schon einmal in Shanghai?' },
    ],
  },
  {
    id: 'g2-de-comp', level: 2, title: 'Gradkomplement mit 得', pattern: 'Verb + 得 + Bewertung',
    explain: [
      'Wie gut/schnell/… jemand etwas tut: <strong>Verb + 得 + (很) + Adjektiv</strong>.',
      'Mit Objekt wird das Verb wiederholt oder das Objekt vorangestellt: 他说汉语说得很好。/ 他汉语说得很好。',
      'Verneinung: Verb + 得 + 不 + Adjektiv.',
    ],
    structure: '她跑得很快。· 他字写得很好看。',
    examples: [
      { zh: '你说得很好！', py: 'Nǐ shuō de hěn hǎo!', de: 'Du sprichst sehr gut!' },
      { zh: '他汉字写得不好。', py: 'Tā Hànzì xiě de bù hǎo.', de: 'Er schreibt Zeichen nicht gut.' },
      { zh: '我今天起得很早。', py: 'Wǒ jīntiān qǐ de hěn zǎo.', de: 'Ich bin heute sehr früh aufgestanden.' },
    ],
    mistakes: [
      { wrong: '他说汉语得很好。', right: '他说汉语说得很好。', why: 'Direkt vor 得 muss das Verb stehen.' },
      { wrong: '他说的很好。', right: '他说得很好。', why: 'Nach Verben steht 得, nicht 的.' },
    ],
    compare: '的 (vor Nomen) · 地 (vor Verben) · 得 (nach Verben).',
    exercises: [
      { type: 'fill', zh: '她唱＿＿很好听。', options: ['得', '的', '地'], answer: 0, de: 'Sie singt sehr schön.' },
      { type: 'order', zh: '你说得很好！', de: 'Du sprichst sehr gut!' },
    ],
  },
  {
    id: 'g2-result', level: 2, title: 'Resultativkomplemente (看到、听懂、写错、做完)', pattern: 'Verb + Ergebnis',
    explain: [
      'Ein zweites Wort nach dem Verb gibt das <strong>Ergebnis</strong> an: 看 (schauen) → <strong>看到 / 看见</strong> (sehen), 听 → <strong>听懂</strong> (verstehen).',
      'Häufige Ergebnisse: 到、见、懂、完、好、错、对、会.',
      'Verneinung mit <strong>没</strong>: 我没听懂。',
    ],
    structure: '我写完作业了。· 你听懂了吗？',
    examples: [
      { zh: '我听懂了。', py: 'Wǒ tīngdǒng le.', de: 'Ich habe es verstanden.' },
      { zh: '这个字你写错了。', py: 'Zhège zì nǐ xiěcuò le.', de: 'Dieses Zeichen hast du falsch geschrieben.' },
      { zh: '我还没做完。', py: 'Wǒ hái méi zuòwán.', de: 'Ich bin noch nicht fertig.' },
    ],
    mistakes: [
      { wrong: '我不听懂。', right: '我没听懂。', why: 'Ergebnis nicht erreicht → 没.' },
    ],
    compare: '看 (hinsehen) ≠ 看见 (tatsächlich sehen); 找 (suchen) ≠ 找到 (finden).',
    exercises: [
      { type: 'fill', zh: '你听＿＿了吗？', options: ['懂', '过', '着'], answer: 0, de: 'Hast du es verstanden?' },
      { type: 'fill', zh: '我＿＿写完。', options: ['还没', '还不', '不'], answer: 0, de: 'Ich bin noch nicht fertig mit Schreiben.' },
    ],
  },
  {
    id: 'g2-shide', level: 2, title: 'Betonung mit 是……的', pattern: '是 + Zeit/Ort/Art + Verb + 的',
    explain: [
      'Bei einer <strong>bereits bekannten, vergangenen Handlung</strong> betont 是……的, <strong>wann, wo, wie oder mit wem</strong> sie geschah.',
      '是 kann im positiven Satz entfallen, 的 nicht.',
    ],
    structure: '我是坐飞机来的。· 你是什么时候到的？',
    examples: [
      { zh: '我是昨天到的。', py: 'Wǒ shì zuótiān dào de.', de: 'Ich bin gestern angekommen.' },
      { zh: '你是怎么来的？', py: 'Nǐ shì zěnme lái de?', de: 'Wie bist du gekommen?' },
      { zh: '他不是一个人去的。', py: 'Tā bú shì yí gè rén qù de.', de: 'Er ist nicht allein hingegangen.' },
    ],
    mistakes: [
      { wrong: '我是坐火车来了。', right: '我是坐火车来的。', why: '是……的 statt 了.' },
    ],
    compare: '了: Ist es passiert? 是……的: Wie/wann/wo ist es passiert?',
    exercises: [
      { type: 'fill', zh: '我是坐火车来＿＿。', options: ['的', '了', '过'], answer: 0, de: 'Ich bin mit dem Zug gekommen.' },
      { type: 'order', zh: '我是昨天到的。', de: 'Ich bin gestern angekommen.' },
    ],
  },
  {
    id: 'g2-yinwei', level: 2, title: 'Grund und Folge: 因为……所以……', pattern: '因为 + Grund，所以 + Folge',
    explain: [
      '<strong>因为</strong> leitet den Grund ein, <strong>所以</strong> die Folge. Beide können zusammen oder einzeln stehen.',
      'Im Chinesischen kommt der Grund normalerweise <strong>zuerst</strong>.',
    ],
    structure: '因为下雨，所以我没去。',
    examples: [
      { zh: '因为我病了，所以没去上课。', py: 'Yīnwèi wǒ bìng le, suǒyǐ méi qù shàngkè.', de: 'Weil ich krank war, bin ich nicht zum Unterricht gegangen.' },
      { zh: '今天很冷，所以我穿了很多衣服。', py: 'Jīntiān hěn lěng, suǒyǐ wǒ chuān le hěn duō yīfu.', de: 'Heute ist es kalt, deshalb habe ich viel angezogen.' },
      { zh: '你为什么不高兴？', py: 'Nǐ wèishénme bù gāoxìng?', de: 'Warum bist du nicht froh?' },
    ],
    mistakes: [
      { wrong: '所以下雨，因为我没去。', right: '因为下雨，所以我没去。', why: '因为 = Grund, 所以 = Folge.' },
    ],
    compare: 'Frage nach dem Grund: 为什么？ Antwort: 因为……',
    exercises: [
      { type: 'fill', zh: '因为太累了，＿＿我想休息。', options: ['所以', '但是', '还是'], answer: 0, de: 'Weil ich zu müde bin, möchte ich mich ausruhen.' },
    ],
  },
  {
    id: 'g2-suiran', level: 2, title: 'Gegensatz: 虽然……但是……', pattern: '虽然 A，但是 B',
    explain: [
      '<strong>虽然</strong> (obwohl) und <strong>但是 / 可是</strong> (aber) stehen im Chinesischen <strong>zusammen</strong> – anders als im Deutschen.',
      '虽然 steht vor oder nach dem Subjekt des ersten Teilsatzes.',
    ],
    structure: '虽然汉字很难，但是很有意思。',
    examples: [
      { zh: '虽然很贵，但是很好吃。', py: 'Suīrán hěn guì, dànshì hěn hǎochī.', de: 'Es ist zwar teuer, aber sehr lecker.' },
      { zh: '他虽然很忙，但是每天都学习。', py: 'Tā suīrán hěn máng, dànshì měitiān dōu xuéxí.', de: 'Obwohl er sehr beschäftigt ist, lernt er jeden Tag.' },
    ],
    mistakes: [
      { wrong: '虽然很难，我想学。', right: '虽然很难，但是我想学。', why: '虽然 braucht im zweiten Teil 但是/可是.' },
    ],
    compare: '因为……所以…… (Grund–Folge) vs. 虽然……但是…… (Einräumung–Gegensatz).',
    exercises: [
      { type: 'fill', zh: '虽然下雨了，＿＿我们还是去了。', options: ['但是', '所以', '因为'], answer: 0, de: 'Obwohl es regnete, sind wir trotzdem gegangen.' },
    ],
  },
  {
    id: 'g2-haishi', level: 2, title: '还是 oder 或者 („oder“)', pattern: 'A 还是 B？ · A 或者 B。',
    explain: [
      '<strong>还是</strong> steht in <strong>Fragen</strong> („A oder B?“).',
      '<strong>或者</strong> steht in <strong>Aussagen</strong> („entweder A oder B, beides geht“).',
    ],
    structure: '你喝茶还是喝咖啡？ · 我们星期六或者星期天去。',
    examples: [
      { zh: '你今天去还是明天去？', py: 'Nǐ jīntiān qù háishi míngtiān qù?', de: 'Gehst du heute oder morgen?' },
      { zh: '我们坐火车或者坐飞机去。', py: 'Wǒmen zuò huǒchē huòzhě zuò fēijī qù.', de: 'Wir fahren mit dem Zug oder fliegen.' },
    ],
    mistakes: [
      { wrong: '你要茶或者咖啡？', right: '你要茶还是咖啡？', why: 'In Entscheidungsfragen → 还是.' },
    ],
    compare: '还是 hat auch die Bedeutung „immer noch“ / „doch lieber“: 还是你去吧。',
    exercises: [
      { type: 'fill', zh: '你是中国人＿＿日本人？', options: ['还是', '或者', '和'], answer: 0, de: 'Bist du Chinese oder Japaner?' },
      { type: 'fill', zh: '我明天＿＿后天给你打电话。', options: ['或者', '还是', '和'], answer: 0, de: 'Ich rufe dich morgen oder übermorgen an.' },
    ],
  },
  {
    id: 'g2-yaole', level: 2, title: 'Bald: 要……了 / 快……了', pattern: '(快/就)要 + Verb + 了',
    explain: [
      '<strong>要……了 / 快要……了 / 快……了</strong>: Etwas steht unmittelbar bevor.',
      'Mit genauer Zeitangabe nur <strong>就要……了</strong>, nicht 快要: 明天就要考试了。',
    ],
    structure: '火车快要开了。· 下个月我就要回国了。',
    examples: [
      { zh: '快下雨了。', py: 'Kuài xià yǔ le.', de: 'Es wird gleich regnen.' },
      { zh: '电影要开始了。', py: 'Diànyǐng yào kāishǐ le.', de: 'Der Film fängt gleich an.' },
      { zh: '明天就要考试了。', py: 'Míngtiān jiù yào kǎoshì le.', de: 'Morgen ist schon die Prüfung.' },
    ],
    mistakes: [
      { wrong: '明天快要考试了。', right: '明天就要考试了。', why: 'Mit Zeitangabe → 就要.' },
    ],
    compare: '了 am Ende ist hier Pflicht.',
    exercises: [
      { type: 'fill', zh: '火车快要开＿＿。', options: ['了', '的', '过'], answer: 0, de: 'Der Zug fährt gleich ab.' },
    ],
  },
  {
    id: 'g2-zhe', level: 2, title: 'Andauernder Zustand mit 着', pattern: 'Verb + 着',
    explain: [
      '<strong>着</strong> beschreibt einen <strong>andauernden Zustand</strong> nach einer Handlung: 门开着 (die Tür steht offen).',
      'Verb₁ + 着 + Verb₂: Art und Weise einer Handlung: 他笑着说。(Er sagte lächelnd.)',
    ],
    structure: '他穿着一件白衣服。· 我们走着去吧。',
    examples: [
      { zh: '门开着呢。', py: 'Mén kāizhe ne.', de: 'Die Tür ist offen.' },
      { zh: '她笑着说：“谢谢！”', py: 'Tā xiàozhe shuō: “Xièxie!”', de: 'Sie sagte lächelnd: „Danke!“' },
      { zh: '他在床上躺着。', py: 'Tā zài chuáng shang tǎngzhe.', de: 'Er liegt auf dem Bett.' },
    ],
    mistakes: [
      { wrong: '我正在穿着衣服。(Zustand gemeint)', right: '我穿着一件新衣服。', why: '着 = Zustand, 正在 = Vorgang.' },
    ],
    compare: '在穿 = sich gerade anziehen (Vorgang); 穿着 = anhaben (Zustand).',
    exercises: [
      { type: 'fill', zh: '门开＿＿呢。', options: ['着', '过', '得'], answer: 0, de: 'Die Tür ist offen.' },
    ],
  },
  {
    id: 'g2-dir', level: 2, title: 'Einfache Richtungskomplemente 来 / 去', pattern: 'Verb + 来 / 去',
    explain: [
      '<strong>来</strong> = zum Sprecher hin, <strong>去</strong> = vom Sprecher weg: 进来 (herein), 进去 (hinein).',
      'Ein Ortsobjekt steht <strong>vor</strong> 来/去: 回家来、进教室去。',
    ],
    structure: '请进来！· 他回宿舍去了。',
    examples: [
      { zh: '你快下来！', py: 'Nǐ kuài xiàlai!', de: 'Komm schnell herunter!' },
      { zh: '他出去了。', py: 'Tā chūqu le.', de: 'Er ist hinausgegangen.' },
      { zh: '妈妈回家来了。', py: 'Māma huí jiā lái le.', de: 'Mama ist nach Hause gekommen.' },
    ],
    mistakes: [
      { wrong: '他回来家了。', right: '他回家来了。', why: 'Ortsangabe vor 来/去.' },
    ],
    compare: 'Standpunkt entscheidet: Wer drinnen ist, sagt 进来; wer draußen ist, 进去.',
    exercises: [
      { type: 'fill', zh: '（Du bist im Zimmer）请进＿＿！', options: ['来', '去', '到'], answer: 0, de: 'Komm bitte herein!' },
    ],
  },
  {
    id: 'g2-jiucai', level: 2, title: '就 und 才 (früh/leicht – spät/schwer)', pattern: 'Zeit + 就 + Verb + 了 · Zeit + 才 + Verb',
    explain: [
      '<strong>就</strong>: früher, schneller oder leichter als erwartet – meist mit 了.',
      '<strong>才</strong>: später oder schwieriger als erwartet – <strong>ohne</strong> 了.',
    ],
    structure: '他七点就来了。· 他十点才来。',
    examples: [
      { zh: '我六点就起床了。', py: 'Wǒ liù diǎn jiù qǐchuáng le.', de: 'Ich bin schon um sechs aufgestanden.' },
      { zh: '他十一点才睡觉。', py: 'Tā shíyī diǎn cái shuìjiào.', de: 'Er ging erst um elf schlafen.' },
    ],
    mistakes: [
      { wrong: '他十点才来了。', right: '他十点才来。', why: 'Nach 才 kein 了.' },
    ],
    compare: '就 auch: „gleich“ (我就来), „genau“ (就是他).',
    exercises: [
      { type: 'fill', zh: '电影八点开始，他九点＿＿来。', options: ['才', '就', '都'], answer: 0, de: 'Der Film begann um acht, er kam erst um neun.' },
    ],
  },
];
