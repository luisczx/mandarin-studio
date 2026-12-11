// Sprachausgabe über die Web Speech API (zh-CN). Keine Muttersprachler-Aufnahme – in der UI als „Sprachausgabe“ gekennzeichnet.
import { getSettings } from './db.js';
import { h, toast } from './ui.js';

let voices = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return [];
  voices = speechSynthesis.getVoices().filter((v) => /^zh(-|_)?(CN|Hans)?/i.test(v.lang) || /chinese|mandarin|普通话|中文/i.test(v.name));
  return voices;
}
if ('speechSynthesis' in window) {
  loadVoices();
  speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

export function ttsAvailable() { return 'speechSynthesis' in window; }
export function chineseVoices() { return loadVoices(); }

function pickVoice(pref) {
  const list = voices.length ? voices : loadVoices();
  if (pref) { const v = list.find((x) => x.voiceURI === pref || x.name === pref); if (v) return v; }
  return list.find((v) => /zh[-_]CN/i.test(v.lang)) || list[0] || null;
}

export async function speak(text, { rate } = {}) {
  if (!ttsAvailable()) { toast('Sprachausgabe wird von diesem Browser nicht unterstützt.'); return; }
  const s = await getSettings();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = rate ?? s.ttsRate ?? 0.85;
  const v = pickVoice(s.ttsVoice);
  if (v) u.voice = v;
  else if (!speak.warned) { speak.warned = true; toast('Keine chinesische Stimme gefunden – bitte in den Android-Einstellungen „Google Text-in-Sprache“ mit Chinesisch installieren.', 4500); }
  return new Promise((res) => { u.onend = res; u.onerror = res; speechSynthesis.speak(u); });
}

export function speakBtn(text, title = 'Anhören (Sprachausgabe)') {
  return h('button', { class: 'speak', title, 'aria-label': title, onclick: (e) => { e.stopPropagation(); speak(text); } }, '🔊');
}
