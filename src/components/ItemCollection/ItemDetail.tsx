import { useRef, type PointerEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { formatMessage } from '../../i18n/context'
import { Button } from '../Button'
import { Dialog } from '../Dialog'
import { ItemThumb, ItemValue } from './ItemCollectionParts'
import { useItemCollectionTexts, type ItemCollectionTexts } from './texts'
import type { ItemCollectionItem } from './types'
import { canSwipeWith, swipeDirection } from './viewModes'

export interface ItemDetailProps<T extends ItemCollectionItem = ItemCollectionItem> {
  /** La lista que se está viendo, en su orden: ‹ › recorren esta lista (con vuelta). */
  items: T[]
  /** Id del elemento abierto; si no está en `items`, no se pinta nada. */
  activeId: string
  onChange: (id: string) => void
  onClose: () => void
  onActivate: (item: T) => void
  onDecrement: (item: T) => void
  /** Solo lectura: se ve todo, pero agregar y sumar quedan deshabilitados y se dice por qué. */
  readOnly?: boolean
  /** Párrafo opcional bajo el valor; sin texto no se pinta. */
  description?: string | null
  /** Contenido propio (filas de datos) bajo el valor. */
  renderDetail?: (item: T) => ReactNode
  texts?: Partial<ItemCollectionTexts>
}

/**
 * ItemDetail headless — detalle de un elemento en un Dialog (el listado lo abre al mantener presionado o con clic
 * derecho): imagen grande, título, valor, el contenido propio que dé `renderDetail`, `− N +` o el botón de agregar,
 * y ‹ › para ir al anterior o siguiente sin cerrar (también deslizando la imagen con dedo o lápiz, o con las
 * flechas del teclado). Abrirlo no activa nada.
 *
 * Contrato (dentro de `Dialog`):
 *   [data-sk="item-detail"]   [data-item-id]  contenido del cuerpo
 *   [data-part="media"]       caja de la imagen (con los botones ‹ › y la posición)
 *   [data-part="thumb"]       imagen o recuadro con la inicial
 *   [data-part="previous"] [data-part="next"]  botones ‹ ›
 *   [data-part="position"]    «2 de 5» (aria-live)
 *   [data-part="info"]        columna de datos
 *   [data-part="value"] [data-part="badge"]  valor y etiqueta
 *   [data-part="description"] párrafo opcional
 *   [data-part="read-only"]   aviso de solo lectura (role=status)
 *   [data-part="actions"]     acciones
 *   [data-part="add"]         botón de agregar (sin unidades)
 *   [data-part="stepper"] [data-part="decrement"] [data-part="count"] [data-part="increment"]  (con unidades)
 *   [data-part="done"]        botón «Listo»
 */
export function ItemDetail<T extends ItemCollectionItem = ItemCollectionItem>({
  items,
  activeId,
  onChange,
  onClose,
  onActivate,
  onDecrement,
  readOnly = false,
  description,
  renderDetail,
  texts,
}: ItemDetailProps<T>) {
  const t = useItemCollectionTexts(texts)
  const index = items.findIndex((i) => i.id === activeId)
  const item = index >= 0 ? items[index] : undefined
  const startX = useRef<number | null>(null)
  if (!item) return null

  const total = items.length
  const go = (delta: number) => {
    if (total < 2) return
    onChange(items[(index + delta + total) % total]!.id)
  }
  const count = item.count ?? 0
  const text = description?.trim() ?? ''
  const onDown = (e: PointerEvent<HTMLElement>) => {
    startX.current = canSwipeWith(e.pointerType) ? e.clientX : null
  }
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const x = startX.current
    startX.current = null
    if (x === null) return
    const s = swipeDirection(e.clientX - x, 0)
    if (s !== 0) go(s > 0 ? -1 : 1)
  }

  return (
    <Dialog open onClose={onClose} size="lg">
      <Dialog.Header>
        <Dialog.Title>{item.title}</Dialog.Title>
        <Dialog.Close aria-label={t.detailClose} />
      </Dialog.Header>
      <Dialog.Body>
        <div
          data-sk="item-detail"
          data-item-id={item.id}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') go(-1)
            else if (e.key === 'ArrowRight') go(1)
          }}
        >
          <div
            data-part="media"
            onPointerDown={onDown}
            onPointerUp={onUp}
            onPointerCancel={() => {
              startX.current = null
            }}
          >
            <ItemThumb item={item} />
            {total > 1 ? (
              <>
                <button type="button" data-part="previous" aria-label={t.detailPrevious} onClick={() => go(-1)}>
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button type="button" data-part="next" aria-label={t.detailNext} onClick={() => go(1)}>
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
                <span data-part="position" aria-live="polite">
                  {formatMessage(t.detailPosition, { n: index + 1, total })}
                </span>
              </>
            ) : null}
          </div>

          <div data-part="info">
            <div data-part="headline">
              <ItemValue item={item} />
              {item.badge ? <span data-part="badge">{item.badge}</span> : null}
            </div>
            {text ? <p data-part="description">{text}</p> : null}
            {renderDetail?.(item)}

            {readOnly ? (
              <p data-part="read-only" role="status">
                {t.detailReadOnly}
              </p>
            ) : null}
            {count === 0 ? (
              <Button data-part="add" size="lg" disabled={readOnly} onClick={() => onActivate(item)}>
                {t.detailAdd}
              </Button>
            ) : (
              <div data-part="actions">
                <span data-part="stepper" data-size="detail">
                  <button
                    type="button"
                    data-part="decrement"
                    aria-label={formatMessage(t.decrement, { title: item.title })}
                    onClick={() => onDecrement(item)}
                  >
                    <Minus size={22} aria-hidden="true" />
                  </button>
                  <span
                    data-part="count"
                    role="status"
                    aria-label={formatMessage(t.countLabel, { title: item.title, count })}
                  >
                    {count}
                  </span>
                  <button
                    type="button"
                    data-part="increment"
                    aria-label={formatMessage(t.increment, { title: item.title })}
                    disabled={readOnly}
                    onClick={() => onActivate(item)}
                  >
                    <Plus size={22} aria-hidden="true" />
                  </button>
                </span>
                <Button data-part="done" variant="outlined" onClick={onClose}>
                  {t.detailDone}
                </Button>
              </div>
            )}
          </div>
        </div>
      </Dialog.Body>
    </Dialog>
  )
}
