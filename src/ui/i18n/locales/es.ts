// Spanish catalogue. Keys mirror `en.ts`; a missing key is a type error.

import type {MessageKey} from './en';

export const es: Record<MessageKey, string> = {
  'item-results.pinnable.pin': 'Fijar',
  'item-results.pinnable.unpin': 'Desfijar',
  'item-results.maximum-sockets.warning': 'Máx. {maximum} engarces',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} =1 {1 resultado similar} other {# resultados similares}}',

  'panel.title': 'Better Trading',
  'panel.toggle': 'Alternar Better Trading',
  'panel.language': 'Idioma',
  'panel.tabs.bookmarks': 'Favoritos',
  'panel.tabs.history': 'Historial',
  'panel.tabs.pinned': 'Objetos fijados',
  'panel.tabs.settings': 'Ajustes',

  'bookmarks.new-folder': 'Nueva carpeta',
  'bookmarks.collapse-all': 'Contraer todo',
  'bookmarks.folder-menu': 'Acciones de la carpeta',
  'bookmarks.folder-name': 'Nombre de la carpeta',
  'bookmarks.trade-title': 'Título de la búsqueda',
  'bookmarks.save': 'Guardar',
  'bookmarks.cancel': 'Cancelar',
  'bookmarks.confirm': 'Confirmar',
  'bookmarks.empty':
    'Aún no hay carpetas. Crea una para empezar a guardar búsquedas.',
  'bookmarks.no-trades': 'No hay búsquedas guardadas en esta carpeta.',
  'bookmarks.save-here': 'Guardar la búsqueda actual aquí',
  'bookmarks.rename': 'Renombrar',
  'bookmarks.archive': 'Archivar',
  'bookmarks.unarchive': 'Desarchivar',
  'bookmarks.delete': 'Eliminar',
  'bookmarks.open': 'Abrir búsqueda',
  'bookmarks.archived-badge': 'Archivada',
  'bookmarks.pick-icon': 'Elegir un icono',
  'bookmarks.clear-icon': 'Sin icono',
  'bookmarks.move-up': 'Subir',
  'bookmarks.move-down': 'Bajar',
  'bookmarks.trade-count':
    '{count, plural, =0 {sin búsquedas} =1 {1 búsqueda} other {# búsquedas}}',

  'bookmarks.export-folder': 'Exportar / compartir',
  'bookmarks.export.title': 'Código de exportación',
  'bookmarks.export.helper':
    'Este código sirve para restaurar o compartir esta carpeta.',
  'bookmarks.export.copy': 'Copiar',
  'bookmarks.export.copied': 'Copiado',
  'bookmarks.export.close': 'Cerrar',

  'bookmarks.import-folder': 'Importar carpeta',
  'bookmarks.import.label': 'Código de importación',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} =1 {(1 favorito)} other {(# favoritos)}}',
  'bookmarks.import.invalid':
    'El código introducido parece no ser válido, prueba con otro.',

  'bookmarks.backup.title': 'Herramientas de copia de seguridad',
  'bookmarks.backup.save-file': 'Guardar archivo',
  'bookmarks.backup.restore-file': 'Restaurar desde archivo',
  'bookmarks.backup.restore-error': 'La restauración de la copia ha fallado.',
  'bookmarks.backup.restore-success': 'Copia de seguridad restaurada.',

  'history.empty': 'Aún no hay búsquedas visitadas.',
  'history.clear': 'Borrar historial',
  'history.open': 'Abrir búsqueda',
  'history.untitled': '(búsqueda sin título)',

  'pinned-items.empty':
    'Puedes fijar objetos aquí pulsando el botón "Fijar" junto al botón "Whisper".',
  'pinned-items.warning':
    'Los objetos permanecen fijados solo mientras estén en los resultados actuales. Cambiar o actualizar la búsqueda reinicia las fijaciones.',
  'pinned-items.clear': 'Borrar objetos fijados',
  'pinned-items.unpin-item': 'Desfijar',
  'pinned-items.scroll-to-item': 'Ir al resultado del objeto',

  'settings.title': 'Mejoras de resultados activas',
  'settings.equivalent-pricings': 'Precios equivalentes (con poe.ninja)',
  'settings.maximum-sockets':
    'Aviso para armaduras que no pueden tener 6 engarces',
  'settings.highlight-stat-filters': 'Resaltar mods buscados',
  'settings.regroup-similars': 'Reagrupar resultados similares',

  'changelog.headline': 'Novedades: {title}',
  'changelog.details': 'Ver detalles',
  'changelog.hide': 'Ocultar',
  'changelog.dismiss': 'Descartar',
};
