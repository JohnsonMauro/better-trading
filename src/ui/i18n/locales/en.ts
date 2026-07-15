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
  'panel.tabs.bookmarks': 'Bookmarks',
  'panel.tabs.history': 'History',
  'panel.tabs.pinned': 'Pinned Items',
  'panel.tabs.settings': 'Settings',

  'bookmarks.new-folder': 'New folder',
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
  'bookmarks.trade-count':
    '{count, plural, =0 {no searches} =1 {1 search} other {# searches}}',

  'history.empty': 'No visited searches yet.',
  'history.clear': 'Clear history',
  'history.open': 'Open search',
  'history.untitled': '(untitled search)',

  'changelog.headline': "What's new: {title}",
  'changelog.details': 'See details',
  'changelog.hide': 'Hide',
  'changelog.dismiss': 'Dismiss',
} as const satisfies Record<string, string>;

export type MessageKey = keyof typeof en;
