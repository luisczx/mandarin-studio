import { h, toggleRow, seg, toast, confirmDialog } from '../ui.js';
import { getSettings, setSetting, importAll, resetAll, kvGet } from '../db.js';
import { doExport } from '../backup.js';
import { chineseVoices, speak, speakIcon, ttsAvailable, audioStatus, downloadAllAudio } from '../tts.js';
import { D } from '../data.js';

export async function render(view) {
  const s = await getSettings();
  const lastBackup = await kvGet('lastBackup');
  const persisted = navigator.storage?.persisted ? await navigator.storage.persisted() : false;

  const voiceSel = h('select');
  const fillVoices = () => {
    const vs = chineseVoices();
    voiceSel.innerHTML = '';
    voiceSel.appendChild(h('option', { value: '' }, vs.length ? 'Automatisch (beste verfügbare)' : 'Keine chinesische Stimme gefunden'));
    for (const v of vs) { const o = h('option', { value: v.voiceURI }, `${v.name} (${v.lang})`); if (v.voiceURI === s.ttsVoice) o.selected = true; voiceSel.appendChild(o); }
  };
  fillVoices();
  if (ttsAvailable()) speechSynthesis.addEventListener?.('voiceschanged', fillVoices);
  voiceSel.addEventListener('change', () => setSetting('ttsVoice', voiceSel.value));

  const audioBox = h('div');
  const showAudio = async () => {
    const st = await audioStatus();
    if (!st) { audioBox.replaceChildren(h('p', { class: 'small muted' }, 'Die Aufnahmen sind gerade nicht erreichbar.')); return; }
    const info = h('div', { class: 's-desc' }, st.have >= st.total ? `Alle Aufnahmen sind gespeichert (${st.mb} MB).` : `${st.words} Wörter und ${st.syl} Silben, ${st.mb} MB. Ohne Herunterladen wird gespeichert, was du benutzt.`);
    const btn = h('button', { class: 'btn small secondary' }, 'Alle laden');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      try { await downloadAllAudio((a, b) => { btn.textContent = `${Math.round((a / b) * 100)} %`; }); toast('Aufnahmen gespeichert.'); } catch (e) { toast('Laden unterbrochen. Beim nächsten Versuch geht es an dieser Stelle weiter.', 4000); }
      showAudio();
    });
    audioBox.replaceChildren(h('div', { class: 'switch' }, h('div', null, h('div', { class: 's-label' }, 'Aufnahmen für offline'), info), st.have >= st.total ? null : btn));
  };
  showAudio();

  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden' });
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!(await confirmDialog('Sicherung importieren?', `Die Sicherung vom ${data.exportedAt?.slice(0, 10) || '?'} ersetzt deinen aktuellen Lernstand vollständig.`, 'Importieren', 'danger'))) return;
      await importAll(data);
      toast('Sicherung importiert.');
      location.reload();
    } catch (e) { toast('Import fehlgeschlagen: ' + e.message, 4000); }
  });

  const opacityIn = h('input', { type: 'range', min: '0.08', max: '0.5', step: '0.02', value: String(s.templateOpacity) });
  opacityIn.addEventListener('change', () => setSetting('templateOpacity', Number(opacityIn.value)));
  const widthIn = h('input', { type: 'range', min: '3', max: '14', step: '1', value: String(s.strokeWidth) });
  widthIn.addEventListener('change', () => setSetting('strokeWidth', Number(widthIn.value)));
  const rateIn = h('input', { type: 'range', min: '0.5', max: '1.2', step: '0.05', value: String(s.ttsRate) });
  rateIn.addEventListener('change', () => setSetting('ttsRate', Number(rateIn.value)));

  view.append(
    h('div', { class: 'page-head' }, h('h1', null, 'Einstellungen')),
    h('div', { class: 'grid cols-2' },
      h('div', { class: 'card' }, h('h3', null, 'Lernen'),
        toggleRow('Pinyin in Übungen anzeigen', 'Standard: aus – so gewöhnst du dich ans Lesen ohne Pinyin.', s.showPinyin, (v) => setSetting('showPinyin', v)),
        h('div', { class: 'switch' }, h('div', null, h('div', { class: 's-label' }, 'Bedeutung'), h('div', { class: 's-desc' }, 'Deutsch, wo kuratiert vorhanden; sonst Englisch (CC-CEDICT).')), seg([{ value: 'de', label: 'Deutsch' }, { value: 'en', label: 'Englisch' }], s.meaningLang, (v) => setSetting('meaningLang', v))),
        toggleRow('Mit Mandarin aufgewachsen', 'Grundlagen kompakt, Schwerpunkt Lesen & Schreiben.', s.heritage, (v) => setSetting('heritage', v))),
      h('div', { class: 'card' }, h('h3', null, 'Stift & Schreibfläche'),
        h('div', { class: 'switch' }, h('div', null, h('div', { class: 's-label' }, 'Nur Stifteingabe'), h('div', { class: 's-desc' }, 'Auto: Sobald der Stift benutzt wurde, werden Finger/Handballen auf der Schreibfläche ignoriert.')),
          seg([{ value: 'auto', label: 'Auto' }, { value: 'on', label: 'Ein' }, { value: 'off', label: 'Aus' }], s.penOnly, (v) => setSetting('penOnly', v))),
        h('div', { class: 'switch' }, h('div', { class: 's-label' }, 'Strichstärke'), widthIn),
        h('div', { class: 'switch' }, h('div', { class: 's-label' }, 'Deckkraft der Vorlage'), opacityIn),
        h('div', { class: 'switch' }, h('div', null, h('div', { class: 's-label' }, 'Vollbild')), h('button', { class: 'btn small secondary', onclick: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()) }, 'Umschalten'))),
      h('div', { class: 'card' }, h('h3', null, 'Stimmen'),
        h('p', { class: 'small muted' }, 'Einzelne Silben und die meisten Wörter spricht ein Mensch (echte Aufnahmen). Sätze, Geschichten und Wörter ohne Aufnahme liest die Computerstimme deines Geräts. Ihre Knöpfe haben einen gestrichelten Rand, und einzelne Töne können dort danebenliegen.'),
        audioBox,
        h('label', { class: 'field mt' }, 'Computerstimme', voiceSel),
        h('div', { class: 'switch' }, h('div', { class: 's-label' }, 'Geschwindigkeit der Computerstimme'), rateIn),
        h('button', { class: 'btn small secondary', onclick: () => speak('你好，我们一起学习汉语吧。') }, speakIcon(), 'Testen'),
        h('details', { class: 'small muted mt-s' }, h('summary', null, 'Keine oder eine schlechte Stimme?'),
          h('p', null, 'Android: Im Play Store „Spracherkennung und Sprachsynthese von Google“ installieren, dann in den Einstellungen nach „Sprachausgabe“ oder „Text-in-Sprache“ suchen, Google als Modul wählen und über das Zahnrad die Sprachdaten für Chinesisch laden.'),
          h('p', null, 'iPhone: Unter Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Chinesisch eine Stimme für Festlandchina laden, am besten mit dem Zusatz „Erweitert“ oder „Premium“.'))),
      h('div', { class: 'card' }, h('h3', null, 'Daten & Sicherung'),
        h('p', { class: 'small muted' }, `Alles wird automatisch lokal in IndexedDB gespeichert. Dauerhafter Speicher: ${persisted ? 'aktiv ✓' : 'nicht bestätigt (Browser darf bei Speichermangel löschen – App installieren hilft)'}. Letzte Sicherung: ${lastBackup ? new Date(lastBackup).toLocaleString('de-DE') : 'noch keine'}.`),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: doExport }, 'Sicherung exportieren'), h('button', { class: 'btn secondary', onclick: () => fileIn.click() }, 'Sicherung importieren'), fileIn),
        h('p', { class: 'tiny muted' }, 'Cloud-Synchronisierung ist noch nicht eingebaut. Übergangslösung: Sicherungsdatei z. B. in Google Drive ablegen und auf anderen Geräten importieren.'),
        h('button', { class: 'btn small danger mt-s', onclick: async () => { if (await confirmDialog('Lernstand löschen?', 'Alle Fortschritte, Listen und Einstellungen werden unwiderruflich gelöscht. Exportiere vorher eine Sicherung.', 'Alles löschen', 'danger')) { await resetAll(); location.reload(); } } }, 'Lernstand zurücksetzen'))),
    h('div', { class: 'card mt' }, h('h3', null, 'Über diese App · Quellen & Lizenzen'),
      h('div', { class: 'prose small' },
        h('p', null, 'Mandarin Studio – Phase 1 bis 3. Lehrplan: HSK 3.0 (GF0025-2021), Stufen 1–9. Eigener Code: GPL-3.0 (wegen HanziLookupJS).'),
        h('ul', null,
          h('li', null, 'Wortlisten HSK 3.0: drkameleon/complete-hsk-vocabulary (MIT).'),
          h('li', null, 'Wörterbuch & englische Bedeutungen: CC-CEDICT (CC BY-SA 4.0), MDBG.'),
          h('li', null, 'Strichdaten: hanzi-writer-data / Make Me a Hanzi graphics.txt (Arphic Public License).'),
          h('li', null, 'Radikale/Zerlegung: Make Me a Hanzi dictionary.txt (LGPL-3.0).'),
          h('li', null, 'Strichfolge-Quiz & Animation: Hanzi Writer (MIT). Handschrifterkennung: HanziLookupJS (GPL-3.0, Daten mmah.json unter APL).'),
          h('li', null, 'Aufnahmen: Audio-CMN (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez, github.com/hugolpz/audio-cmn. Auswahl der Dateien, unverändert in Pakete gebündelt.'),
          h('li', null, 'Speicherung: Dexie.js (Apache-2.0).'),
          h('li', null, `Deutsche Übersetzungen: kuratiert für HSK 1–6 (${[1, 2, 3, 4, 5, 6].reduce((n, l) => n + D.words[l].filter((w) => w.c).length, 0)} Wörter), KI-gestützt erstellt und nicht muttersprachlich lektoriert. HSK 7–9 bisher mit englischen Bedeutungen aus CC-CEDICT.`),
          h('li', null, 'Geschichten: für diese App KI-gestützt geschrieben, nicht muttersprachlich lektoriert.')),
        h('p', null, 'Lizenztexte im Ordner LICENSES/ des Projekts.'))),
  );
}
