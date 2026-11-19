import { Plus } from 'lucide-react'
import { formatMessage } from '../../i18n/context'
import { ItemStepper, ItemThumb, ItemValue, type ItemStepperSize } from './ItemCollectionParts'
import type { ItemGestureProps } from './useItemGestures'
import type { ItemCollectionItem as Item } from './types'
import type { ItemCollectionTexts } from './texts'
import type { ItemViewMode } from './viewModes'

/**
 * Cómo se pinta UN elemento en cada uno de los siete modos. Todos usan los mismos datos y las mismas acciones
 * (activar, quitar una, gestos); solo cambia la forma. El CSS la da por `[data-mode]` en la raíz.
 */
export function ItemCollectionItem({
  mode,
  item,
  texts,
  readOnly,
  gestures,
  onActivate,
  onDecrement,
}: {
  mode: ItemViewMode
  item: Item
  texts: ItemCollectionTexts
  readOnly: boolean
  gestures: ItemGestureProps
  onActivate: () => void
  onDecrement: () => void
}) {
  const active = (item.count ?? 0) > 0
  const main = {
    type: 'button' as const,
    'data-part': 'main',
    'data-item-id': item.id,
    'aria-disabled': readOnly || undefined,
    onClick: onActivate,
    ...gestures,
  }
  const li = { 'data-part': 'item', 'data-active': active ? '' : undefined, 'data-read-only': readOnly ? '' : undefined }
  const stepper = (size: ItemStepperSize) =>
    active ? (
      <ItemStepper item={item} size={size} texts={texts} onIncrement={onActivate} onDecrement={onDecrement} />
    ) : null
  const badge = item.badge ?? ''
  const notable = Boolean(badge) && item.badgeNotable === true

  if (mode === 'cards')
    return (
      <li {...li}>
        <button {...main}>
          <ItemThumb item={item} />
          <span data-part="title">{item.title}</span>
          <span data-part="meta">
            <ItemValue item={item} />
            {badge ? (
              <span data-part="badge" data-concealed={active ? '' : undefined} aria-hidden={active || undefined}>
                {badge}
              </span>
            ) : null}
          </span>
        </button>
        {stepper('dense')}
      </li>
    )

  if (mode === 'list')
    return (
      <li {...li}>
        <button {...main}>
          <span data-part="text">
            <span data-part="title">{item.title}</span>
            {item.subtitle ? <span data-part="subtitle">{item.subtitle}</span> : null}
          </span>
          <ItemValue item={item} />
        </button>
        {stepper('row')}
      </li>
    )

  if (mode === 'list-image')
    return (
      <li {...li}>
        <button {...main}>
          <ItemThumb item={item} />
          <span data-part="text">
            <span data-part="title">{item.title}</span>
            {badge ? <span data-part="badge-line">{badge}</span> : null}
          </span>
          <ItemValue item={item} />
        </button>
        {stepper('row')}
      </li>
    )

  if (mode === 'image-grid')
    return (
      <li {...li}>
        <button {...main}>
          <ItemThumb item={item} />
          <span data-part="scrim" aria-hidden="true" />
          <span data-part="caption">
            <span data-part="title">{item.title}</span>
            {notable ? <span data-part="badge-line">{badge}</span> : null}
          </span>
          <span data-part="value-pill">{item.valueNotice ?? item.value}</span>
        </button>
        {stepper('cell')}
      </li>
    )

  if (mode === 'named-grid')
    return (
      <li {...li}>
        <button {...main}>
          <span data-part="media">
            <ItemThumb item={item} />
          </span>
          <span data-part="title">{item.title}</span>
          <span data-part="meta">
            <ItemValue item={item} />
            {notable ? <span data-part="badge">{badge}</span> : null}
          </span>
        </button>
        {stepper('cell')}
      </li>
    )

  if (mode === 'dense')
    return (
      <li {...li}>
        <button {...main}>
          <span data-part="top">
            <ItemThumb item={item} />
            <ItemValue item={item} />
          </span>
          <span data-part="title">{item.title}</span>
          {notable ? <span data-part="badge-line">{badge}</span> : null}
        </button>
        {stepper('dense')}
      </li>
    )

  // large · fácil de leer: una columna (dos en un panel ancho), letra y botones grandes, alto contraste.
  return (
    <li {...li}>
      <button {...main}>
        <ItemThumb item={item} />
        <span data-part="text">
          <span data-part="title">{item.title}</span>
          <span data-part="meta">
            <ItemValue item={item} />
            {badge ? <span data-part="badge">{badge}</span> : null}
          </span>
        </span>
      </button>
      {active ? (
        stepper('large')
      ) : (
        <button
          type="button"
          data-part="add"
          aria-label={formatMessage(texts.increment, { title: item.title })}
          aria-disabled={readOnly || undefined}
          onClick={onActivate}
        >
          <Plus size={22} aria-hidden="true" />
          {texts.add}
        </button>
      )}
    </li>
  )
}
