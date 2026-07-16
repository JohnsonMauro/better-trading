// Japanese catalogue. Keys mirror `en.ts`; a missing key is a type error.
// Japanese has no grammatical plural, so plural branches read naturally for any
// count.

import type {MessageKey} from './en';

export const ja: Record<MessageKey, string> = {
  'item-results.pinnable.pin': 'ピン留め',
  'item-results.pinnable.unpin': 'ピン留め解除',
  'item-results.maximum-sockets.warning': '最大 {maximum} ソケット',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} other {類似の結果 # 件}}',

  'panel.title': 'Better Trading',
  'panel.toggle': 'Better Trading を切り替え',
  'panel.language': '言語',
  'panel.tabs.bookmarks': 'ブックマーク',
  'panel.tabs.history': '履歴',
  'panel.tabs.pinned': 'ピン留めアイテム',
  'panel.tabs.settings': '設定',

  'bookmarks.new-folder': '新しいフォルダ',
  'bookmarks.collapse-all': 'すべて折りたたむ',
  'bookmarks.folder-menu': 'フォルダ操作',
  'bookmarks.folder-name': 'フォルダ名',
  'bookmarks.trade-title': '検索タイトル',
  'bookmarks.save': '保存',
  'bookmarks.cancel': 'キャンセル',
  'bookmarks.confirm': '確認',
  'bookmarks.empty':
    'フォルダがまだありません。作成して検索の保存を始めましょう。',
  'bookmarks.no-trades': 'このフォルダに保存された検索はありません。',
  'bookmarks.save-here': '現在の検索をここに保存',
  'bookmarks.rename': '名前を変更',
  'bookmarks.archive': 'アーカイブ',
  'bookmarks.unarchive': 'アーカイブ解除',
  'bookmarks.delete': '削除',
  'bookmarks.open': '検索を開く',
  'bookmarks.archived-badge': 'アーカイブ済み',
  'bookmarks.pick-icon': 'アイコンを選択',
  'bookmarks.clear-icon': 'アイコンなし',
  'bookmarks.move-up': '上へ移動',
  'bookmarks.move-down': '下へ移動',
  'bookmarks.trade-count': '{count, plural, =0 {検索なし} other {# 件の検索}}',

  'bookmarks.export-folder': 'エクスポート / 共有',
  'bookmarks.export.title': 'エクスポートコード',
  'bookmarks.export.helper': 'このコードでフォルダを復元または共有できます。',
  'bookmarks.export.copy': 'コピー',
  'bookmarks.export.copied': 'コピーしました',
  'bookmarks.export.close': '閉じる',

  'bookmarks.import-folder': 'フォルダをインポート',
  'bookmarks.import.label': 'インポートコード',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} other {(ブックマーク # 件)}}',
  'bookmarks.import.invalid':
    '入力されたコードは無効なようです。別のコードをお試しください。',

  'bookmarks.backup.title': 'バックアップツール',
  'bookmarks.backup.save-file': 'ファイルを保存',
  'bookmarks.backup.restore-file': 'ファイルから復元',
  'bookmarks.backup.restore-error': 'バックアップの復元に失敗しました。',
  'bookmarks.backup.restore-success': 'バックアップを復元しました。',

  'history.empty': 'まだ閲覧した検索はありません。',
  'history.clear': '履歴を消去',
  'history.open': '検索を開く',
  'history.untitled': '（無題の検索）',

  'pinned-items.empty':
    '「Whisper」ボタンの近くにある「ピン留め」ボタンをクリックすると、ここにアイテムをピン留めできます。',
  'pinned-items.warning':
    'アイテムは現在の結果内にある間のみピン留めされます。検索の変更や更新でピンはリセットされます。',
  'pinned-items.clear': 'ピン留めアイテムを消去',
  'pinned-items.unpin-item': 'ピン留め解除',
  'pinned-items.scroll-to-item': 'アイテムの結果までスクロール',

  'settings.title': '有効な結果強化',
  'settings.equivalent-pricings': '等価価格（poe.ninja 提供）',
  'settings.maximum-sockets': '6 ソケットにできない防具への警告',
  'settings.highlight-stat-filters': '検索した Mod をハイライト',
  'settings.regroup-similars': '類似の結果を再グループ化',

  'changelog.headline': '新着情報：{title}',
  'changelog.details': '詳細を見る',
  'changelog.hide': '非表示',
  'changelog.dismiss': '閉じる',
};
