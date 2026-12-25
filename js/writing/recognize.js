// Offline-Handschrifterkennung mit HanziLookupJS (Daten: mmah.json, ~9500 Zeichen).
// Die Erkennung ermittelt, WELCHES Zeichen geschrieben wurde – unabhängig von der Vorlage.
/* global HanziLookup */
let ready = null;
let matcher = null;

export function initRecognizer() {
  if (ready) return ready;
  ready = new Promise((resolve, reject) => {
    if (typeof HanziLookup === 'undefined') { reject(new Error('HanziLookup nicht geladen')); return; }
    HanziLookup.init('mmah', 'vendor/mmah.json', (ok) => {
      if (ok) { matcher = new HanziLookup.Matcher('mmah'); resolve(true); }
      else { ready = null; reject(new Error('Erkennungsdaten konnten nicht geladen werden')); }
    });
  });
  return ready;
}

export async function recognizeRaw(strokes, limit = 8) {
  await initRecognizer();
  if (!strokes.length) return [];
  const clean = strokes.map((s) => (s.length === 1 ? [s[0], [s[0][0] + 1, s[0][1] + 1]] : s).map((p) => [p[0], p[1]]));
  const analyzed = new HanziLookup.AnalyzedCharacter(clean);
  return new Promise((res) => matcher.match(analyzed, limit, (m) => res(m.map((x) => ({ c: x.character, score: x.score })))));
}

/**
 * Klassifiziert eine Eingabe gegenüber einem Zielzeichen.
 * outcome: 'ok' (Zielzeichen erkannt) | 'other' (anderes gültiges Zeichen) | 'unclear' (nicht eindeutig) | 'none' (keine verwertbare Eingabe)
 */
export async function classify(strokes, target) {
  if (!strokes.length) return { outcome: 'none', candidates: [], reason: 'Keine Striche.' };
  const totalLen = strokes.reduce((a, s) => a + s.reduce((b, p, i) => (i ? b + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : b), 0), 0);
  if (totalLen < 40) return { outcome: 'none', candidates: [], reason: 'Die Eingabe ist zu klein oder zu kurz.' };
  const cands = await recognizeRaw(strokes, 8);
  if (!cands.length) return { outcome: 'none', candidates: [], reason: 'Kein chinesisches Zeichen erkannt.' };
  const top = cands[0];
  if (!Number.isFinite(top.score) || top.score <= 0) return { outcome: 'none', candidates: [], reason: 'Keine verwertbare Zeicheneingabe.' };
  const rank = target ? cands.findIndex((x) => x.c === target) : -1;
  const gap = (k) => (top.score - cands[k].score) / Math.abs(top.score);
  if (rank === 0) return { outcome: 'ok', recognized: top.c, candidates: cands, rank };
  // Ziel knapp hinter dem besten Kandidaten (≤ 2,5 %): als richtig werten, aber kennzeichnen
  if (rank > 0 && rank <= 2 && gap(rank) <= 0.025) return { outcome: 'ok', recognized: target, candidates: cands, rank, close: true };
  // Wenige Zeichen (z. B. 仪, 扎) verwechselt der Erkenner sogar bei idealer Schreibung. Trifft genau diese Verwechslung zu, als richtig werten.
  if (rank > 0 && (await idealTop(target)) === top.c) return { outcome: 'ok', recognized: target, candidates: cands, rank, close: true };
  // Qualität relativ zu einer idealen Schreibung des erkannten Zeichens
  const ratio = await qualityRatio(top.c, top.score);
  if (ratio != null && ratio < 0.35) return { outcome: 'none', candidates: cands, reason: 'Die Eingabe ähnelt keinem Schriftzeichen ausreichend.' };
  if (rank > 0 && rank <= 2 && gap(rank) <= 0.08) return { outcome: 'unclear', recognized: top.c, candidates: cands, rank, reason: `Nicht eindeutig: ${top.c} oder ${target}.` };
  if (ratio != null && ratio < 0.6) return { outcome: 'unclear', recognized: top.c, candidates: cands, rank, reason: `Nur schwach als ${top.c} erkannt.` };
  return { outcome: 'other', recognized: top.c, candidates: cands, rank };
}

// Welches Zeichen liest der Erkenner bei idealer Schreibung von c?
const idealCache = new Map();
async function idealTop(c) {
  try {
    if (!idealCache.has(c)) {
      const { getCharData } = await import('../data.js');
      const d = await getCharData(c);
      const r = await recognizeRaw(d.medians.map((m) => m.map(([x, y]) => [x, 900 - y])), 1);
      idealCache.set(c, r[0]?.c || null);
    }
    return idealCache.get(c);
  } catch (e) { return null; }
}

// Bewertet, wie nah die Eingabe an einer idealen Schreibung des erkannten Zeichens liegt.
const perfectCache = new Map();
async function qualityRatio(c, score) {
  try {
    if (!perfectCache.has(c)) {
      const { getCharData } = await import('../data.js');
      const d = await getCharData(c);
      const ideal = d.medians.map((m) => m.map(([x, y]) => [x, 900 - y]));
      const r = await recognizeRaw(ideal, 3);
      const k = r.find((x) => x.c === c) || r[0];
      perfectCache.set(c, k ? k.score : null);
    }
    const p = perfectCache.get(c);
    return p ? score / p : null;
  } catch (e) { return null; }
}
