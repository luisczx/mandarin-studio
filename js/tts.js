// Ton in der App: echte Aufnahmen für Wörter und Silben (audio-cmn, CC BY-SA 4.0), sonst Sprachausgabe des Geräts (Web Speech API).
// Aufnahmen werden immer über das Pinyin gesucht, damit mehrdeutige Zeichen (长, 得, 还 …) nie in der falschen Lesung erklingen.
import { getSettings } from './db.js';
import { D, syllables } from './data.js';
import { h, toast } from './ui.js';

/* ---------- Aufnahmen ---------- */

const BASE = 'data/audio/v1/';
const AUDIO_CACHE = 'ms-audio-v1'; // gleicher Name wie in sw.js
let index = null;
const shards = new Map(); // Paketnummer -> Promise<ArrayBuffer>
const urls = new Map();
let player = null;
let turn = 0;

/** Inhaltsverzeichnis der Aufnahmen; ohne Netz und Cache bleibt es bei der Sprachausgabe. */
export async function loadAudioIndex() {
  if (!index) index = await fetch(BASE + 'index.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => null);
  return index;
}

const MARKS = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
/** "lǚ" -> "lv3", ohne Tonzeichen Ton 5 */
export function syllableKey(s) {
  let tone = 5, base = '';
  for (const c of s.normalize('NFD').toLowerCase()) {
    if (MARKS[c]) tone = MARKS[c];
    else if (c === '\u0308') base = base.slice(0, -1) + 'v';
    else if (c >= 'a' && c <= 'z') base += c;
  }
  return base + tone;
}

const norm = (t) => (typeof t === 'string' ? { h: t, p: D.wordMap?.get(t)?.p || '' } : { h: t.h, p: t.p || '' });

/** Eintrag [Paket, Anfang, Länge] oder null. t: Text oder {h, p} */
function entryFor(t) {
  if (!index) return null;
  const { h: han, p } = norm(t);
  if ([...han].length === 1) return (p && index.syl[syllableKey(p.split(/[\s,/]/)[0])]) || null;
  const own = D.wordMap?.get(han)?.p;
  return !p || !own || p === own ? index.words[han] || null : null;
}

export function hasRecording(t) { return !!entryFor(t); }
/** Einzelsilbe mit klar messbarem Ton (geeignet für die Tonübung) */
export function hasClearTone(t) { return hasRecording(t) && !index.soft.includes(syllableKey(norm(t).p)); }
export function canSpeak(t) { return hasRecording(t) || chineseVoices().length > 0; }

function shard(n) {
  if (!shards.has(n)) {
    const p = fetch(`${BASE}${index.shards[n]}.bin`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
    p.catch(() => shards.delete(n));
    shards.set(n, p);
  }
  return shards.get(n);
}

async function urlFor(e) {
  const id = e.join('-');
  if (!urls.has(id)) {
    const b = await shard(e[0]);
    if (!urls.has(id)) urls.set(id, URL.createObjectURL(new Blob([b.slice(e[1], e[1] + e[2])], { type: 'audio/mpeg' })));
  }
  return urls.get(id);
}

/** Aufnahmen für gleich benötigte Wörter schon laden */
export async function warmAudio(list) {
  if (!(await loadAudioIndex())) return;
  for (const n of new Set(list.map(entryFor).filter(Boolean).map((e) => e[0]))) shard(n).catch(() => {});
}

function halt() {
  if (player) { player.onended = player.onerror = null; player.pause(); player.stopped?.(); player.stopped = null; }
  if (ttsAvailable()) speechSynthesis.cancel();
}
export function stopSpeaking() { turn++; halt(); }

/** Spielt eine Aufnahme; true = gespielt oder abgelöst, false = nicht möglich */
async function playEntry(e, rate, my) {
  let src;
  try { src = await urlFor(e); } catch (err) { return false; }
  if (my !== turn) return true;
  player = player || new Audio();
  const a = player;
  a.src = src;
  a.preservesPitch = true;
  a.playbackRate = rate;
  return new Promise((res) => {
    a.stopped = () => res(true);
    a.onended = () => { a.stopped = null; res(true); };
    a.onerror = () => { a.stopped = null; res(false); };
    // Ohne vorheriges Antippen blockt der Browser den Ton: dann still bleiben
    a.play().catch((err) => { a.stopped = null; res(err.name === 'NotAllowedError' || err.name === 'AbortError'); });
  });
}

/** Silben eines Worts einzeln, jeweils im Wörterbuchton. [] wenn eine Silbe fehlt. */
function syllableEntries(p) {
  const list = syllables(p).map((s) => index?.syl[syllableKey(s)]);
  return list.length > 1 && list.every(Boolean) ? list : [];
}
export function hasSyllables(p) { return syllableEntries(p).length > 0; }
export async function speakSyllables(p) {
  const my = ++turn;
  halt();
  for (const e of syllableEntries(p)) {
    if (my !== turn) return;
    await playEntry(e, 1, my);
  }
}

/** Alle Pakete für den Offline-Betrieb laden. onProgress(fertig, gesamt) */
export async function downloadAllAudio(onProgress = () => {}) {
  if (!(await loadAudioIndex())) throw new Error('Verzeichnis der Aufnahmen nicht erreichbar');
  const c = await caches.open(AUDIO_CACHE);
  const list = index.shards.map((s) => `${BASE}${s}.bin`);
  let done = 0, i = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (i < list.length) {
      const u = list[i++];
      if (!(await c.match(u))) await c.add(u);
      onProgress(++done, list.length);
    }
  }));
}
export async function audioStatus() {
  if (!(await loadAudioIndex())) return null;
  const have = 'caches' in window ? (await (await caches.open(AUDIO_CACHE)).keys()).length : 0;
  return { have, total: index.shards.length, mb: Math.round(index.bytes / 1048576), words: Object.keys(index.words).length, syl: Object.keys(index.syl).length };
}

/* ---------- Sprachausgabe des Geräts ---------- */

// Android meldet teils "zh_CN_#Hans" oder "cmn-CN"
const tag = (v) => v.lang.replace(/_/g, '-').toLowerCase();
const isCantonese = (v) => /^yue|-(hk|mo)\b/.test(tag(v)) || /cantonese|kantonesisch|粤|粵|廣東|广东/i.test(v.name);
const isTaiwan = (v) => /-(tw|hant)\b/.test(tag(v));

function score(v) {
  let n = isTaiwan(v) ? 0 : 100;
  if (/natural|neural|premium|enhanced|erweitert|siri|优质|高品质|高音质/i.test(v.name)) n += 30;
  if (/google/i.test(v.name)) n += 15;
  if (/tingting|ting-ting|婷婷|xiaoxiao|yunxi|lili|li-mu/i.test(v.name)) n += 10;
  // blecherne Effektstimmen auf Apple-Geräten
  if (/eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name)) n -= 40;
  return n;
}

/** Nur Mandarin, beste Stimme zuerst; Taiwan-Aussprache nur am Ende, Kantonesisch nie. */
export function chineseVoices() {
  if (!ttsAvailable()) return [];
  return speechSynthesis.getVoices().filter((v) => /^(zh|cmn)\b/.test(tag(v)) && !isCantonese(v)).sort((a, b) => score(b) - score(a));
}
export function ttsAvailable() { return 'speechSynthesis' in window; }
if (ttsAvailable()) speechSynthesis.getVoices();

async function speakTts(text, rate) {
  if (!ttsAvailable()) { toast('Sprachausgabe wird von diesem Browser nicht unterstützt.'); return; }
  const s = await getSettings();
  const list = chineseVoices();
  const v = list.find((x) => x.voiceURI === s.ttsVoice) || list[0];
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = rate ?? s.ttsRate ?? 0.85;
  if (v) u.voice = v;
  else if (!speakTts.warned) { speakTts.warned = true; toast('Keine chinesische Stimme gefunden. Hilfe dazu steht unter Einstellungen → Stimmen.', 4500); }
  return new Promise((res) => { u.onend = res; u.onerror = res; speechSynthesis.speak(u); });
}

/* ---------- Gemeinsame Schnittstelle ---------- */

/** t: Text oder {h, p}. Mit Aufnahme, wenn vorhanden, sonst Sprachausgabe (nicht bei only). */
export async function speak(t, { slow = false, only = false } = {}) {
  const my = ++turn;
  halt();
  await loadAudioIndex();
  if (my !== turn) return;
  const e = entryFor(t);
  if (e && (await playEntry(e, slow ? 0.7 : 1, my))) return;
  if (my !== turn) return;
  if (only) { toast('Diese Aufnahme ist offline noch nicht gespeichert.'); return; }
  return speakTts(norm(t).h, slow ? 0.6 : undefined);
}

/** Einfarbiges Lautsprecher-Symbol (statt Emoji, das je nach Gerät bunt aussieht). */
export function speakIcon() {
  return h('span', { class: 'spk', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>' });
}

/** Lautsprecher-Knopf; gestrichelter Rand = Computerstimme */
export function speakBtn(t) {
  const real = hasRecording(t);
  const title = real ? 'Anhören (Aufnahme)' : 'Anhören (Computerstimme)';
  return h('button', { class: 'speak' + (real ? '' : ' tts'), title, 'aria-label': title, onclick: (e) => { e.stopPropagation(); speak(t); } }, speakIcon());
}
