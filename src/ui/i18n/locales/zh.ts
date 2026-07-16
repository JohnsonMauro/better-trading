// Simplified Chinese catalogue. Keys mirror `en.ts`; a missing key is a type
// error. Chinese has no grammatical plural, so plural branches read naturally
// for any count.

import type {MessageKey} from './en';

export const zh: Record<MessageKey, string> = {
  'item-results.pinnable.pin': '固定',
  'item-results.pinnable.unpin': '取消固定',
  'item-results.maximum-sockets.warning': '最多 {maximum} 个插槽',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} other {# 个相似结果}}',

  'panel.title': 'Better Trading',
  'panel.toggle': '切换 Better Trading',
  'panel.language': '语言',
  'panel.tabs.bookmarks': '收藏',
  'panel.tabs.history': '历史',
  'panel.tabs.pinned': '已固定物品',
  'panel.tabs.settings': '设置',

  'bookmarks.new-folder': '新建文件夹',
  'bookmarks.collapse-all': '全部折叠',
  'bookmarks.folder-menu': '文件夹操作',
  'bookmarks.folder-name': '文件夹名称',
  'bookmarks.trade-title': '搜索标题',
  'bookmarks.save': '保存',
  'bookmarks.cancel': '取消',
  'bookmarks.confirm': '确认',
  'bookmarks.empty': '还没有文件夹。创建一个以开始保存搜索。',
  'bookmarks.no-trades': '此文件夹中没有已保存的搜索。',
  'bookmarks.save-here': '将当前搜索保存到此处',
  'bookmarks.rename': '重命名',
  'bookmarks.archive': '归档',
  'bookmarks.unarchive': '取消归档',
  'bookmarks.delete': '删除',
  'bookmarks.open': '打开搜索',
  'bookmarks.archived-badge': '已归档',
  'bookmarks.pick-icon': '选择图标',
  'bookmarks.clear-icon': '无图标',
  'bookmarks.move-up': '上移',
  'bookmarks.move-down': '下移',
  'bookmarks.trade-count': '{count, plural, =0 {无搜索} other {# 个搜索}}',

  'bookmarks.export-folder': '导出 / 分享',
  'bookmarks.export.title': '导出代码',
  'bookmarks.export.helper': '此代码可用于恢复或分享此文件夹。',
  'bookmarks.export.copy': '复制',
  'bookmarks.export.copied': '已复制',
  'bookmarks.export.close': '关闭',

  'bookmarks.import-folder': '导入文件夹',
  'bookmarks.import.label': '导入代码',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} other {(# 个收藏)}}',
  'bookmarks.import.invalid': '输入的代码似乎无效，请尝试其他代码。',

  'bookmarks.backup.title': '备份工具',
  'bookmarks.backup.save-file': '保存文件',
  'bookmarks.backup.restore-file': '从文件恢复',
  'bookmarks.backup.restore-error': '备份恢复失败。',
  'bookmarks.backup.restore-success': '备份已恢复。',

  'history.empty': '还没有访问过的搜索。',
  'history.clear': '清除历史',
  'history.open': '打开搜索',
  'history.untitled': '（无标题搜索）',

  'pinned-items.empty':
    '点击“Whisper”按钮旁边的“固定”按钮，即可将物品固定到此处。',
  'pinned-items.warning':
    '物品仅在当前结果中时保持固定。更改或刷新搜索会重置固定。',
  'pinned-items.clear': '清除已固定物品',
  'pinned-items.unpin-item': '取消固定',
  'pinned-items.scroll-to-item': '滚动到该物品结果',

  'settings.title': '已启用的结果增强',
  'settings.equivalent-pricings': '等值定价（由 poe.ninja 提供）',
  'settings.maximum-sockets': '对无法开出 6 插槽的护甲发出警告',
  'settings.highlight-stat-filters': '高亮搜索的词缀',
  'settings.regroup-similars': '重新分组相似结果',

  'changelog.headline': '新功能：{title}',
  'changelog.details': '查看详情',
  'changelog.hide': '隐藏',
  'changelog.dismiss': '忽略',
};
