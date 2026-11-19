/**
 * Lógica pura de los modos de vista de un listado (sin React ni datos): los siete modos, cuántas columnas
 * caben por ancho, cuántos elementos se muestran y los umbrales de los gestos (mantener, deslizar).
 */

/** Los siete modos del selector de vista. `cards` es el modo por omisión. */
export const ITEM_VIEW_MODES = [
  'cards',
  'list',
  'list-image',
  'image-grid',
  'named-grid',
  'dense',
  'large',
] as const
export type ItemViewMode = (typeof ITEM_VIEW_MODES)[number]

export const DEFAULT_ITEM_VIEW_MODE: ItemViewMode = 'cards'

export const isItemViewMode = (x: unknown): x is ItemViewMode =>
  typeof x === 'string' && (ITEM_VIEW_MODES as readonly string[]).includes(x)

/** Un valor ilegible (almacén manipulado, modo que ya no existe) cuenta como el modo por omisión. */
export const safeItemViewMode = (x: unknown): ItemViewMode =>
  isItemViewMode(x) ? x : DEFAULT_ITEM_VIEW_MODE

/** Modos de una sola columna de filas (dos columnas en un panel ancho). */
export const isRowMode = (m: ItemViewMode): boolean =>
  m === 'list' || m === 'list-image' || m === 'large'

/** Panel ancho a partir del cual las filas (list, list-image, large) se reparten en dos columnas. */
export const TWO_COLUMN_MIN_WIDTH = 680

/** Ancho a suponer cuando el panel aún no se mide (primer pintado, pruebas sin diseño). */
export const ASSUMED_WIDTH = 720

/** Hueco entre elementos, en px (cards 12, el resto 8). El CSS usa los mismos valores. */
export const itemViewGap = (m: ItemViewMode): number => (m === 'cards' ? 12 : 8)

/** Ancho mínimo de cada elemento, en px, para repartir columnas; `0` = modo de filas. */
const MIN_WIDTH: Record<ItemViewMode, number> = {
  cards: 160,
  list: 0,
  'list-image': 0,
  'image-grid': 100,
  'named-grid': 140,
  dense: 96,
  large: 0,
}

/**
 * Columnas de la rejilla para el ancho útil del panel (px). Filas: 1, o 2 con ≥ 680. Cuadrículas: las que quepan
 * con su ancho mínimo y su hueco (a 734 px: cards 4, image-grid 6, named-grid 5, dense 7).
 */
export function itemViewColumns(mode: ItemViewMode, usableWidth: number): number {
  const width = usableWidth > 0 ? usableWidth : ASSUMED_WIDTH
  if (isRowMode(mode)) return width >= TWO_COLUMN_MIN_WIDTH ? 2 : 1
  const gap = itemViewGap(mode)
  return Math.max(1, Math.floor((width + gap) / (MIN_WIDTH[mode] + gap)))
}

/** Elementos que se muestran de entrada: list 40 y dense 60 con «Ver más»; los demás, 18. */
export function itemViewLimit(mode: ItemViewMode): number {
  return mode === 'list' ? 40 : mode === 'dense' ? 60 : 18
}

/** Tope duro de lo que «Ver más» trae. */
export const ITEM_VIEW_MAX_LIMIT = 400

/** ¿El modo ofrece «Ver más»? (los compactos). */
export const itemViewHasShowMore = (m: ItemViewMode): boolean => m === 'list' || m === 'dense'

/** Cuántos elementos pide la página `pages` (1 = la de entrada) sin pasar del tope. */
export const itemViewLimitForPages = (mode: ItemViewMode, pages: number): number =>
  Math.min(ITEM_VIEW_MAX_LIMIT, itemViewLimit(mode) * Math.max(1, pages))

// ---------------------------------------------------------------------------------------------------------------
// Gestos
// ---------------------------------------------------------------------------------------------------------------

/** Mantener presionado: abre el detalle del elemento. */
export const HOLD_MS = 450
/** Deslizar: recorrido horizontal mínimo, en px. */
export const SWIPE_THRESHOLD_PX = 40
/** El movimiento debe ser claramente más horizontal que vertical (así no estorba al subir y bajar la lista). */
export const SWIPE_HORIZONTAL_RATIO = 1.5
/** Si el dedo se mueve más que esto antes de los 450 ms, ya no es «mantener» sino arrastrar. */
export const HOLD_TOLERANCE_PX = 10

/** Deslizar a la derecha da `1`; a la izquierda `-1`; si no alcanza el umbral o no es horizontal, `0`. */
export function swipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_THRESHOLD_PX) return 0
  if (Math.abs(dx) <= Math.abs(dy) * SWIPE_HORIZONTAL_RATIO) return 0
  return dx > 0 ? 1 : -1
}

/** Deslizar varios: cada tanto recorrido extra (después del umbral) suma una unidad más, en px. */
export const SWIPE_STEP_PX = 48
/** Tope de unidades que suma o resta un solo deslizamiento. */
export const SWIPE_MAX_QUANTITY = 20

/**
 * Cuántas unidades vale un deslizamiento de `dx` px (sin signo importa solo la distancia): `0` si no alcanza el
 * umbral (40 px); `1` de 40 a 87 px; `2` de 88 a 135 px… hasta `SWIPE_MAX_QUANTITY`.
 */
export function swipeQuantity(dx: number): number {
  const d = Math.abs(dx)
  if (!(d >= SWIPE_THRESHOLD_PX)) return 0
  const n = 1 + Math.floor((d - SWIPE_THRESHOLD_PX) / SWIPE_STEP_PX)
  return Math.min(SWIPE_MAX_QUANTITY, Math.max(1, n))
}

/** Cuánto se corre el elemento con el dedo mientras se desliza, en px (acotado: da sensación de arrastre). */
export const SWIPE_MAX_OFFSET_PX = 24
export const swipeOffset = (dx: number): number =>
  Math.max(-SWIPE_MAX_OFFSET_PX, Math.min(SWIPE_MAX_OFFSET_PX, dx * 0.3))

/** Deslizar solo vale con dedo o lápiz: con ratón (escritorio) se toca, o se usa el detalle. */
export const canSwipeWith = (pointerType: string): boolean =>
  pointerType === 'touch' || pointerType === 'pen'

// ---------------------------------------------------------------------------------------------------------------
// Elemento sin imagen
// ---------------------------------------------------------------------------------------------------------------

/** Tonos del recuadro «sin imagen» (el CSS los pinta con tokens del tema); el título elige uno siempre el mismo. */
export const PLACEHOLDER_TONES = ['primary', 'success', 'warning', 'info', 'accent'] as const
export type PlaceholderTone = (typeof PLACEHOLDER_TONES)[number]

/** Tono estable por título para el recuadro con la inicial. */
export function placeholderTone(title: string): PlaceholderTone {
  let h = 0
  for (const c of title.trim().toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PLACEHOLDER_TONES[h % PLACEHOLDER_TONES.length]!
}

/** Inicial para el recuadro sin imagen («?» si el título viene vacío). */
export const placeholderInitial = (title: string): string => title.trim().charAt(0).toUpperCase() || '?'
