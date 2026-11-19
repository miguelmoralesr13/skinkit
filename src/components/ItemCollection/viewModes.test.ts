/// <reference types="bun" />
import { describe, expect, test } from 'bun:test'
import {
  ASSUMED_WIDTH,
  ITEM_VIEW_MAX_LIMIT,
  ITEM_VIEW_MODES,
  canSwipeWith,
  isItemViewMode,
  itemViewColumns,
  itemViewHasShowMore,
  itemViewLimit,
  itemViewLimitForPages,
  placeholderInitial,
  placeholderTone,
  safeItemViewMode,
  swipeDirection,
  swipeOffset,
  swipeQuantity,
  SWIPE_MAX_OFFSET_PX,
  SWIPE_MAX_QUANTITY,
  SWIPE_STEP_PX,
  type ItemViewMode,
} from './viewModes'

describe('modos de vista · columnas por ancho', () => {
  // 480, 734 (el panel de escritorio del diseño) y 1100 px útiles.
  const tabla: Record<ItemViewMode, [number, number, number]> = {
    cards: [2, 4, 6],
    list: [1, 2, 2],
    'list-image': [1, 2, 2],
    'image-grid': [4, 6, 10],
    'named-grid': [3, 5, 7],
    dense: [4, 7, 10],
    large: [1, 2, 2],
  }
  for (const modo of ITEM_VIEW_MODES)
    test(`${modo}: ${tabla[modo].join(' · ')} columnas a 480 · 734 · 1100`, () => {
      expect([480, 734, 1100].map((a) => itemViewColumns(modo, a))).toEqual(tabla[modo])
    })

  test('las filas pasan a dos columnas justo en 680', () => {
    expect(itemViewColumns('list', 679)).toBe(1)
    expect(itemViewColumns('list', 680)).toBe(2)
    expect(itemViewColumns('large', 679)).toBe(1)
    expect(itemViewColumns('large', 680)).toBe(2)
  })

  test('sin medir (0) supone un ancho razonable y nunca baja de una columna', () => {
    expect(itemViewColumns('cards', 0)).toBe(itemViewColumns('cards', ASSUMED_WIDTH))
    expect(itemViewColumns('image-grid', 10)).toBe(1)
  })
})

describe('modos de vista · cuántos elementos', () => {
  test('list 40 y dense 60 con «Ver más»; el resto 18', () => {
    expect(itemViewLimit('list')).toBe(40)
    expect(itemViewLimit('dense')).toBe(60)
    for (const m of ['cards', 'list-image', 'image-grid', 'named-grid', 'large'] as const)
      expect(itemViewLimit(m)).toBe(18)
    expect(itemViewHasShowMore('list')).toBe(true)
    expect(itemViewHasShowMore('dense')).toBe(true)
    expect(itemViewHasShowMore('cards')).toBe(false)
  })
  test('cada «Ver más» suma una página y se detiene en el tope', () => {
    expect(itemViewLimitForPages('list', 1)).toBe(40)
    expect(itemViewLimitForPages('list', 3)).toBe(120)
    expect(itemViewLimitForPages('dense', 100)).toBe(ITEM_VIEW_MAX_LIMIT)
    expect(itemViewLimitForPages('list', 0)).toBe(40)
  })
})

describe('modos de vista · gestos', () => {
  test('deslizar: 40 px o más y claramente más horizontal que vertical', () => {
    expect(swipeDirection(40, 0)).toBe(1)
    expect(swipeDirection(-40, 5)).toBe(-1)
    expect(swipeDirection(39, 0)).toBe(0)
    expect(swipeDirection(-39, 0)).toBe(0)
    // Más vertical, o apenas más horizontal: es scroll, no deslizar.
    expect(swipeDirection(60, 60)).toBe(0)
    expect(swipeDirection(60, 45)).toBe(0)
    expect(swipeDirection(60, 39)).toBe(1)
  })
  test('solo con dedo o lápiz; con ratón no', () => {
    expect(canSwipeWith('touch')).toBe(true)
    expect(canSwipeWith('pen')).toBe(true)
    expect(canSwipeWith('mouse')).toBe(false)
  })
})

describe('modos de vista · modo válido y recuadro sin imagen', () => {
  test('un valor ilegible cuenta como cards', () => {
    expect(isItemViewMode('list')).toBe(true)
    expect(isItemViewMode('otra')).toBe(false)
    expect(safeItemViewMode('dense')).toBe('dense')
    expect(safeItemViewMode('basura')).toBe('cards')
    expect(safeItemViewMode(undefined)).toBe('cards')
    expect(safeItemViewMode(7)).toBe('cards')
    // Los nombres de antes de la librería ya no valen.
    expect(safeItemViewMode('tarjetas')).toBe('cards')
  })
  test('el tono por título es estable y la inicial nunca queda vacía', () => {
    expect(placeholderTone('Pan')).toBe(placeholderTone('  pan '))
    expect(['primary', 'success', 'warning', 'info', 'accent']).toContain(placeholderTone('Pan'))
    expect(placeholderInitial(' jamón')).toBe('J')
    expect(placeholderInitial('   ')).toBe('?')
  })
})

describe('deslizar varios', () => {
  test('constantes', () => {
    expect(SWIPE_STEP_PX).toBe(48)
    expect(SWIPE_MAX_QUANTITY).toBe(20)
  })
  test('swipeQuantity: 0 bajo el umbral, 1 de 40 a 87, +1 cada 48 px, tope 20, simétrico', () => {
    expect(swipeQuantity(0)).toBe(0)
    expect(swipeQuantity(39)).toBe(0)
    expect(swipeQuantity(-39)).toBe(0)
    expect(swipeQuantity(40)).toBe(1)
    expect(swipeQuantity(87)).toBe(1)
    expect(swipeQuantity(88)).toBe(2)
    expect(swipeQuantity(135)).toBe(2)
    expect(swipeQuantity(136)).toBe(3)
    expect(swipeQuantity(-136)).toBe(3)
    expect(swipeQuantity(40 + 19 * 48 - 1)).toBe(19)
    expect(swipeQuantity(40 + 19 * 48)).toBe(20)
    expect(swipeQuantity(40 + 50 * 48)).toBe(20)
    expect(swipeQuantity(Number.NaN)).toBe(0)
  })
  test('swipeOffset: sigue al dedo y se acota a 24 px', () => {
    expect(swipeOffset(0)).toBe(0)
    expect(swipeOffset(50)).toBe(15)
    expect(swipeOffset(-50)).toBe(-15)
    expect(swipeOffset(1000)).toBe(SWIPE_MAX_OFFSET_PX)
    expect(swipeOffset(-1000)).toBe(-SWIPE_MAX_OFFSET_PX)
  })
})
