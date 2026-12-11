// Grammatik HSK 3.0 – Stufe 1 (Zuordnung orientiert am Grammatikverzeichnis GF0025-2021)
export const G1 = [
  {
    id: 'g1-shi', level: 1, title: 'Der 是-Satz: „A ist B“', pattern: 'A + 是 + B',
    explain: [
      '<strong>是</strong> verbindet zwei Nomen: Wer oder was jemand ist. Verneint wird mit <strong>不是</strong> (gesprochen <em>bú shì</em>).',
      '是 steht <strong>nicht</strong> vor Adjektiven – dafür siehe „Adjektiv als Prädikat“.',
    ],
    structure: 'Subjekt + 是 / 不是 + Nomen',
    examples: [
      { zh: '我是学生。', py: 'Wǒ shì xuésheng.', de: 'Ich bin Student.' },
      { zh: '他不是老师。', py: 'Tā bú shì lǎoshī.', de: 'Er ist kein Lehrer.' },
      { zh: '这是我的书。', py: 'Zhè shì wǒ de shū.', de: 'Das ist mein Buch.' },
      { zh: '她是中国人。', py: 'Tā shì Zhōngguórén.', de: 'Sie ist Chinesin.' },
    ],
    mistakes: [
      { wrong: '我是很高兴。', right: '我很高兴。', why: 'Vor Adjektiven steht kein 是.' },
      { wrong: '我没是学生。', right: '我不是学生。', why: '是 wird immer mit 不 verneint, nie mit 没.' },
    ],
    compare: '是 = „sein“ (Identität). 在 = „sich befinden“ (Ort). 有 = „haben / es gibt“.',
    exercises: [
      { type: 'fill', zh: '他＿＿医生。', options: ['是', '很', '在'], answer: 0, de: 'Er ist Arzt.' },
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['我不是老师。', '我没是老师。', '我是不老师。'], answer: 0, explain: '是 wird mit 不 verneint; 不 steht vor 是.' },
      { type: 'order', zh: '这是我的书。', de: 'Das ist mein Buch.' },
    ],
  },
  {
    id: 'g1-adj', level: 1, title: 'Adjektiv als Prädikat (mit 很)', pattern: 'Subjekt + 很 + Adjektiv',
    explain: [
      'Adjektive funktionieren im Chinesischen wie Verben: Sie brauchen <strong>kein 是</strong>.',
      'In einfachen Aussagesätzen steht meist <strong>很</strong> davor. Es bedeutet hier oft nur schwach „sehr“ – ohne 很 klingt der Satz wie ein Vergleich.',
      '<strong>太……了</strong> drückt „zu …“ oder Begeisterung aus: 太好了！',
    ],
    structure: 'Subjekt + 很 / 非常 / 太……了 + Adjektiv',
    examples: [
      { zh: '今天很冷。', py: 'Jīntiān hěn lěng.', de: 'Heute ist es kalt.' },
      { zh: '汉字不难。', py: 'Hànzì bù nán.', de: 'Chinesische Schriftzeichen sind nicht schwer.' },
      { zh: '这个菜太贵了！', py: 'Zhège cài tài guì le!', de: 'Dieses Gericht ist zu teuer!' },
      { zh: '我非常高兴。', py: 'Wǒ fēicháng gāoxìng.', de: 'Ich freue mich sehr.' },
    ],
    mistakes: [
      { wrong: '天气是很好。', right: '天气很好。', why: 'Kein 是 vor Adjektiven.' },
      { wrong: '太好！', right: '太好了！', why: '太 + Adjektiv wird meist mit 了 abgeschlossen.' },
    ],
    compare: 'Verneinung: 不 + Adjektiv (不冷). 很 entfällt in der Verneinung meist.',
    exercises: [
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['我很忙。', '我是忙。', '我是很忙。'], answer: 0, explain: 'Adjektive brauchen kein 是.' },
      { type: 'fill', zh: '这个太贵＿＿！', options: ['了', '的', '吗'], answer: 0, de: 'Das ist zu teuer!' },
      { type: 'order', zh: '今天很冷。', de: 'Heute ist es kalt.' },
    ],
  },
  {
    id: 'g1-ma', level: 1, title: 'Ja/Nein-Fragen mit 吗 und A-不-A', pattern: 'Aussage + 吗？ / Verb + 不 + Verb',
    explain: [
      'Ein Aussagesatz wird zur Frage, indem man <strong>吗</strong> anhängt. Die Wortstellung ändert sich nicht.',
      'Alternativ: Verb oder Adjektiv positiv + negativ wiederholen (<strong>是不是、去不去、好不好</strong>). Dann <strong>kein</strong> 吗.',
    ],
    structure: '你是学生吗？ = 你是不是学生？',
    examples: [
      { zh: '你是老师吗？', py: 'Nǐ shì lǎoshī ma?', de: 'Sind Sie Lehrer?' },
      { zh: '你喝不喝茶？', py: 'Nǐ hē bu hē chá?', de: 'Trinkst du Tee (oder nicht)?' },
      { zh: '你明天来吗？', py: 'Nǐ míngtiān lái ma?', de: 'Kommst du morgen?' },
      { zh: '这个好不好？', py: 'Zhège hǎo bu hǎo?', de: 'Ist das gut?' },
    ],
    mistakes: [
      { wrong: '你去不去吗？', right: '你去不去？', why: 'A-不-A-Frage und 吗 schließen sich aus.' },
      { wrong: '你吗是学生？', right: '你是学生吗？', why: '吗 steht immer am Satzende.' },
    ],
    compare: '吗 ist neutral. A-不-A klingt direkter und erwartet eine klare Entscheidung.',
    exercises: [
      { type: 'mc', q: 'Welche Frage ist richtig?', options: ['你忙不忙？', '你忙不忙吗？', '你吗忙？'], answer: 0, explain: 'Nach A-不-A kein 吗.' },
      { type: 'fill', zh: '你是中国人＿＿？', options: ['吗', '呢', '的'], answer: 0, de: 'Bist du Chinese?' },
      { type: 'order', zh: '你明天来吗？', de: 'Kommst du morgen?' },
    ],
  },
  {
    id: 'g1-qw', level: 1, title: 'Fragewörter: 什么、谁、哪儿、几、多少、怎么', pattern: 'Fragewort an der Stelle der Antwort',
    explain: [
      'Fragewörter stehen <strong>dort, wo im Antwortsatz die Information steht</strong>. Es gibt keine Umstellung wie im Deutschen.',
      '<strong>几</strong> fragt nach kleinen Zahlen (meist unter 10) und braucht ein Zählwort; <strong>多少</strong> nach beliebigen Mengen.',
      'Mit Fragewort steht <strong>kein 吗</strong>.',
    ],
    structure: '你去哪儿？ → 我去北京。',
    examples: [
      { zh: '你叫什么名字？', py: 'Nǐ jiào shénme míngzi?', de: 'Wie heißt du?' },
      { zh: '他是谁？', py: 'Tā shì shéi?', de: 'Wer ist er?' },
      { zh: '你家有几口人？', py: 'Nǐ jiā yǒu jǐ kǒu rén?', de: 'Wie viele Personen hat deine Familie?' },
      { zh: '这个多少钱？', py: 'Zhège duōshao qián?', de: 'Wie viel kostet das?' },
      { zh: '你怎么去学校？', py: 'Nǐ zěnme qù xuéxiào?', de: 'Wie kommst du zur Schule?' },
    ],
    mistakes: [
      { wrong: '你去哪儿吗？', right: '你去哪儿？', why: 'Fragewort + 吗 ergibt eine andere Bedeutung („Gehst du irgendwohin?“).' },
      { wrong: '哪儿你去？', right: '你去哪儿？', why: 'Das Fragewort bleibt an der Position der Antwort.' },
    ],
    compare: '几 + Zählwort (几个人) vs. 多少 (+ Zählwort optional): 多少人.',
    exercises: [
      { type: 'fill', zh: '你家有＿＿口人？', options: ['几', '什么', '谁'], answer: 0, de: 'Wie viele Personen hat deine Familie?' },
      { type: 'mc', q: 'Wie fragt man „Wo wohnst du?“', options: ['你住在哪儿？', '哪儿你住？', '你住在哪儿吗？'], answer: 0 },
      { type: 'order', zh: '你叫什么名字？', de: 'Wie heißt du?' },
    ],
  },
  {
    id: 'g1-de', level: 1, title: 'Die Partikel 的 (Zugehörigkeit, Beschreibung)', pattern: 'Bestimmendes + 的 + Nomen',
    explain: [
      '<strong>的</strong> verbindet ein Attribut mit dem Nomen: 我的书 (mein Buch), 好看的衣服 (schöne Kleidung).',
      'Bei engen Beziehungen (Familie, Institutionen) fällt 的 meist weg: <strong>我妈妈、我们学校</strong>.',
      'Ist das Nomen klar, kann es entfallen: 这本书是我的。',
    ],
    structure: '我的 / 老师的 / 新的 + Nomen',
    examples: [
      { zh: '这是老师的书。', py: 'Zhè shì lǎoshī de shū.', de: 'Das ist das Buch des Lehrers.' },
      { zh: '我妈妈是医生。', py: 'Wǒ māma shì yīshēng.', de: 'Meine Mutter ist Ärztin.' },
      { zh: '这个手机是我的。', py: 'Zhège shǒujī shì wǒ de.', de: 'Dieses Handy gehört mir.' },
    ],
    mistakes: [
      { wrong: '我书', right: '我的书', why: 'Bei Gegenständen ist 的 nötig.' },
    ],
    compare: '的 (vor Nomen) – 地 (vor Verben: 认真地学习) – 得 (nach Verben: 说得好). Alle drei werden de gesprochen.',
    exercises: [
      { type: 'fill', zh: '这是我＿＿手机。', options: ['的', '得', '地'], answer: 0, de: 'Das ist mein Handy.' },
      { type: 'order', zh: '这是老师的书。', de: 'Das ist das Buch des Lehrers.' },
    ],
  },
  {
    id: 'g1-mw', level: 1, title: 'Zahl + Zählwort + Nomen', pattern: '一 / 两 / 这 / 那 / 几 + Zählwort + Nomen',
    explain: [
      'Zwischen Zahl (oder 这/那/几) und Nomen steht immer ein <strong>Zählwort</strong>. Das häufigste ist <strong>个</strong>.',
      'Vor Zählwörtern heißt „zwei“ <strong>两</strong>, nicht 二: 两个人.',
      'Weitere Zählwörter: 本 (Bücher), 杯 (Getränke), 口 (Familienmitglieder), 块 (Geld), 张 (flache Dinge, HSK 2).',
    ],
    structure: '三本书 · 两杯茶 · 这个人',
    examples: [
      { zh: '我有两个哥哥。', py: 'Wǒ yǒu liǎng gè gēge.', de: 'Ich habe zwei ältere Brüder.' },
      { zh: '我要一杯茶。', py: 'Wǒ yào yì bēi chá.', de: 'Ich möchte eine Tasse Tee.' },
      { zh: '那本书很好看。', py: 'Nà běn shū hěn hǎokàn.', de: 'Jenes Buch ist sehr gut.' },
    ],
    mistakes: [
      { wrong: '二个人', right: '两个人', why: 'Vor Zählwörtern steht 两.' },
      { wrong: '三书', right: '三本书', why: 'Zahl und Nomen brauchen ein Zählwort.' },
    ],
    compare: '二 beim Zählen und in Zahlen (十二, 第二); 两 vor Zählwörtern.',
    exercises: [
      { type: 'fill', zh: '我有＿＿个妹妹。', options: ['两', '二', '双'], answer: 0, de: 'Ich habe zwei jüngere Schwestern.' },
      { type: 'fill', zh: '我买了三＿＿书。', options: ['本', '杯', '口'], answer: 0, de: 'Ich habe drei Bücher gekauft.' },
      { type: 'order', zh: '我要一杯茶。', de: 'Ich möchte eine Tasse Tee.' },
    ],
  },
  {
    id: 'g1-you', level: 1, title: '有 und 没有: haben / es gibt', pattern: 'A + 有 + B · Ort + 有 + Sache',
    explain: [
      '<strong>有</strong> bedeutet „haben“ und – mit einer Ortsangabe am Anfang – „es gibt“.',
      'Verneint wird <strong>nur mit 没</strong>: 没有. Niemals *不有.',
    ],
    structure: '我有一个弟弟。 · 桌子上有一本书。',
    examples: [
      { zh: '我没有车。', py: 'Wǒ méiyǒu chē.', de: 'Ich habe kein Auto.' },
      { zh: '学校旁边有一个商店。', py: 'Xuéxiào pángbiān yǒu yí gè shāngdiàn.', de: 'Neben der Schule gibt es einen Laden.' },
      { zh: '你有时间吗？', py: 'Nǐ yǒu shíjiān ma?', de: 'Hast du Zeit?' },
    ],
    mistakes: [
      { wrong: '我不有钱。', right: '我没有钱。', why: '有 wird nur mit 没 verneint.' },
    ],
    compare: '有: Existenz („es gibt ein Buch auf dem Tisch“). 在: Ort einer bekannten Sache („das Buch ist auf dem Tisch“).',
    exercises: [
      { type: 'fill', zh: '我＿＿有时间。', options: ['没', '不', '别'], answer: 0, de: 'Ich habe keine Zeit.' },
      { type: 'order', zh: '学校旁边有一个商店。', de: 'Neben der Schule gibt es einen Laden.' },
    ],
  },
  {
    id: 'g1-zai', level: 1, title: '在: sich befinden / Ort einer Handlung', pattern: 'A + 在 + Ort · A + 在 + Ort + Verb',
    explain: [
      'Als Verb: <strong>在</strong> = sich (an einem Ort) befinden: 我在家。',
      'Als Präposition steht 在 + Ort <strong>vor dem Verb</strong>: 我在家吃饭。 (Im Deutschen steht der Ort oft am Ende.)',
    ],
    structure: 'Subjekt + 在 + Ort + Verb + Objekt',
    examples: [
      { zh: '我在学校。', py: 'Wǒ zài xuéxiào.', de: 'Ich bin in der Schule.' },
      { zh: '他在图书馆看书。', py: 'Tā zài túshūguǎn kàn shū.', de: 'Er liest in der Bibliothek.' },
      { zh: '你的手机在桌子上。', py: 'Nǐ de shǒujī zài zhuōzi shang.', de: 'Dein Handy liegt auf dem Tisch.' },
    ],
    mistakes: [
      { wrong: '我吃饭在家。', right: '我在家吃饭。', why: 'Die Ortsangabe mit 在 steht vor dem Verb.' },
    ],
    compare: 'Ausnahme: bei 住、坐、放 kann 在 nach dem Verb stehen: 我住在北京。',
    exercises: [
      { type: 'mc', q: 'Welcher Satz ist richtig?', options: ['我在家学习。', '我学习在家。', '我家在学习。'], answer: 0 },
      { type: 'order', zh: '他在图书馆看书。', de: 'Er liest in der Bibliothek.' },
    ],
  },
  {
    id: 'g1-time', level: 1, title: 'Zeitangaben stehen vor dem Verb', pattern: 'Subjekt + Zeit + Ort + Verb',
    explain: [
      'Zeitangaben (今天、明天、八点、星期一) stehen <strong>vor dem Verb</strong> – entweder ganz vorn oder direkt nach dem Subjekt.',
      'Reihenfolge der Angaben: <strong>Zeit → Ort → Verb</strong>. Große Einheiten vor kleinen: 2025年5月1号上午八点.',
    ],
    structure: '我明天上午在家学习。',
    examples: [
      { zh: '我明天去北京。', py: 'Wǒ míngtiān qù Běijīng.', de: 'Ich fahre morgen nach Peking.' },
      { zh: '他每天七点起床。', py: 'Tā měitiān qī diǎn qǐchuáng.', de: 'Er steht jeden Tag um sieben auf.' },
      { zh: '星期六我们在家休息。', py: 'Xīngqīliù wǒmen zài jiā xiūxi.', de: 'Am Samstag ruhen wir uns zu Hause aus.' },
    ],
    mistakes: [
      { wrong: '我去北京明天。', right: '我明天去北京。', why: 'Zeit steht vor dem Verb, nicht am Ende.' },
      { wrong: '我在家明天学习。', right: '我明天在家学习。', why: 'Zeit vor Ort.' },
    ],
    compare: 'Dauer (wie lange) steht dagegen nach dem Verb: 我学了两个小时。',
    exercises: [
      { type: 'order', zh: '我明天去北京。', de: 'Ich fahre morgen nach Peking.', alt: ['明天我去北京。'] },
      { type: 'mc', q: 'Welche Reihenfolge stimmt?', options: ['我今天在家吃饭。', '我在家今天吃饭。', '我吃饭今天在家。'], answer: 0 },
    ],
  },
  {
    id: 'g1-bu-mei', level: 1, title: 'Verneinung: 不 oder 没', pattern: '不 + Verb/Adj · 没(有) + Verb',
    explain: [
      '<strong>不</strong> verneint Gewohnheiten, Absichten, Gegenwart/Zukunft und Adjektive: 我不喝咖啡。',
      '<strong>没(有)</strong> verneint, dass etwas <strong>geschehen ist</strong>, und verneint 有: 我昨天没去。',
      'Nach 没 steht <strong>kein 了</strong>.',
    ],
    structure: '我不去。(ich gehe nicht / will nicht) · 我没去。(ich bin nicht gegangen)',
    examples: [
      { zh: '我不喜欢下雨。', py: 'Wǒ bù xǐhuan xià yǔ.', de: 'Ich mag keinen Regen.' },
      { zh: '他昨天没来。', py: 'Tā zuótiān méi lái.', de: 'Er ist gestern nicht gekommen.' },
      { zh: '我还没吃饭。', py: 'Wǒ hái méi chīfàn.', de: 'Ich habe noch nicht gegessen.' },
    ],
    mistakes: [
      { wrong: '我昨天不去。', right: '我昨天没去。', why: 'Vergangene Handlung → 没.' },
      { wrong: '我没去了。', right: '我没去。', why: 'Kein 了 nach 没.' },
    ],
    compare: '是、会、能、想 und Adjektive werden immer mit 不 verneint.',
    exercises: [
      { type: 'fill', zh: '他昨天＿＿来学校。', options: ['没', '不', '别'], answer: 0, de: 'Er kam gestern nicht zur Schule.' },
      { type: 'fill', zh: '我＿＿喜欢喝茶。', options: ['不', '没', '没有'], answer: 0, de: 'Ich trinke nicht gern Tee.' },
    ],
  },
  {
    id: 'g1-ye-dou', level: 1, title: 'Adverbien 也 und 都', pattern: 'Subjekt + 也/都 + Verb',
    explain: [
      '<strong>也</strong> (auch) und <strong>都</strong> (alle) stehen <strong>nach dem Subjekt, vor dem Verb</strong> – nie am Satzanfang.',
      'Zusammen: <strong>也都</strong> (auch alle).',
    ],
    structure: '我也是学生。 · 我们都去。 · 他们也都喜欢。',
    examples: [
      { zh: '我也喜欢唱歌。', py: 'Wǒ yě xǐhuan chànggē.', de: 'Ich singe auch gern.' },
      { zh: '我们都是同学。', py: 'Wǒmen dōu shì tóngxué.', de: 'Wir sind alle Mitschüler.' },
      { zh: '他们也都来了。', py: 'Tāmen yě dōu lái le.', de: 'Sie sind auch alle gekommen.' },
    ],
    mistakes: [
      { wrong: '也我是学生。', right: '我也是学生。', why: '也 steht nach dem Subjekt.' },
      { wrong: '都我们去。', right: '我们都去。', why: '都 steht nach dem Subjekt.' },
    ],
    compare: '都不 = alle nicht; 不都 = nicht alle.',
    exercises: [
      { type: 'order', zh: '我们都是同学。', de: 'Wir sind alle Mitschüler.' },
      { type: 'mc', q: '„Nicht alle“ heißt …', options: ['不都', '都不', '也不'], answer: 0 },
    ],
  },
  {
    id: 'g1-modal', level: 1, title: 'Modalverben 想、要、会、能', pattern: 'Subjekt + Modalverb + Verb',
    explain: [
      '<strong>想</strong>: gern wollen, vorhaben (weich). <strong>要</strong>: wollen (bestimmt), müssen, werden.',
      '<strong>会</strong>: eine gelernte Fähigkeit (会说汉语) oder Wahrscheinlichkeit (明天会下雨). <strong>能</strong>: können aufgrund von Umständen/Erlaubnis.',
      'Verneinung: 不想、不会、不能. „Nicht müssen“ heißt <strong>不用</strong>, nicht 不要 (不要 = „tu das nicht“).',
    ],
    structure: '我想去中国。 · 他会开车。',
    examples: [
      { zh: '我想喝水。', py: 'Wǒ xiǎng hē shuǐ.', de: 'Ich möchte Wasser trinken.' },
      { zh: '你会写汉字吗？', py: 'Nǐ huì xiě Hànzì ma?', de: 'Kannst du chinesische Zeichen schreiben?' },
      { zh: '明天我不能来。', py: 'Míngtiān wǒ bù néng lái.', de: 'Morgen kann ich nicht kommen.' },
      { zh: '你不用去。', py: 'Nǐ búyòng qù.', de: 'Du musst nicht gehen.' },
    ],
    mistakes: [
      { wrong: '我能说汉语。(gelernte Sprache)', right: '我会说汉语。', why: 'Erlernte Fähigkeiten → 会.' },
      { wrong: '你不要去。(= nicht müssen)', right: '你不用去。', why: '不要 bedeutet „geh nicht!“.' },
    ],
    compare: '会 (gelernt) – 能 (möglich/erlaubt) – 可以 (dürfen, HSK 2).',
    exercises: [
      { type: 'fill', zh: '我＿＿说一点儿汉语。', options: ['会', '要', '想'], answer: 0, de: 'Ich kann ein bisschen Chinesisch.' },
      { type: 'fill', zh: '今天你＿＿上班。', options: ['不用', '不要', '不会'], answer: 0, de: 'Heute musst du nicht arbeiten.' },
    ],
  },
  {
    id: 'g1-ne-ba', level: 1, title: 'Satzpartikeln 呢 und 吧', pattern: '……呢？ · ……吧。',
    explain: [
      '<strong>呢</strong> nach einem Nomen: „Und …?“ (你呢？). In Fragen mit Fragewort macht es den Ton weicher.',
      '<strong>吧</strong>: Vorschlag (我们走吧！), Vermutung mit Bitte um Bestätigung (你是学生吧？), Aufforderung (请坐吧).',
    ],
    structure: '我很好，你呢？ · 我们去吃饭吧！',
    examples: [
      { zh: '我是学生，你呢？', py: 'Wǒ shì xuésheng, nǐ ne?', de: 'Ich bin Student, und du?' },
      { zh: '我们一起去吧！', py: 'Wǒmen yìqǐ qù ba!', de: 'Lass uns zusammen gehen!' },
      { zh: '你是北京人吧？', py: 'Nǐ shì Běijīngrén ba?', de: 'Du bist aus Peking, oder?' },
    ],
    mistakes: [
      { wrong: '我们去吃饭吗！', right: '我们去吃饭吧！', why: 'Vorschlag → 吧; 吗 macht eine Frage.' },
    ],
    compare: '吗 = echte Ja/Nein-Frage; 吧 = Vermutung („…, oder?“).',
    exercises: [
      { type: 'fill', zh: '我很好，你＿＿？', options: ['呢', '吧', '了'], answer: 0, de: 'Mir geht es gut, und dir?' },
      { type: 'fill', zh: '太晚了，我们回家＿＿！', options: ['吧', '吗', '呢'], answer: 0, de: 'Es ist spät, lass uns nach Hause gehen!' },
    ],
  },
  {
    id: 'g1-zhengzai', level: 1, title: 'Verlauf: 正在……呢', pattern: 'Subjekt + (正)在 + Verb + (呢)',
    explain: [
      '<strong>在 / 正在</strong> vor dem Verb drückt aus, dass eine Handlung gerade abläuft. <strong>呢</strong> am Satzende verstärkt das.',
      'Verneinung: 没(在)……: 我没在看电视。',
    ],
    structure: '我正在吃饭呢。',
    examples: [
      { zh: '他正在打电话。', py: 'Tā zhèngzài dǎ diànhuà.', de: 'Er telefoniert gerade.' },
      { zh: '妈妈在做饭呢。', py: 'Māma zài zuò fàn ne.', de: 'Mama kocht gerade.' },
      { zh: '你在干什么？', py: 'Nǐ zài gàn shénme?', de: 'Was machst du gerade?' },
    ],
    mistakes: [
      { wrong: '我正在吃饭了。', right: '我正在吃饭呢。', why: 'Verlauf + 呢, nicht 了.' },
    ],
    compare: '在 + Ort + Verb (Ort) vs. 在 + Verb (Verlauf).',
    exercises: [
      { type: 'fill', zh: '他正在看书＿＿。', options: ['呢', '了', '吗'], answer: 0, de: 'Er liest gerade.' },
      { type: 'order', zh: '他正在打电话。', de: 'Er telefoniert gerade.' },
    ],
  },
  {
    id: 'g1-le', level: 1, title: 'Die Partikel 了 (Abschluss, neue Situation)', pattern: 'Verb + 了 + (Objekt) · Satz + 了',
    explain: [
      '<strong>了 nach dem Verb</strong> zeigt, dass eine Handlung abgeschlossen ist. Mit Objekt steht dabei meist eine Mengenangabe: 我买了三本书。',
      '<strong>了 am Satzende</strong> zeigt eine Veränderung oder neue Situation: 下雨了！(Jetzt regnet es.) 我二十岁了。',
      'Verneinung abgeschlossener Handlungen: 没 + Verb, <strong>ohne 了</strong>.',
    ],
    structure: '我吃了。· 我买了一个包。· 天冷了。',
    examples: [
      { zh: '我买了两个面包。', py: 'Wǒ mǎi le liǎng gè miànbāo.', de: 'Ich habe zwei Brote gekauft.' },
      { zh: '下雨了。', py: 'Xià yǔ le.', de: 'Es regnet (jetzt).' },
      { zh: '他回家了。', py: 'Tā huí jiā le.', de: 'Er ist nach Hause gegangen.' },
    ],
    mistakes: [
      { wrong: '我没吃了饭。', right: '我没吃饭。', why: 'Kein 了 in der Verneinung mit 没.' },
      { wrong: '我常常去了。', right: '我常常去。', why: 'Gewohnheiten bekommen kein 了.' },
    ],
    compare: '了 ist keine reine Vergangenheitsform: 明天我吃了饭就去。(Zukunft, aber abgeschlossen).',
    exercises: [
      { type: 'mc', q: 'Wie verneint man 我吃了饭?', options: ['我没吃饭。', '我不吃了饭。', '我没吃了饭。'], answer: 0 },
      { type: 'order', zh: '我买了两个面包。', de: 'Ich habe zwei Brote gekauft.' },
    ],
  },
];
