/// <reference types="bun" />
import '../../test/dom'
import { afterEach, describe, expect, mock, test } from 'bun:test'
import { act } from 'react'
import { click, esperar, evento, limpiar, montar, pointer, tecla } from '../../test/montar'
import { useItemGestures } from './useItemGestures'
import { HOLD_MS } from './viewModes'

afterEach(limpiar)

function Banco({
  onHold,
  onHoldEnd,
  onSwipe,
  onClic,
  onProgress,
  onOffset,
  swipe = true,
}: {
  onHold: (id: string) => void
  onHoldEnd?: (id: string) => void
  onSwipe: (id: string, d: 1 | -1, n: number) => void
  onClic: () => void
  onProgress?: (id: string, d: 1 | -1 | 0, n: number) => void
  onOffset?: (id: string, dx: number) => void
  swipe?: boolean
}) {
  const gesturesOf = useItemGestures({ onHold, onHoldEnd, onSwipe, onSwipeProgress: onProgress, onSwipeOffset: onOffset, swipe })
  return (
    <button type="button" onClick={onClic} {...gesturesOf('a')}>
      elemento
    </button>
  )
}

const montarBanco = (swipe = true) => {
  const onHold = mock(() => {})
  const onHoldEnd = mock(() => {})
  const onSwipe = mock(() => {})
  const onClic = mock(() => {})
  const onProgress = mock(() => {})
  const onOffset = mock(() => {})
  const host = montar(
    <Banco onHold={onHold} onHoldEnd={onHoldEnd} onSwipe={onSwipe} onClic={onClic} onProgress={onProgress} onOffset={onOffset} swipe={swipe} />,
  )
  return { boton: host.querySelector('button')!, onHold, onHoldEnd, onSwipe, onClic, onProgress, onOffset }
}
const mover = (el: Element, x: number, y = 0, tipo = 'touch') =>
  pointer(el, 'pointermove', { pointerType: tipo, clientX: x, clientY: y })
const abajo = (el: Element, x: number, y: number, tipo = 'touch') =>
  pointer(el, 'pointerdown', { pointerType: tipo, clientX: x, clientY: y })
const arriba = (el: Element, x: number, y: number, tipo = 'touch') =>
  pointer(el, 'pointerup', { pointerType: tipo, clientX: x, clientY: y })

describe('gestos de un elemento · mantener', () => {
  test('mantener ~450 ms abre el detalle y el toque que sigue no cuenta', async () => {
    const { boton, onHold, onClic } = montarBanco()
    abajo(boton, 10, 10)
    expect(onHold).not.toHaveBeenCalled()
    await esperar(HOLD_MS + 60)
    expect(onHold).toHaveBeenCalledTimes(1)
    expect(onHold).toHaveBeenCalledWith('a')
    arriba(boton, 10, 10)
    click(boton)
    expect(onClic).not.toHaveBeenCalled()
  })

  test('con ratón también se mantiene, y soltar antes es un toque normal', async () => {
    const { boton, onHold, onClic } = montarBanco()
    abajo(boton, 10, 10, 'mouse')
    await esperar(150)
    arriba(boton, 10, 10, 'mouse')
    click(boton)
    await esperar(HOLD_MS)
    expect(onHold).not.toHaveBeenCalled()
    expect(onClic).toHaveBeenCalledTimes(1)
  })

  test('clic derecho abre el detalle sin menú del navegador', () => {
    const { boton, onHold } = montarBanco()
    const ev = evento(boton, 'contextmenu', { button: 2 })
    expect(ev.defaultPrevented).toBe(true)
    expect(onHold).toHaveBeenCalledWith('a')
  })

  test('si el dedo se mueve más de 10 px antes de tiempo ya no es «mantener»', async () => {
    const { boton, onHold } = montarBanco()
    abajo(boton, 10, 10)
    pointer(boton, 'pointermove', { pointerType: 'touch', clientX: 10, clientY: 40 })
    await esperar(HOLD_MS + 60)
    expect(onHold).not.toHaveBeenCalled()
  })

  test('cancelar el gesto (pointercancel) apaga el temporizador', async () => {
    const { boton, onHold } = montarBanco()
    abajo(boton, 10, 10)
    pointer(boton, 'pointercancel')
    await esperar(HOLD_MS + 60)
    expect(onHold).not.toHaveBeenCalled()
  })

  test('con dedo, el clic derecho que sigue al «mantener» no abre dos veces', async () => {
    const { boton, onHold } = montarBanco()
    abajo(boton, 10, 10)
    await esperar(HOLD_MS + 60)
    evento(boton, 'contextmenu', { button: 2 })
    expect(onHold).toHaveBeenCalledTimes(1)
  })
})

describe('gestos de un elemento · previa (onHold / onHoldEnd)', () => {
  test('mantener avisa onHold y soltar avisa onHoldEnd una sola vez', async () => {
    const { boton, onHold, onHoldEnd } = montarBanco()
    abajo(boton, 10, 10)
    await esperar(HOLD_MS + 60)
    expect(onHold).toHaveBeenCalledTimes(1)
    expect(onHoldEnd).not.toHaveBeenCalled()
    arriba(boton, 10, 10)
    pointer(boton, 'pointercancel')
    expect(onHoldEnd).toHaveBeenCalledTimes(1)
    expect(onHoldEnd).toHaveBeenCalledWith('a')
  })

  test('cancelar el gesto con la previa a la vista la quita', async () => {
    const { boton, onHoldEnd } = montarBanco()
    abajo(boton, 10, 10)
    await esperar(HOLD_MS + 60)
    pointer(boton, 'pointercancel')
    expect(onHoldEnd).toHaveBeenCalledTimes(1)
  })

  test('sin previa (soltó antes de tiempo) no hay onHoldEnd', async () => {
    const { boton, onHold, onHoldEnd } = montarBanco()
    abajo(boton, 10, 10)
    arriba(boton, 10, 10)
    pointer(boton, 'pointercancel')
    await esperar(HOLD_MS + 60)
    expect(onHold).not.toHaveBeenCalled()
    expect(onHoldEnd).not.toHaveBeenCalled()
  })

  test('botón derecho: onHold al presionar, onHoldEnd al soltar y sin click que tragar', () => {
    const { boton, onHold, onHoldEnd, onClic } = montarBanco()
    pointer(boton, 'pointerdown', { pointerType: 'mouse', button: 2 })
    expect(onHold).toHaveBeenCalledWith('a')
    const menu = evento(boton, 'contextmenu', { button: 2 })
    expect(menu.defaultPrevented).toBe(true)
    expect(onHold).toHaveBeenCalledTimes(1)
    pointer(boton, 'pointerup', { pointerType: 'mouse', button: 2 })
    expect(onHoldEnd).toHaveBeenCalledWith('a')
    click(boton)
    expect(onClic).toHaveBeenCalledTimes(1)
  })

  test('el botón central del ratón no es un gesto', async () => {
    const { boton, onHold } = montarBanco()
    pointer(boton, 'pointerdown', { pointerType: 'mouse', button: 1 })
    await esperar(HOLD_MS + 60)
    expect(onHold).not.toHaveBeenCalled()
  })

  test('menú contextual sin puntero (teclado): onHold y se quita con otra tecla o al perder el foco', () => {
    const { boton, onHold, onHoldEnd } = montarBanco()
    evento(boton, 'contextmenu', { button: 0 })
    expect(onHold).toHaveBeenCalledTimes(1)
    tecla(boton, 'ContextMenu', { repeat: true })
    expect(onHoldEnd).not.toHaveBeenCalled()
    tecla(boton, 'Escape')
    expect(onHoldEnd).toHaveBeenCalledTimes(1)
    evento(boton, 'contextmenu', { button: 0 })
    act(() => {
      boton.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    })
    expect(onHoldEnd).toHaveBeenCalledTimes(2)
    // Ya quitada: otra tecla no avisa dos veces.
    tecla(boton, 'a')
    expect(onHoldEnd).toHaveBeenCalledTimes(2)
  })

  test('con la previa a la vista, un arrastre de lado con dedo la quita y soltar no suma ni cuenta como toque', async () => {
    const { boton, onHoldEnd, onSwipe, onClic } = montarBanco()
    abajo(boton, 10, 10)
    await esperar(HOLD_MS + 60)
    mover(boton, 20, 10)
    expect(onHoldEnd).not.toHaveBeenCalled() // un temblor no cuenta
    mover(boton, 90, 10)
    expect(onHoldEnd).toHaveBeenCalledTimes(1)
    arriba(boton, 90, 10)
    click(boton)
    expect(onHoldEnd).toHaveBeenCalledTimes(1)
    expect(onSwipe).not.toHaveBeenCalled()
    expect(onClic).not.toHaveBeenCalled()
  })
})

describe('gestos de un elemento · deslizar', () => {
  test('a la derecha da +1 y a la izquierda −1, sin contar como toque', () => {
    const { boton, onSwipe, onClic } = montarBanco()
    abajo(boton, 10, 10)
    arriba(boton, 60, 12)
    click(boton)
    abajo(boton, 100, 10)
    arriba(boton, 50, 8)
    click(boton)
    expect(onSwipe).toHaveBeenNthCalledWith(1, 'a', 1, 1)
    expect(onSwipe).toHaveBeenNthCalledWith(2, 'a', -1, 1)
    expect(onClic).not.toHaveBeenCalled()
  })

  test('umbral: 39 px no desliza, 40 px sí', () => {
    const { boton, onSwipe } = montarBanco()
    abajo(boton, 0, 0)
    arriba(boton, 39, 0)
    expect(onSwipe).not.toHaveBeenCalled()
    abajo(boton, 0, 0)
    arriba(boton, 40, 0)
    expect(onSwipe).toHaveBeenCalledTimes(1)
  })

  test('un movimiento más vertical es scroll y no desliza (y el toque sí cuenta)', () => {
    const { boton, onSwipe, onClic } = montarBanco()
    abajo(boton, 0, 0)
    arriba(boton, 50, 80)
    click(boton)
    expect(onSwipe).not.toHaveBeenCalled()
    expect(onClic).toHaveBeenCalledTimes(1)
  })

  test('con ratón no se desliza; con lápiz sí', () => {
    const { boton, onSwipe } = montarBanco()
    abajo(boton, 0, 0, 'mouse')
    arriba(boton, 120, 0, 'mouse')
    expect(onSwipe).not.toHaveBeenCalled()
    abajo(boton, 0, 0, 'pen')
    arriba(boton, 80, 0, 'pen')
    expect(onSwipe).toHaveBeenCalledWith('a', 1, 1)
  })

  test('con `swipe` apagado (detalle abierto) no desliza', () => {
    const { boton, onSwipe } = montarBanco(false)
    abajo(boton, 0, 0)
    arriba(boton, 90, 0)
    expect(onSwipe).not.toHaveBeenCalled()
  })
})

describe('gestos de un elemento · deslizar varios', () => {
  test('al soltar entrega la cantidad según el recorrido (corto = 1, +1 cada 48 px, tope 20)', () => {
    const { boton, onSwipe } = montarBanco()
    for (const [x, n] of [[40, 1], [87, 1], [88, 2], [136, 3], [-136, 3], [9999, 20]] as const) {
      abajo(boton, 0, 0)
      arriba(boton, x, 0)
      expect(onSwipe).toHaveBeenLastCalledWith('a', x > 0 ? 1 : -1, n)
    }
  })

  test('el progreso avisa cantidad y dirección solo cuando cambian', () => {
    const { boton, onProgress } = montarBanco()
    abajo(boton, 0, 0)
    mover(boton, 20)
    expect(onProgress).not.toHaveBeenCalled()
    mover(boton, 40)
    mover(boton, 60)
    mover(boton, 87)
    expect(onProgress).toHaveBeenCalledTimes(1)
    expect(onProgress).toHaveBeenLastCalledWith('a', 1, 1)
    mover(boton, 88)
    expect(onProgress).toHaveBeenLastCalledWith('a', 1, 2)
    mover(boton, -50)
    expect(onProgress).toHaveBeenLastCalledWith('a', -1, 1)
    expect(onProgress).toHaveBeenCalledTimes(3)
  })

  test('volver bajo el umbral, soltar o cancelar avisan dirección 0 y cantidad 0', () => {
    const { boton, onProgress, onSwipe } = montarBanco()
    abajo(boton, 0, 0)
    mover(boton, 100)
    mover(boton, 10)
    expect(onProgress).toHaveBeenLastCalledWith('a', 0, 0)
    mover(boton, 100)
    arriba(boton, 100, 0)
    expect(onProgress).toHaveBeenLastCalledWith('a', 0, 0)
    expect(onSwipe).toHaveBeenCalledWith('a', 1, 2)
    onProgress.mockClear()
    abajo(boton, 0, 0)
    mover(boton, 100)
    pointer(boton, 'pointercancel')
    expect(onProgress).toHaveBeenLastCalledWith('a', 0, 0)
    expect(onSwipe).toHaveBeenCalledTimes(1)
  })

  test('un movimiento vertical, el ratón o `swipe` apagado no avisan progreso', () => {
    const { boton, onProgress } = montarBanco()
    abajo(boton, 0, 0)
    mover(boton, 50, 90)
    abajo(boton, 0, 0, 'mouse')
    mover(boton, 120, 0, 'mouse')
    expect(onProgress).not.toHaveBeenCalled()
    limpiar()
    const apagado = montarBanco(false)
    abajo(apagado.boton, 0, 0)
    mover(apagado.boton, 120)
    expect(apagado.onProgress).not.toHaveBeenCalled()
  })

  test('el recorrido del dedo se reporta en cada movimiento mientras cuenta, y 0 al terminar', () => {
    const { boton, onOffset } = montarBanco()
    abajo(boton, 0, 0)
    mover(boton, 30)
    expect(onOffset).not.toHaveBeenCalled()
    mover(boton, 50)
    mover(boton, 70)
    expect(onOffset).toHaveBeenNthCalledWith(1, 'a', 50)
    expect(onOffset).toHaveBeenNthCalledWith(2, 'a', 70)
    arriba(boton, 70, 0)
    expect(onOffset).toHaveBeenLastCalledWith('a', 0)
  })

  test('un arrastre que ya cuenta como deslizar cancela el «mantener»', async () => {
    const { boton, onHold } = montarBanco()
    abajo(boton, 0, 0)
    mover(boton, 60)
    await esperar(HOLD_MS + 60)
    expect(onHold).not.toHaveBeenCalled()
  })
})
