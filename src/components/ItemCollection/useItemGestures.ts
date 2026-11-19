import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { HOLD_MS, HOLD_TOLERANCE_PX, canSwipeWith, swipeDirection, swipeQuantity } from './viewModes'

/** Lo que se le pega al botón principal de un elemento para que entienda los gestos. */
export interface ItemGestureProps {
  onPointerDown: (e: PointerEvent<HTMLElement>) => void
  onPointerMove: (e: PointerEvent<HTMLElement>) => void
  onPointerUp: (e: PointerEvent<HTMLElement>) => void
  onPointerCancel: () => void
  onPointerLeave: () => void
  onContextMenu: (e: MouseEvent<HTMLElement>) => void
  /** Se traga el toque que el navegador manda después de un «mantener» o de un deslizamiento. */
  onClickCapture: (e: MouseEvent<HTMLElement>) => void
}

interface Gesture {
  id: string
  x: number
  y: number
  type: string
  /** Ya pasó el tiempo de «mantener» y se abrió el detalle. */
  held: boolean
  /** Se movió demasiado para ser «mantener». */
  moved: boolean
  /** Último avance avisado a `onSwipeProgress` (`0`/`0` = nada). */
  direction: 1 | -1 | 0
  quantity: number
}

export interface UseItemGesturesOptions {
  /** Mantener presionado (~450 ms, con ratón, dedo o lápiz) o clic derecho. */
  onHold: (id: string) => void
  /**
   * Deslizar a los lados (solo dedo o lápiz): `1` a la derecha, `-1` a la izquierda. `quantity` (≥ 1) es cuántas
   * unidades vale el recorrido al soltar (`swipeQuantity`): un deslizamiento corto vale `1`.
   */
  onSwipe: (id: string, direction: 1 | -1, quantity: number) => void
  /**
   * Avance en vivo mientras se arrastra: se llama cuando el movimiento ya cuenta como deslizar (≥ 40 px y claramente
   * horizontal, con dedo o lápiz) y solo cuando cambia la dirección o la cantidad. Con `direction` `0` y
   * `quantity` `0` avisa que ya no cuenta: volvió bajo el umbral, se soltó o se canceló.
   */
  onSwipeProgress?: (id: string, direction: 1 | -1 | 0, quantity: number) => void
  /**
   * Recorrido horizontal del dedo (px, con signo) en cada movimiento mientras cuenta como deslizar; `0` al
   * terminar. Sirve para correr el elemento con el dedo.
   */
  onSwipeOffset?: (id: string, dx: number) => void
  /** `false` apaga solo el deslizamiento (p. ej. con el detalle abierto). */
  swipe?: boolean
}

/**
 * Gestos de un elemento del listado, para cualquiera de los siete modos:
 *  - **mantener** presionado ~450 ms (con ratón, dedo o lápiz) o **clic derecho** abre el detalle (`onHold`);
 *  - **deslizar** a los lados (solo dedo o lápiz; con ratón no) llama `onSwipe` con `1` o `-1` y la cantidad
 *    (`swipeQuantity`: 1 de 40 a 87 px, +1 por cada 48 px más, tope 20) si el recorrido es de 40 px o más y
 *    claramente más horizontal que vertical; mientras se arrastra avisa por `onSwipeProgress`.
 * Tocar sigue siendo tocar: el `click` normal del botón no se toca, salvo que venga justo después de un gesto.
 * Un solo manejador sirve a todos los elementos (se identifican con `id`); no guarda estado en React.
 */
export function useItemGestures({
  onHold,
  onSwipe,
  onSwipeProgress,
  onSwipeOffset,
  swipe = true,
}: UseItemGesturesOptions): (id: string) => ItemGestureProps {
  const gesture = useRef<Gesture | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const swallowClick = useRef(false)
  const releaseClick = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Los manejadores se leen siempre frescos sin recrear las props de cada elemento.
  const live = useRef({ onHold, onSwipe, onSwipeProgress, onSwipeOffset, swipe })
  useEffect(() => {
    live.current = { onHold, onSwipe, onSwipeProgress, onSwipeOffset, swipe }
  })

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])
  useEffect(
    () => () => {
      stop()
      if (releaseClick.current) clearTimeout(releaseClick.current)
    },
    [stop],
  )

  /** Avisa que ya no hay avance en vivo (si lo había). */
  const endProgress = (g: Gesture) => {
    if (g.direction !== 0 || g.quantity !== 0) {
      g.direction = 0
      g.quantity = 0
      live.current.onSwipeProgress?.(g.id, 0, 0)
      live.current.onSwipeOffset?.(g.id, 0)
    }
  }

  const swallowNextClick = () => {
    swallowClick.current = true
    if (releaseClick.current) clearTimeout(releaseClick.current)
    // Si no llega ningún clic (se canceló el gesto), no se queda trabado para el siguiente toque.
    releaseClick.current = setTimeout(() => {
      swallowClick.current = false
    }, 400)
  }

  return useCallback(
    (id: string): ItemGestureProps => ({
      onPointerDown: (e) => {
        // Clic derecho con ratón: lo resuelve `onContextMenu`; no es un «mantener».
        if (e.pointerType === 'mouse' && e.button !== 0) return
        stop()
        const g: Gesture = { id, x: e.clientX, y: e.clientY, type: e.pointerType, held: false, moved: false, direction: 0, quantity: 0 }
        gesture.current = g
        timer.current = setTimeout(() => {
          timer.current = null
          if (gesture.current !== g || g.moved) return
          g.held = true
          live.current.onHold(id)
        }, HOLD_MS)
      },
      onPointerMove: (e) => {
        const g = gesture.current
        if (!g || g.id !== id) return
        const dx = e.clientX - g.x
        const dy = e.clientY - g.y
        if (!g.moved && Math.hypot(dx, dy) > HOLD_TOLERANCE_PX) {
          g.moved = true
          stop()
        }
        if (g.held || !live.current.swipe || !canSwipeWith(g.type)) return
        const direction = swipeDirection(dx, dy)
        const quantity = direction === 0 ? 0 : swipeQuantity(dx)
        // Un arrastre que ya cuenta como deslizar deja de ser un «mantener».
        if (direction !== 0) {
          g.moved = true
          stop()
          live.current.onSwipeOffset?.(id, dx)
        }
        if (direction === g.direction && quantity === g.quantity) return
        if (direction === 0) return endProgress(g)
        g.direction = direction
        g.quantity = quantity
        live.current.onSwipeProgress?.(id, direction, quantity)
      },
      onPointerUp: (e) => {
        stop()
        const g = gesture.current
        gesture.current = null
        if (!g || g.id !== id) return
        endProgress(g)
        if (g.held) {
          swallowNextClick()
          return
        }
        if (!live.current.swipe || !canSwipeWith(g.type)) return
        const dx = e.clientX - g.x
        const direction = swipeDirection(dx, e.clientY - g.y)
        if (direction === 0) return
        swallowNextClick()
        live.current.onSwipe(id, direction, Math.max(1, swipeQuantity(dx)))
      },
      onPointerCancel: () => {
        stop()
        if (gesture.current) endProgress(gesture.current)
        gesture.current = null
      },
      onPointerLeave: () => {
        // Con ratón, salir del botón cancela el «mantener». Con dedo el puntero queda capturado hasta soltar.
        if (gesture.current?.type === 'mouse') {
          stop()
          gesture.current = null
        }
      },
      onContextMenu: (e) => {
        e.preventDefault()
        stop()
        const g = gesture.current
        // Con dedo, el menú contextual llega justo tras el «mantener»: se abre una sola vez y el dedo, al soltarse,
        // no cuenta como un toque.
        if (g && g.id === id) {
          if (g.held) return
          g.held = true
        }
        live.current.onHold(id)
      },
      onClickCapture: (e) => {
        if (!swallowClick.current) return
        swallowClick.current = false
        e.preventDefault()
        e.stopPropagation()
      },
    }),
    [stop],
  )
}
