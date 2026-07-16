// Russian catalogue. Keys mirror `en.ts`; a missing key is a type error.
// The formatter supports =0/=1/other only, so `other` uses the genitive-plural
// form that reads acceptably for the common case.

import type {MessageKey} from './en';

export const ru: Record<MessageKey, string> = {
  'item-results.pinnable.pin': 'Закрепить',
  'item-results.pinnable.unpin': 'Открепить',
  'item-results.maximum-sockets.warning': 'Макс. {maximum} гнёзд',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} =1 {1 похожий результат} other {# похожих результатов}}',

  'panel.title': 'Better Trading',
  'panel.toggle': 'Переключить Better Trading',
  'panel.language': 'Язык',
  'panel.tabs.bookmarks': 'Закладки',
  'panel.tabs.history': 'История',
  'panel.tabs.pinned': 'Закреплённые предметы',
  'panel.tabs.settings': 'Настройки',

  'bookmarks.new-folder': 'Новая папка',
  'bookmarks.collapse-all': 'Свернуть все',
  'bookmarks.folder-menu': 'Действия с папкой',
  'bookmarks.folder-name': 'Название папки',
  'bookmarks.trade-title': 'Название поиска',
  'bookmarks.save': 'Сохранить',
  'bookmarks.cancel': 'Отмена',
  'bookmarks.confirm': 'Подтвердить',
  'bookmarks.empty': 'Папок пока нет. Создайте папку, чтобы сохранять поиски.',
  'bookmarks.no-trades': 'В этой папке нет сохранённых поисков.',
  'bookmarks.save-here': 'Сохранить текущий поиск здесь',
  'bookmarks.rename': 'Переименовать',
  'bookmarks.archive': 'В архив',
  'bookmarks.unarchive': 'Из архива',
  'bookmarks.delete': 'Удалить',
  'bookmarks.open': 'Открыть поиск',
  'bookmarks.archived-badge': 'В архиве',
  'bookmarks.pick-icon': 'Выбрать значок',
  'bookmarks.clear-icon': 'Без значка',
  'bookmarks.move-up': 'Вверх',
  'bookmarks.move-down': 'Вниз',
  'bookmarks.trade-count':
    '{count, plural, =0 {нет поисков} =1 {1 поиск} other {# поисков}}',

  'bookmarks.export-folder': 'Экспорт / поделиться',
  'bookmarks.export.title': 'Код экспорта',
  'bookmarks.export.helper':
    'Этот код можно использовать для восстановления или отправки папки.',
  'bookmarks.export.copy': 'Копировать',
  'bookmarks.export.copied': 'Скопировано',
  'bookmarks.export.close': 'Закрыть',

  'bookmarks.import-folder': 'Импортировать папку',
  'bookmarks.import.label': 'Код импорта',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} =1 {(1 закладка)} other {(# закладок)}}',
  'bookmarks.import.invalid':
    'Введённый код недействителен, попробуйте другой.',

  'bookmarks.backup.title': 'Инструменты резервного копирования',
  'bookmarks.backup.save-file': 'Сохранить файл',
  'bookmarks.backup.restore-file': 'Восстановить из файла',
  'bookmarks.backup.restore-error': 'Не удалось восстановить резервную копию.',
  'bookmarks.backup.restore-success': 'Резервная копия восстановлена.',

  'history.empty': 'Пока нет посещённых поисков.',
  'history.clear': 'Очистить историю',
  'history.open': 'Открыть поиск',
  'history.untitled': '(поиск без названия)',

  'pinned-items.empty':
    'Предметы можно закрепить здесь, нажав кнопку «Закрепить» рядом с кнопкой «Whisper».',
  'pinned-items.warning':
    'Предметы остаются закреплёнными только пока они в текущих результатах. Изменение или обновление поиска сбрасывает закрепления.',
  'pinned-items.clear': 'Очистить закреплённые предметы',
  'pinned-items.unpin-item': 'Открепить',
  'pinned-items.scroll-to-item': 'Прокрутить к результату предмета',

  'settings.title': 'Активные улучшения результатов',
  'settings.equivalent-pricings': 'Эквивалентные цены (через poe.ninja)',
  'settings.maximum-sockets':
    'Предупреждение для брони, которую нельзя сделать на 6 гнёзд',
  'settings.highlight-stat-filters': 'Подсвечивать искомые моды',
  'settings.regroup-similars': 'Перегруппировать похожие результаты',

  'changelog.headline': 'Что нового: {title}',
  'changelog.details': 'Подробнее',
  'changelog.hide': 'Скрыть',
  'changelog.dismiss': 'Закрыть',
};
