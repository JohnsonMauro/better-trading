// German catalogue. Keys mirror `en.ts`; a missing key is a type error.

import type {MessageKey} from './en';

export const de: Record<MessageKey, string> = {
  'item-results.pinnable.pin': 'Anheften',
  'item-results.pinnable.unpin': 'Lösen',
  'item-results.maximum-sockets.warning': 'Max. {maximum} Fassungen',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} =1 {1 ähnliches Ergebnis} other {# ähnliche Ergebnisse}}',

  'panel.title': 'Better Trading',
  'panel.toggle': 'Better Trading umschalten',
  'panel.language': 'Sprache',
  'panel.tabs.bookmarks': 'Lesezeichen',
  'panel.tabs.history': 'Verlauf',
  'panel.tabs.pinned': 'Angeheftete Gegenstände',
  'panel.tabs.settings': 'Einstellungen',

  'bookmarks.new-folder': 'Neuer Ordner',
  'bookmarks.collapse-all': 'Alle einklappen',
  'bookmarks.folder-menu': 'Ordneraktionen',
  'bookmarks.folder-name': 'Ordnername',
  'bookmarks.trade-title': 'Suchtitel',
  'bookmarks.save': 'Speichern',
  'bookmarks.cancel': 'Abbrechen',
  'bookmarks.confirm': 'Bestätigen',
  'bookmarks.empty':
    'Noch keine Ordner. Erstelle einen, um Suchen zu speichern.',
  'bookmarks.no-trades': 'Keine gespeicherten Suchen in diesem Ordner.',
  'bookmarks.save-here': 'Aktuelle Suche hier speichern',
  'bookmarks.rename': 'Umbenennen',
  'bookmarks.archive': 'Archivieren',
  'bookmarks.unarchive': 'Aus Archiv holen',
  'bookmarks.delete': 'Löschen',
  'bookmarks.open': 'Suche öffnen',
  'bookmarks.archived-badge': 'Archiviert',
  'bookmarks.pick-icon': 'Symbol wählen',
  'bookmarks.clear-icon': 'Kein Symbol',
  'bookmarks.move-up': 'Nach oben',
  'bookmarks.move-down': 'Nach unten',
  'bookmarks.trade-count':
    '{count, plural, =0 {keine Suchen} =1 {1 Suche} other {# Suchen}}',

  'bookmarks.export-folder': 'Exportieren / teilen',
  'bookmarks.export.title': 'Export-Code',
  'bookmarks.export.helper':
    'Mit diesem Code kann der Ordner wiederhergestellt oder geteilt werden.',
  'bookmarks.export.copy': 'Kopieren',
  'bookmarks.export.copied': 'Kopiert',
  'bookmarks.export.close': 'Schließen',

  'bookmarks.import-folder': 'Ordner importieren',
  'bookmarks.import.label': 'Import-Code',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} =1 {(1 Lesezeichen)} other {(# Lesezeichen)}}',
  'bookmarks.import.invalid':
    'Der eingegebene Code scheint ungültig zu sein, versuche einen anderen.',

  'bookmarks.backup.title': 'Backup-Werkzeuge',
  'bookmarks.backup.save-file': 'Datei speichern',
  'bookmarks.backup.restore-file': 'Aus Datei wiederherstellen',
  'bookmarks.backup.restore-error':
    'Die Wiederherstellung des Backups ist fehlgeschlagen.',
  'bookmarks.backup.restore-success': 'Backup wiederhergestellt.',

  'history.empty': 'Noch keine besuchten Suchen.',
  'history.clear': 'Verlauf löschen',
  'history.open': 'Suche öffnen',
  'history.untitled': '(unbenannte Suche)',

  'pinned-items.empty':
    'Gegenstände können hier angeheftet werden, indem du neben „Whisper“ auf „Anheften“ klickst.',
  'pinned-items.warning':
    'Gegenstände bleiben nur angeheftet, solange sie in den aktuellen Ergebnissen sind. Ändern oder Aktualisieren der Suche setzt die Anheftungen zurück.',
  'pinned-items.clear': 'Angeheftete Gegenstände löschen',
  'pinned-items.unpin-item': 'Lösen',
  'pinned-items.scroll-to-item': 'Zum Gegenstandsergebnis scrollen',

  'settings.title': 'Aktive Ergebnis-Verbesserungen',
  'settings.equivalent-pricings': 'Äquivalente Preise (via poe.ninja)',
  'settings.maximum-sockets':
    'Warnung für Rüstungen, die keine 6 Fassungen haben können',
  'settings.highlight-stat-filters': 'Gesuchte Mods hervorheben',
  'settings.regroup-similars': 'Ähnliche Ergebnisse neu gruppieren',

  'changelog.headline': 'Neuigkeiten: {title}',
  'changelog.details': 'Details ansehen',
  'changelog.hide': 'Ausblenden',
  'changelog.dismiss': 'Verwerfen',
};
