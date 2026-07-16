// Brazilian Portuguese catalogue. Keys mirror `en.ts` (the source of truth);
// the `Record<MessageKey, string>` annotation makes a missing key a type error.
// "Better Trading" is the product name and stays untranslated; "poe.ninja" is a
// third-party service name.

import type {MessageKey} from './en';

export const ptBR: Record<MessageKey, string> = {
  'item-results.pinnable.pin': 'Fixar',
  'item-results.pinnable.unpin': 'Desafixar',
  'item-results.maximum-sockets.warning': 'Máx. {maximum} slots',
  'item-results.regroup-similars.button':
    '{count, plural, =0 {} =1 {1 resultado similar} other {# resultados similares}}',

  'panel.title': 'Better Trading',
  'panel.toggle': 'Alternar Better Trading',
  'panel.language': 'Idioma',
  'panel.tabs.bookmarks': 'Favoritos',
  'panel.tabs.history': 'Histórico',
  'panel.tabs.pinned': 'Itens fixados',
  'panel.tabs.settings': 'Configurações',

  'bookmarks.new-folder': 'Nova pasta',
  'bookmarks.collapse-all': 'Recolher tudo',
  'bookmarks.folder-menu': 'Ações da pasta',
  'bookmarks.folder-name': 'Nome da pasta',
  'bookmarks.trade-title': 'Título da busca',
  'bookmarks.save': 'Salvar',
  'bookmarks.cancel': 'Cancelar',
  'bookmarks.confirm': 'Confirmar',
  'bookmarks.empty':
    'Nenhuma pasta ainda. Crie uma para começar a salvar buscas.',
  'bookmarks.no-trades': 'Nenhuma busca salva nesta pasta.',
  'bookmarks.save-here': 'Salvar busca atual aqui',
  'bookmarks.rename': 'Renomear',
  'bookmarks.archive': 'Arquivar',
  'bookmarks.unarchive': 'Desarquivar',
  'bookmarks.delete': 'Excluir',
  'bookmarks.open': 'Abrir busca',
  'bookmarks.archived-badge': 'Arquivada',
  'bookmarks.pick-icon': 'Escolher um ícone',
  'bookmarks.clear-icon': 'Sem ícone',
  'bookmarks.move-up': 'Mover para cima',
  'bookmarks.move-down': 'Mover para baixo',
  'bookmarks.trade-count':
    '{count, plural, =0 {nenhuma busca} =1 {1 busca} other {# buscas}}',

  'bookmarks.export-folder': 'Exportar / compartilhar',
  'bookmarks.export.title': 'Código de exportação',
  'bookmarks.export.helper':
    'Este código pode ser usado para restaurar ou compartilhar esta pasta.',
  'bookmarks.export.copy': 'Copiar',
  'bookmarks.export.copied': 'Copiado',
  'bookmarks.export.close': 'Fechar',

  'bookmarks.import-folder': 'Importar pasta',
  'bookmarks.import.label': 'Código de importação',
  'bookmarks.import.preview':
    '{name} {count, plural, =0 {} =1 {(1 favorito)} other {(# favoritos)}}',
  'bookmarks.import.invalid': 'O código inserido parece inválido, tente outro.',

  'bookmarks.backup.title': 'Ferramentas de backup',
  'bookmarks.backup.save-file': 'Salvar arquivo',
  'bookmarks.backup.restore-file': 'Restaurar de arquivo',
  'bookmarks.backup.restore-error': 'A restauração do backup falhou.',
  'bookmarks.backup.restore-success': 'Backup restaurado.',

  'history.empty': 'Nenhuma busca visitada ainda.',
  'history.clear': 'Limpar histórico',
  'history.open': 'Abrir busca',
  'history.untitled': '(busca sem título)',

  'pinned-items.empty':
    'Itens podem ser fixados aqui clicando no botão "Fixar" perto do botão "Whisper".',
  'pinned-items.warning':
    'Os itens permanecem fixados apenas enquanto estão nos resultados atuais. Mudar ou atualizar a busca redefine as fixações.',
  'pinned-items.clear': 'Limpar itens fixados',
  'pinned-items.unpin-item': 'Desafixar',
  'pinned-items.scroll-to-item': 'Ir até o resultado do item',

  'settings.title': 'Melhorias de resultados ativas',
  'settings.equivalent-pricings': 'Preços equivalentes (via poe.ninja)',
  'settings.maximum-sockets': 'Aviso para armaduras que não podem ter 6 slots',
  'settings.highlight-stat-filters': 'Destacar mods buscados',
  'settings.regroup-similars': 'Reagrupar resultados similares',

  'changelog.headline': 'Novidades: {title}',
  'changelog.details': 'Ver detalhes',
  'changelog.hide': 'Ocultar',
  'changelog.dismiss': 'Dispensar',
};
