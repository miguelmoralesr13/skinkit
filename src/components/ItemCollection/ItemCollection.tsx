import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ForwardedRef,
  type HTMLAttributes,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { Hand, X } from 'lucide-react'
import { cx } from '../../lib/cx'
import { formatMessage } from '../../i18n/context'
import { useControllable } from '../../lib/useControllable'
import { Banner } from '../Banner'
import { Button } from '../Button'
import { Skeleton } from '../Skeleton'
import { ItemCollectionItem as ItemView } from './ItemCollectionItem'
import { ItemDetail } from './ItemDetail'
import { ItemViewSelector } from './ItemViewSelector'
import { useItemCollectionTexts, type ItemCollectionTexts } from './texts'
import type { ItemCollectionItem } from './types'
import { useItemGestures } from './useItemGestures'
import {
  DEFAULT_ITEM_VIEW_MODE,
  ITEM_VIEW_MODES,
  isRowMode,
  itemViewColumns,
  swipeOffset,
  type ItemViewMode,
} from './viewModes'

/** Cuánto dura el aviso breve «+1 · nombre» / «−1 · nombre». */
const NOTICE_MS = 1600

/** Ancho útil del contenedor, medido (y vigilado). `0` hasta medirse: `itemViewColumns` supone un ancho razonable. */
function useWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setWidth(el.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return width
}

export interface ItemCollectionProps<T extends ItemCollectionItem = ItemCollectionItem>
  extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onChange'> {
  /** Los elementos ya listos para pintar. `undefined` = cargando (esqueleto con la forma del modo). */
  items: T[] | undefined
  /** Modo de vista (controlado). */
  mode?: ItemViewMode
  /** Modo inicial (no controlado). Default `cards`. */
  defaultMode?: ItemViewMode
  onModeChange?: (mode: ItemViewMode) => void
  /** Modos que ofrece el selector (por omisión los siete). */
  modes?: readonly ItemViewMode[]
  /** Título de la sección y de la región (default según `locale`). */
  label?: string
  /** Textos propios de esta instancia (pisan al diccionario y a `SkinkitProvider messages`). */
  texts?: Partial<ItemCollectionTexts>
  /**
   * Tocar, el «+» o deslizar a la derecha. `quantity` es cuántas unidades suma: `1` casi
   * siempre; un deslizamiento largo sobre un elemento con `directActivation` suma varias (`swipeQuantity`).
   */
  onActivate: (item: T, quantity?: number) => void
  /**
   * El «−» o deslizar a la izquierda (solo con unidades ya agregadas). `quantity` es cuántas quita: `1` con el «−»;
   * un deslizamiento largo quita varias, sin pasar de las que ya hay (`item.count`).
   */
  onDecrement: (item: T, quantity?: number) => void
  /** Se mostró la previa de un elemento (aviso; la previa la pinta este componente y se quita sola al soltar). */
  onDetailOpen?: (item: T) => void
  /** Contenido propio (filas de datos) de la previa, bajo el valor. Solo para leer: la previa no recibe toques. */
  renderDetail?: (item: T) => ReactNode
  /** Párrafo opcional de la previa; sin texto no se pinta. */
  getDescription?: (item: T) => string | null | undefined
  /** Solo lectura (sin permiso para modificar): se ve todo, pero activar/quitar no llaman a los callbacks y avisan. */
  readOnly?: boolean
  /** Aviso fijo de solo lectura arriba de la lista. */
  readOnlyBanner?: ReactNode
  /** Chip «Sin conexión» junto al título. */
  offline?: boolean
  /** Tira de ayuda descartable (la que explica los gestos). */
  help?: { text: ReactNode; onClose: () => void }
  /** Lo que se pinta cuando no hay elementos (con su guía). `null` = nada; sin la prop, un texto por omisión. */
  empty?: ReactNode
  /** Error de carga: texto (o `true` para el mensaje por omisión) en lugar de la lista. */
  error?: string | boolean
  /** Con `error`, muestra «Reintentar» y lo invoca. */
  onRetry?: () => void
  /** Hay más elementos que traer («Ver más»). */
  hasMore?: boolean
  onShowMore?: () => void
}

/**
 * ItemCollection headless — listado de elementos con siete modos de vista (cards, list, list-image, image-grid,
 * named-grid, dense y large), selector «Vista», previa flotante mientras se mantiene presionado un elemento (o el
 * botón derecho del ratón) y deslizar para sumar o restar. Genérico: no sabe de qué son los elementos ni de permisos; recibe `ItemCollectionItem` ya
 * listos, los textos por `texts`/`messages` y avisa por callbacks.
 *
 * La previa (`ItemDetail`) NO es un modal: aparece al mantener ~450 ms (con dedo, lápiz o ratón) o al presionar el
 * botón derecho, se ve mientras sigue presionado y se quita al soltar o cancelar (también si el dedo arrastra de
 * lado). No tiene botones, ni fondo oscuro, ni toma el foco: el elemento conserva el gesto. Agregar es tocar,
 * deslizar o el «+»; con teclado, Enter o Espacio sobre el elemento, y la tecla de menú o Shift+F10 muestra la
 * previa hasta pulsar otra tecla o perder el foco.
 *
 * Estados: cargando (`items === undefined`, esqueleto con la forma del modo), vacío (`empty`), error (`error` +
 * `onRetry`), sin conexión (`offline`) y solo lectura (`readOnly`, con aviso y sin llamar a los callbacks).
 * Un «no puede ni verlo» (sin permiso) lo resuelve la app antes de montar el listado.
 *
 * Contrato:
 *   [data-sk="item-collection"]   [data-mode]  raíz (<section>)
 *   [data-part="header"]          título (label) + chip sin conexión + selector de vista
 *   [data-part="label"] [data-part="offline"]
 *   [data-part="help"]            tira de ayuda · [data-part="help-close"]
 *   [data-part="body"]            envoltura que se mide
 *   [data-part="list"]            <ul> · [data-columns]
 *   [data-part="item"]            <li> · [data-active] [data-read-only] · [data-swiping] [data-direction=1|-1] mientras se desliza
 *   [data-part="swipe-badge"]     insignia «+N» / «−N» sobre el elemento que se desliza (aria-hidden; solo mientras se arrastra)
 *   [data-part="main"]            botón principal del elemento · [data-item-id]
 *   [data-part="thumb"]           imagen o recuadro [data-placeholder] [data-tone] con la inicial
 *   [data-part="title"] [data-part="subtitle"] [data-part="meta"] [data-part="badge"]
 *   [data-part="value"]           [data-part="value-text"][data-notice] [data-part="value-previous"]
 *   [data-part="stepper"]         [data-size] con decrement · count · increment
 *   [data-part="add"]             botón grande del modo large
 *   [data-part="skeleton"] [data-part="skeleton-item"]   cargando
 *   [data-part="error"] [data-part="retry"] [data-part="empty"]
 *   [data-part="more"]            «Ver más»
 *   [data-part="notice"]          aviso «+N · título» / «−N · título» (aria-live): en vivo al deslizar y como confirmación
 */
function ItemCollectionInner<T extends ItemCollectionItem>(
  {
    items,
    mode: modeProp,
    defaultMode = DEFAULT_ITEM_VIEW_MODE,
    onModeChange,
    modes = ITEM_VIEW_MODES,
    label,
    texts: textOverrides,
    onActivate,
    onDecrement,
    onDetailOpen,
    renderDetail,
    getDescription,
    readOnly = false,
    readOnlyBanner,
    offline = false,
    help,
    empty,
    error,
    onRetry,
    hasMore = false,
    onShowMore,
    className,
    ...rest
  }: ItemCollectionProps<T>,
  ref: ForwardedRef<HTMLElement>,
) {
  const t = useItemCollectionTexts(textOverrides)
  const [mode, setMode] = useControllable<ItemViewMode>(modeProp, defaultMode, onModeChange)
  /** Elemento cuya previa se ve ahora (mientras dure el gesto). */
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  /** Deslizamiento en curso (lo que muestra la insignia del elemento). */
  const [swipeLive, setSwipeLive] = useState<{ id: string; direction: 1 | -1; quantity: number } | null>(null)
  /** El aviso que se ve ahora es el del arrastre en vivo (sin temporizador). */
  const liveNotice = useRef(false)
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const body = useRef<HTMLDivElement>(null)
  const width = useWidth(body)
  const title = label ?? t.label

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current)
    },
    [],
  )
  const announce = (text: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current)
    liveNotice.current = false
    setNotice(text)
    noticeTimer.current = setTimeout(() => setNotice(''), NOTICE_MS)
  }

  const list = items ?? []
  const find = (id: string) => list.find((x) => x.id === id)
  const activate = (i: T, quantity = 1) => {
    if (readOnly) return announce(t.readOnly)
    onActivate(i, quantity)
  }
  const decrement = (i: T, quantity = 1) => {
    if (readOnly) return announce(t.readOnly)
    onDecrement(i, quantity)
  }
  /** Cuánto vale hoy un deslizamiento de `quantity` en esa dirección para ese elemento (`0` = no hace nada). */
  const swipeEffect = (i: T, direction: 1 | -1, quantity: number) =>
    direction === 1 ? (i.directActivation ? quantity : 0) : Math.min(quantity, i.count ?? 0)
  const setOffset = (id: string, dx: number) => {
    const main = Array.from(body.current?.querySelectorAll<HTMLElement>('[data-part="main"]') ?? []).find(
      (m) => m.dataset.itemId === id,
    )
    const li = main?.closest<HTMLElement>('li')
    if (!li) return
    if (dx === 0) li.style.removeProperty('--sk-item-collection-swipe-x')
    else li.style.setProperty('--sk-item-collection-swipe-x', `${swipeOffset(dx)}px`)
  }
  const gesturesOf = useItemGestures({
    onHold: (id) => {
      setPreviewId(id)
      const i = find(id)
      if (i) onDetailOpen?.(i)
    },
    onHoldEnd: (id) => setPreviewId((actual) => (actual === id ? null : actual)),
    onSwipe: (id, direction, quantity) => {
      const i = find(id)
      if (!i) return
      if (readOnly) return announce(t.readOnly)
      if (direction === 1) {
        // Lo que abre algo antes (cuánto, variantes) siempre suma una: el recorrido no decide la cantidad.
        const n = i.directActivation ? quantity : 1
        onActivate(i, n)
        if (i.directActivation) announce(formatMessage(t.noticeIncrement, { title: i.title, count: n }))
      } else if ((i.count ?? 0) > 0) {
        const n = swipeEffect(i, -1, quantity)
        onDecrement(i, n)
        announce(formatMessage(t.noticeDecrement, { title: i.title, count: n }))
      }
    },
    onSwipeProgress: (id, direction, quantity) => {
      const i = find(id)
      const n = !i || readOnly || direction === 0 ? 0 : swipeEffect(i, direction, quantity)
      if (!i || direction === 0 || n === 0) {
        // Volvió bajo el umbral, se soltó o se canceló: se limpia lo que se mostraba en vivo.
        setSwipeLive(null)
        if (liveNotice.current) {
          liveNotice.current = false
          setNotice('')
        }
        return
      }
      if (noticeTimer.current) clearTimeout(noticeTimer.current)
      liveNotice.current = true
      setSwipeLive({ id, direction, quantity: n })
      setNotice(formatMessage(direction === 1 ? t.noticeIncrement : t.noticeDecrement, { title: i.title, count: n }))
    },
    onSwipeOffset: (id, dx) => {
      if (!readOnly) setOffset(id, dx)
    },
  })

  if (items !== undefined && items.length === 0 && !error) {
    if (empty === undefined)
      return (
        <section ref={ref} data-sk="item-collection" data-mode={mode} className={cx('sk-item-collection', className)} {...rest}>
          <p data-part="empty">{t.empty}</p>
        </section>
      )
    return <>{empty}</>
  }

  const columns = itemViewColumns(mode, width)
  const rows = isRowMode(mode) && mode !== 'large'
  const current = previewId === null ? undefined : find(previewId)
  const gridStyle = { '--sk-item-collection-columns': columns } as CSSProperties
  const failed = Boolean(error)

  return (
    <section
      ref={ref}
      data-sk="item-collection"
      data-mode={mode}
      aria-label={title}
      className={cx('sk-item-collection', className)}
      {...rest}
    >
      <div data-part="header">
        <div data-part="heading">
          <span data-part="label">{title}</span>
          {offline ? <span data-part="offline">{t.offline}</span> : null}
        </div>
        <ItemViewSelector mode={mode} onModeChange={setMode} modes={modes} texts={textOverrides} />
      </div>

      {readOnly && readOnlyBanner ? (
        <Banner variant="warning" data-part="read-only-banner">
          {readOnlyBanner}
        </Banner>
      ) : null}

      {help && items !== undefined && !failed ? (
        <div data-part="help">
          <Hand size={18} data-part="help-icon" aria-hidden="true" />
          <span data-part="help-text">{help.text}</span>
          <button type="button" data-part="help-close" aria-label={t.closeHelp} onClick={help.onClose}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <div ref={body} data-part="body">
        {failed ? (
          <div data-part="error" role="alert">
            <span data-part="error-text">{typeof error === 'string' ? error : t.error}</span>
            {onRetry ? (
              <Button data-part="retry" variant="outlined" onClick={onRetry}>
                {t.retry}
              </Button>
            ) : null}
          </div>
        ) : items === undefined ? (
          <div data-part="loading" role="status" aria-busy="true" aria-label={t.loading}>
            <div data-part="skeleton" data-columns={columns} style={gridStyle} aria-hidden="true">
              {Array.from({ length: isRowMode(mode) ? 6 : columns * 3 }, (_, i) =>
                mode === 'image-grid' || mode === 'named-grid' ? (
                  <div key={i} data-part="skeleton-cell">
                    <Skeleton variant="rect" data-part="skeleton-item" />
                  </div>
                ) : (
                  <Skeleton key={i} variant="rect" data-part="skeleton-item" />
                ),
              )}
            </div>
          </div>
        ) : (
          <ul data-part="list" data-columns={columns} data-rows={rows ? '' : undefined} style={gridStyle}>
            {list.map((item) => (
              <ItemView
                key={item.id}
                mode={mode}
                item={item}
                texts={t}
                readOnly={readOnly}
                gestures={gesturesOf(item.id)}
                swiping={swipeLive?.id === item.id ? swipeLive : null}
                onActivate={() => activate(item)}
                onDecrement={() => decrement(item)}
              />
            ))}
          </ul>
        )}
      </div>

      {hasMore && onShowMore && items !== undefined && !failed ? (
        <div data-part="more-row">
          <Button data-part="more" variant="outlined" onClick={onShowMore}>
            {t.showMore}
          </Button>
        </div>
      ) : null}

      {notice ? (
        <div data-part="notice" role="status" aria-live="polite">
          {notice}
        </div>
      ) : null}

      {current ? (
        <ItemDetail item={current} description={getDescription?.(current) ?? null} renderDetail={renderDetail} />
      ) : null}
    </section>
  )
}

export const ItemCollection = forwardRef(ItemCollectionInner) as <T extends ItemCollectionItem = ItemCollectionItem>(
  props: ItemCollectionProps<T> & { ref?: Ref<HTMLElement> },
) => ReturnType<typeof ItemCollectionInner>
