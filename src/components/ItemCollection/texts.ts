import { useMemo } from 'react'
import { useSkinkitMessages } from '../../i18n/context'
import type { SkinkitMessages } from '../../i18n/types'
import type { ItemViewMode } from './viewModes'

/** Textos del listado con modos de vista (diccionario `itemCollection`). Cada instancia puede pisar los que quiera. */
export type ItemCollectionTexts = SkinkitMessages['itemCollection']

/** Diccionario del idioma (más lo que dé `SkinkitProvider messages`) con los textos de la instancia encima. */
export function useItemCollectionTexts(overrides?: Partial<ItemCollectionTexts>): ItemCollectionTexts {
  const base = useSkinkitMessages().itemCollection
  return useMemo(() => (overrides ? { ...base, ...overrides } : base), [base, overrides])
}

/** Nombre y línea de ayuda de un modo, según los textos. */
export function modeTexts(t: ItemCollectionTexts, mode: ItemViewMode): { name: string; help: string } {
  switch (mode) {
    case 'cards':
      return { name: t.modeCards, help: t.modeCardsHelp }
    case 'list':
      return { name: t.modeList, help: t.modeListHelp }
    case 'list-image':
      return { name: t.modeListImage, help: t.modeListImageHelp }
    case 'image-grid':
      return { name: t.modeImageGrid, help: t.modeImageGridHelp }
    case 'named-grid':
      return { name: t.modeNamedGrid, help: t.modeNamedGridHelp }
    case 'dense':
      return { name: t.modeDense, help: t.modeDenseHelp }
    case 'large':
      return { name: t.modeLarge, help: t.modeLargeHelp }
  }
}
