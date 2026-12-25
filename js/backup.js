// Sicherung als Datei und Erinnerung daran.
import { h, toast, today } from './ui.js';
import { db, exportAll, kvGet, kvSet } from './db.js';

const DAY = 86400000;

export async function doExport() {
  await kvSet('lastBackup', Date.now());
  const blob = new Blob([JSON.stringify(await exportAll())], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: `mandarin-studio-backup-${today()}.json` });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  toast('Sicherung im Download-Ordner gespeichert.');
}

/** Hinweis nach 14 Tagen ohne Sicherung (erstmals ab 50 Übungen), sonst null. */
export async function backupReminder() {
  const [last, snooze, n] = await Promise.all([kvGet('lastBackup', 0), kvGet('backupSnooze', 0), db.log.count()]);
  const now = Date.now();
  if (n < 50 || now - last < 14 * DAY || now < snooze) return null;
  const card = h('div', { class: 'card beige mb row between' },
    h('div', { style: { flex: '1 1 280px' } }, h('strong', null, last ? `Letzte Sicherung vor ${Math.floor((now - last) / DAY)} Tagen` : 'Dein Lernstand ist noch nicht gesichert'),
      h('div', { class: 'small muted' }, 'Er liegt nur auf diesem Gerät. Speichere die Datei am besten auch in Google Drive.')),
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn small', onclick: async () => { await doExport(); card.remove(); } }, 'Jetzt sichern'),
      h('button', { class: 'btn small ghost', onclick: async () => { await kvSet('backupSnooze', now + 3 * DAY); card.remove(); } }, 'In 3 Tagen')));
  return card;
}
