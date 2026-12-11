// Grammatik HSK 3.0 – Stufe 3
export const G3 = [
  {
    id: 'g3-ba', level: 3, title: 'Der 把-Satz', pattern: 'Subjekt + 把 + Objekt + Verb + Ergänzung',
    explain: [
      'Mit <strong>把</strong> wird ein <strong>bestimmtes</strong> Objekt vor das Verb gezogen; der Satz betont, <strong>was mit dem Objekt geschieht</strong>.',
      'Das Verb braucht eine Ergänzung: 了, ein Komplement (完、好、到……) oder eine Ortsangabe. Ein nacktes Verb reicht nicht.',
      'Verneinung und Modalverben stehen <strong>vor 把</strong>: 我没把书带来。',
    ],
    structure: '我把作业写完了。· 请把门关上。',
    examples: [
      { zh: '请把门关上。', py: 'Qǐng bǎ mén guānshang.', de: 'Mach bitte die Tür zu.' },
      { zh: '我把钱包忘在家里了。', py: 'Wǒ bǎ qiánbāo wàng zài jiāli le.', de: 'Ich habe meinen Geldbeutel zu Hause vergessen.' },
      { zh: '他把那本书看完了。', py: 'Tā bǎ nà běn shū kànwán le.', de: 'Er hat das Buch zu Ende gelesen.' },
    ],
    mistakes: [
      { wrong: '我把书看。', right: '我把书看完了。', why: 'Nach 把 braucht das Verb eine Ergänzung.' },
      { wrong: '我把书没带来。', right: '我没把书带来。', why: 'Verneinung vor 把.' },
    ],
    compare: '我看完了那本书。(neutral) – 我把那本书看完了。(Betonung auf dem Ergebnis für das Buch).',
    exercises: [
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['我没把作业写完。', '我把作业没写完。', '我把作业写。'], answer: 0 },
      { type: 'order', zh: '请把门关上。', de: 'Mach bitte die Tür zu.' },
    ],
  },
  {
    id: 'g3-bei', level: 3, title: 'Passiv mit 被', pattern: 'Objekt + 被 + (Täter) + Verb + Ergänzung',
    explain: [
      '<strong>被</strong> bildet das Passiv. Es wird vor allem für <strong>unerwünschte</strong> Ereignisse gebraucht.',
      'Wie beim 把-Satz braucht das Verb eine Ergänzung (了、Komplement). Der Täter kann wegfallen.',
    ],
    structure: '我的自行车被人骑走了。',
    examples: [
      { zh: '我的手机被弟弟拿走了。', py: 'Wǒ de shǒujī bèi dìdi názǒu le.', de: 'Mein Handy wurde von meinem Bruder mitgenommen.' },
      { zh: '蛋糕被吃完了。', py: 'Dàngāo bèi chīwán le.', de: 'Der Kuchen wurde aufgegessen.' },
    ],
    mistakes: [
      { wrong: '书被他看。', right: '书被他看完了。', why: 'Verb braucht eine Ergänzung.' },
    ],
    compare: '把: Täter + 把 + Objekt + Verb. 被: Objekt + 被 + Täter + Verb.',
    exercises: [
      { type: 'fill', zh: '我的蛋糕＿＿妹妹吃了。', options: ['被', '把', '给了'], answer: 0, de: 'Mein Kuchen wurde von meiner Schwester gegessen.' },
    ],
  },
  {
    id: 'g3-yue', level: 3, title: '越来越…… / 越……越……', pattern: '越来越 + Adjektiv · 越 A 越 B',
    explain: [
      '<strong>越来越 + Adjektiv/Verb</strong>: immer …er.',
      '<strong>越 A 越 B</strong>: je mehr A, desto mehr B.',
      'Kein 很 vor dem Adjektiv.',
    ],
    structure: '天气越来越冷了。· 汉字越写越好看。',
    examples: [
      { zh: '你的汉语越来越好了。', py: 'Nǐ de Hànyǔ yuè lái yuè hǎo le.', de: 'Dein Chinesisch wird immer besser.' },
      { zh: '雨越下越大。', py: 'Yǔ yuè xià yuè dà.', de: 'Der Regen wird immer stärker.' },
    ],
    mistakes: [
      { wrong: '越来越很冷。', right: '越来越冷。', why: 'Kein 很 nach 越来越.' },
    ],
    compare: '越来越 drückt Entwicklung über die Zeit aus; 越……越…… einen Zusammenhang.',
    exercises: [
      { type: 'fill', zh: '天气越来越＿＿了。', options: ['热', '很热', '非常热'], answer: 0, de: 'Das Wetter wird immer heißer.' },
    ],
  },
  {
    id: 'g3-ruguo', level: 3, title: 'Bedingung: 如果……就……', pattern: '如果 A，(主语) 就 B',
    explain: [
      '<strong>如果</strong> (wenn, falls) leitet die Bedingung ein, <strong>就</strong> steht im zweiten Teil <strong>nach dem Subjekt</strong>.',
      'Umgangssprachlich wird oft ……的话 angehängt: 如果明天下雨的话……',
    ],
    structure: '如果你有时间，我们就去看电影。',
    examples: [
      { zh: '如果明天不下雨，我们就去爬山。', py: 'Rúguǒ míngtiān bú xià yǔ, wǒmen jiù qù pá shān.', de: 'Wenn es morgen nicht regnet, gehen wir wandern.' },
      { zh: '如果你累了，就休息一下。', py: 'Rúguǒ nǐ lèi le, jiù xiūxi yíxià.', de: 'Wenn du müde bist, ruh dich kurz aus.' },
    ],
    mistakes: [
      { wrong: '如果你去，就我也去。', right: '如果你去，我就去。', why: '就 steht nach dem Subjekt.' },
    ],
    compare: '只要……就…… = „sofern nur …“ (Mindestbedingung).',
    exercises: [
      { type: 'fill', zh: '如果你不懂，＿＿问老师。', options: ['就', '才', '都'], answer: 0, de: 'Wenn du es nicht verstehst, frag den Lehrer.' },
    ],
  },
  {
    id: 'g3-potential', level: 3, title: 'Potentialkomplement: 听得懂 / 听不懂', pattern: 'Verb + 得/不 + Ergebnis',
    explain: [
      'Zwischen Verb und Ergebnis eingeschobenes <strong>得</strong> = „kann (erreichen)“, <strong>不</strong> = „kann nicht“.',
      'Sehr häufig in der Verneinung: 看不见、听不懂、做不完、买不到.',
    ],
    structure: '我听得懂。· 字太小了，我看不清楚。',
    examples: [
      { zh: '他说得太快，我听不懂。', py: 'Tā shuō de tài kuài, wǒ tīng bu dǒng.', de: 'Er spricht zu schnell, ich verstehe ihn nicht.' },
      { zh: '今天的作业你做得完吗？', py: 'Jīntiān de zuòyè nǐ zuò de wán ma?', de: 'Schaffst du die Hausaufgaben heute?' },
    ],
    mistakes: [
      { wrong: '我不能听懂。', right: '我听不懂。', why: 'Für Fähigkeit zum Ergebnis → Potentialkomplement.' },
    ],
    compare: '没听懂 = (in dem Moment) nicht verstanden; 听不懂 = kann nicht verstehen.',
    exercises: [
      { type: 'fill', zh: '字太小，我看＿＿清楚。', options: ['不', '没', '得不'], answer: 0, de: 'Die Schrift ist zu klein, ich kann sie nicht deutlich sehen.' },
    ],
  },
  {
    id: 'g3-yijiu', level: 3, title: '一……就……: sobald', pattern: 'A + 一 + Verb₁，(B) + 就 + Verb₂',
    explain: [
      '<strong>一……就……</strong>: Sobald das Erste geschieht, folgt sofort das Zweite – oder: jedes Mal, wenn …',
    ],
    structure: '我一到家就给你打电话。',
    examples: [
      { zh: '他一下课就回家了。', py: 'Tā yí xiàkè jiù huí jiā le.', de: 'Sobald der Unterricht aus war, ging er nach Hause.' },
      { zh: '我一喝咖啡就睡不着。', py: 'Wǒ yì hē kāfēi jiù shuì bu zháo.', de: 'Immer wenn ich Kaffee trinke, kann ich nicht schlafen.' },
    ],
    mistakes: [
      { wrong: '一我到家就打电话。', right: '我一到家就打电话。', why: '一 steht nach dem Subjekt, direkt vor dem Verb.' },
    ],
    compare: '先……然后/再…… = zuerst … dann (ohne „sofort“).',
    exercises: [
      { type: 'order', zh: '他一下课就回家了。', de: 'Sobald der Unterricht aus war, ging er nach Hause.' },
    ],
  },
  {
    id: 'g3-chule', level: 3, title: '除了……以外，还/也/都……', pattern: '除了 A 以外，还/也 B · 除了 A 以外，都 B',
    explain: [
      'Mit <strong>还 / 也</strong>: „außer A auch noch B“ (A eingeschlossen).',
      'Mit <strong>都</strong>: „alle außer A“ (A ausgeschlossen).',
    ],
    structure: '除了汉语以外，我还学英语。· 除了他以外，我们都去了。',
    examples: [
      { zh: '除了唱歌以外，她还喜欢跳舞。', py: 'Chúle chànggē yǐwài, tā hái xǐhuan tiàowǔ.', de: 'Außer Singen tanzt sie auch gern.' },
      { zh: '除了小王以外，大家都来了。', py: 'Chúle Xiǎo Wáng yǐwài, dàjiā dōu lái le.', de: 'Außer Xiao Wang sind alle gekommen.' },
    ],
    mistakes: [
      { wrong: '除了他以外，我们还去了。(= alle außer ihm)', right: '除了他以外，我们都去了。', why: 'Ausschluss → 都.' },
    ],
    compare: '还/也 = zusätzlich, 都 = ausschließend.',
    exercises: [
      { type: 'fill', zh: '除了小李以外，我们＿＿是北京人。', options: ['都', '还', '也还'], answer: 0, de: 'Außer Xiao Li sind wir alle aus Peking.' },
    ],
  },
  {
    id: 'g3-dir2', level: 3, title: 'Zusammengesetzte Richtungskomplemente', pattern: 'Verb + 上/下/进/出/回/过/起 + 来/去',
    explain: [
      'Das Verb erhält eine Richtung (上、下、进、出、回、过、起) plus 来/去: 走进来、跑出去、站起来.',
      'Ein Ortsobjekt steht <strong>vor 来/去</strong>: 走进教室来。',
      'Übertragene Bedeutungen: 想起来 (sich erinnern), 看起来 (aussehen), 说下去 (weiterreden).',
    ],
    structure: '他从楼上走下来了。· 我想起来了！',
    examples: [
      { zh: '老师走进教室来了。', py: 'Lǎoshī zǒujìn jiàoshì lái le.', de: 'Der Lehrer kam ins Klassenzimmer herein.' },
      { zh: '请站起来。', py: 'Qǐng zhàn qilai.', de: 'Steht bitte auf.' },
      { zh: '他看起来很累。', py: 'Tā kàn qilai hěn lèi.', de: 'Er sieht sehr müde aus.' },
    ],
    mistakes: [
      { wrong: '他走进来教室。', right: '他走进教室来。', why: 'Ortsobjekt vor 来/去.' },
    ],
    compare: '看起来 (aussehen) ≠ 看上去 (wirkt auf den ersten Blick) – oft austauschbar.',
    exercises: [
      { type: 'fill', zh: '他看＿＿很高兴。', options: ['起来', '出去', '下来'], answer: 0, de: 'Er sieht froh aus.' },
    ],
  },
  {
    id: 'g3-budan', level: 3, title: '不但……而且……', pattern: '不但 A，而且 B',
    explain: [
      '<strong>不但……而且……</strong>: „nicht nur …, sondern auch …“. Im zweiten Teil steht oft zusätzlich 也/还.',
      'Gleiches Subjekt: 不但 steht nach dem Subjekt. Verschiedene Subjekte: 不但 vor dem ersten Subjekt.',
    ],
    structure: '她不但会说汉语，而且会写汉字。',
    examples: [
      { zh: '这个饭店不但便宜，而且好吃。', py: 'Zhège fàndiàn búdàn piányi, érqiě hǎochī.', de: 'Dieses Restaurant ist nicht nur günstig, sondern auch lecker.' },
      { zh: '不但我喜欢，而且我妈妈也喜欢。', py: 'Búdàn wǒ xǐhuan, érqiě wǒ māma yě xǐhuan.', de: 'Nicht nur ich mag es, sondern auch meine Mutter.' },
    ],
    mistakes: [
      { wrong: '她不但聪明，但是很努力。', right: '她不但聪明，而且很努力。', why: '不但 wird mit 而且 kombiniert.' },
    ],
    compare: '又 A 又 B = sowohl A als auch B (gleichrangig).',
    exercises: [
      { type: 'fill', zh: '他不但会唱歌，＿＿会跳舞。', options: ['而且', '但是', '所以'], answer: 0, de: 'Er kann nicht nur singen, sondern auch tanzen.' },
    ],
  },
  {
    id: 'g3-cunxian', level: 3, title: 'Existenzsätze: Ort + Verb + 着/了 + Sache', pattern: 'Ort + Verb + 着/了 + (Zahl) + Nomen',
    explain: [
      'Diese Sätze beschreiben, <strong>was sich wo befindet, erscheint oder verschwindet</strong>. Der Ort steht am Satzanfang, die (unbestimmte) Sache am Ende.',
      '着 für Zustand (桌子上放着一本书), 了 für Erscheinen/Verschwinden (前面走过来一个人).',
    ],
    structure: '墙上挂着一张地图。· 我们班来了一个新同学。',
    examples: [
      { zh: '桌子上放着一本书。', py: 'Zhuōzi shang fàngzhe yì běn shū.', de: 'Auf dem Tisch liegt ein Buch.' },
      { zh: '我们班来了一个新同学。', py: 'Wǒmen bān lái le yí gè xīn tóngxué.', de: 'In unsere Klasse ist ein neuer Mitschüler gekommen.' },
    ],
    mistakes: [
      { wrong: '一本书放着桌子上。', right: '桌子上放着一本书。', why: 'Ort vorn, unbestimmte Sache hinten.' },
    ],
    compare: 'Bestimmte Sache → 在-Satz: 那本书在桌子上。',
    exercises: [
      { type: 'order', zh: '桌子上放着一本书。', de: 'Auf dem Tisch liegt ein Buch.' },
    ],
  },
];
