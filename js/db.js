// Persistente Speicherung in IndexedDB (Dexie). Jede Aktion wird sofort gespeichert.
import { today } from './ui.js';

/* global Dexie */
export const db = new Dexie('mandarin-studio');
db.version(1).stores({
  kv: 'key',                       // Einstellungen, letzte Position
  words: 'h, due, level',          // Vokabel-SRS + Statistik + persönliche Liste
  chars: 'c, due, level, status',  // Schreibfortschritt je Zeichen
  lessons: 'id',                   // Lektionsstatus
  grammar: 'id',                   // Grammatikstatus
  log: '++id, day, type',          // Lernhistorie
});

export const DEFAULT_SETTINGS = {
  showPinyin: false,         // Pinyin standardmäßig aus
  meaningLang: 'de',         // de | en
  ttsRate: 0.85,
  ttsVoice: '',
  penOnly: 'auto',           // auto | on | off  (Handballen-Erkennung)
  strokeWidth: 7,
  templateOpacity: 0.22,
  heritage: true,            // mit Mandarin aufgewachsen: Grundlagen kompakt
  dailyGoal: 20,
  onboarded: false,
  readPinyin: 'off',         // off | new (nur ungelernte Wörter) | on
  readGerman: 'off',         // off | word | line
  readSize: 'm',
  dailyMinutes: 10,
};

let settingsCache = null;
export async function getSettings() {
  if (settingsCache) return settingsCache;
  const row = await db.kv.get('settings');
  settingsCache = { ...DEFAULT_SETTINGS, ...(row ? row.value : {}) };
  return settingsCache;
}
export async function setSetting(key, value) {
  const s = await getSettings();
  s[key] = value;
  await db.kv.put({ key: 'settings', value: s });
}

export async function kvGet(key, def = null) { const r = await db.kv.get(key); return r ? r.value : def; }
export async function kvSet(key, value) { await db.kv.put({ key, value }); }

export async function logEvent(type, ref, ok = null, extra = null) {
  await db.log.add({ day: today(), ts: Date.now(), type, ref, ok, extra });
  window.dispatchEvent(new Event('ms-log')); // Tagesaufgaben prüfen
}

export async function requestPersistence() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const already = await navigator.storage.persisted();
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch (e) { /* ignorieren */ }
  return false;
}

// ---------- Backup ----------
export async function exportAll() {
  const out = { app: 'mandarin-studio', version: 1, exportedAt: new Date().toISOString(), tables: {} };
  for (const t of db.tables) out.tables[t.name] = await t.toArray();
  return out;
}

export async function importAll(data) {
  if (!data || data.app !== 'mandarin-studio' || !data.tables) throw new Error('Keine gültige Sicherungsdatei.');
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      await t.clear();
      const rows = data.tables[t.name];
      if (Array.isArray(rows) && rows.length) await t.bulkPut(rows);
    }
  });
  settingsCache = null;
}

export async function resetAll() {
  await db.transaction('rw', db.tables, async () => { for (const t of db.tables) await t.clear(); });
  settingsCache = null;
}
