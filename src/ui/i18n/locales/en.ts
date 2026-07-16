// English message catalogue, keyed by the same dotted paths the legacy
// ember-intl app used (ported from translations/**/en.yaml). Kept as a typed
// object so the content-script bundle needs no YAML parser at runtime; entries
// are added as each UI surface is ported.

export const en = {
  'item-results.pinnable.pin': 'Pin',
  'item-results.pinnable.unpin': 'Unpin',
  'item-results.maximum-sockets.warning': 'Max. {maximum} sockets',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} =1 {1 similar result} other {# similar results}}',

  'panel.title': 'Better Trading',
  'panel.toggle': 'Toggle Better Trading',
  'panel.language': 'Language',
  'panel.tabs.bookmarks': 'Bookmarks',
  'panel.tabs.history': 'History',
  'panel.tabs.pinned': 'Pinned Items',
  'panel.tabs.settings': 'Settings',

  'bookmarks.new-folder': 'New folder',
  'bookmarks.collapse-all': 'Collapse all',
  'bookmarks.folder-menu': 'Folder actions',
  'bookmarks.folder-name': 'Folder name',
  'bookmarks.trade-title': 'Search title',
  'bookmarks.save': 'Save',
  'bookmarks.cancel': 'Cancel',
  'bookmarks.confirm': 'Confirm',
  'bookmarks.empty': 'No folders yet. Create one to start saving searches.',
  'bookmarks.no-trades': 'No saved searches in this folder.',
  'bookmarks.save-here': 'Save current search here',
  'bookmarks.rename': 'Rename',
  'bookmarks.archive': 'Archive',
  'bookmarks.unarchive': 'Unarchive',
  'bookmarks.delete': 'Delete',
  'bookmarks.open': 'Open search',
  'bookmarks.archived-badge': 'Archived',
  'bookmarks.pick-icon': 'Choose an icon',
  'bookmarks.clear-icon': 'No icon',
  'bookmarks.move-up': 'Move up',
  'bookmarks.move-down': 'Move down',
  'bookmarks.trade-count':
    '{count, plural, =0 {no searches} =1 {1 search} other {# searches}}',

  'bookmarks.export-folder': 'Export / share',
  'bookmarks.export.title': 'Export code',
  'bookmarks.export.helper':
    'This code can be used to restore or share this folder.',
  'bookmarks.export.copy': 'Copy',
  'bookmarks.export.copied': 'Copied',
  'bookmarks.export.close': 'Close',

  'bookmarks.import-folder': 'Import folder',
  'bookmarks.import.label': 'Import code',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} =1 {(1 bookmark)} other {(# bookmarks)}}',
  'bookmarks.import.invalid':
    'The entered code seems invalid, try another one.',

  'bookmarks.backup.title': 'Backup tools',
  'bookmarks.backup.save-file': 'Save file',
  'bookmarks.backup.restore-file': 'Restore from file',
  'bookmarks.backup.restore-error': 'Backup restoration has failed.',
  'bookmarks.backup.restore-success': 'Backup restored.',

  'history.empty': 'No visited searches yet.',
  'history.clear': 'Clear history',
  'history.open': 'Open search',
  'history.untitled': '(untitled search)',

  'pinned-items.empty':
    'Items can be pinned here by clicking the "Pin" button near the "Whisper" button.',
  'pinned-items.warning':
    'Items stay pinned only while they are within the current results. Changing the search or refreshing resets the pins.',
  'pinned-items.clear': 'Clear pinned items',
  'pinned-items.unpin-item': 'Unpin',
  'pinned-items.scroll-to-item': 'Scroll to the item result',

  'settings.title': 'Enabled item result enhancers',
  'settings.equivalent-pricings': 'Equivalent pricings (powered by poe.ninja)',
  'settings.maximum-sockets': 'Warning for armors that cannot be 6-socketed',
  'settings.highlight-stat-filters': 'Highlight searched mods',
  'settings.regroup-similars': 'Regroup similar results',

  'changelog.headline': "What's new: {title}",
  'changelog.details': 'See details',
  'changelog.hide': 'Hide',
  'changelog.dismiss': 'Dismiss',
} as const satisfies Record<string, string>;

export type MessageKey = keyof typeof en;
