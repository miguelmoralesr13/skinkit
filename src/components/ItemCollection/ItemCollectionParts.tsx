import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { formatMessage } from '../../i18n/context'
import type { ItemCollectionItem } from './types'
import type { ItemCollectionTexts } from './texts'
import { placeholderInitial, placeholderTone } from './viewModes'

/** Imagen del elemento o, si no tiene (o no baja, p. ej. sin conexión), el recuadro de color con la inicial. Nunca un hueco. */
export function ItemThumb({ item }: { item: Pick<ItemCollectionItem, 'image' | 'title'> }) {
  const [failed, setFailed] = useState<string | null>(null)
  const url = item.image
  if (url && failed !== url)
    return (
      <img
        data-part="thumb"
        src={url}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => setFailed(url)}
      />
    )
  return (
    <span data-part="thumb" data-placeholder="" data-tone={placeholderTone(item.title)} aria-hidden="true">
      {placeholderInitial(item.title)}
    </span>
  )
}

/** El valor del elemento: el aviso («Sin precio») en color de aviso, o el valor con el anterior tachado debajo. */
export function ItemValue({ item }: { item: ItemCollectionItem }) {
  const notice = Boolean(item.valueNotice)
  return (
    <span data-part="value">
      <span data-part="value-text" data-notice={notice ? '' : undefined}>
        {notice ? item.valueNotice : item.value}
      </span>
      {item.previousValue && !notice ? <span data-part="value-previous">{item.previousValue}</span> : null}
    </span>
  )
}

export type ItemStepperSize = 'row' | 'cell' | 'dense' | 'large'
const ICON_SIZE: Record<ItemStepperSize, number> = { row: 16, cell: 14, dense: 12, large: 24 }

/** El `− N +` de un elemento que ya tiene unidades. */
export function ItemStepper({
  item,
  size,
  texts,
  onIncrement,
  onDecrement,
}: {
  item: ItemCollectionItem
  size: ItemStepperSize
  texts: ItemCollectionTexts
  onIncrement: () => void
  onDecrement: () => void
}) {
  const icon = ICON_SIZE[size]
  const count = item.count ?? 0
  return (
    <span
      data-part="stepper"
      data-size={size}
      role="group"
      aria-label={formatMessage(texts.countLabel, { title: item.title, count })}
    >
      <button
        type="button"
        data-part="decrement"
        aria-label={formatMessage(texts.decrement, { title: item.title })}
        onClick={onDecrement}
      >
        <Minus size={icon} aria-hidden="true" />
      </button>
      <span data-part="count">{count}</span>
      <button
        type="button"
        data-part="increment"
        aria-label={formatMessage(texts.increment, { title: item.title })}
        onClick={onIncrement}
      >
        <Plus size={icon} aria-hidden="true" />
      </button>
    </span>
  )
}
