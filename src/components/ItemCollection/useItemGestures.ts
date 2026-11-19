import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { HOLD_MS, HOLD_TOLERANCE_PX, canSwipeWith, swipeDirection } from './viewModes'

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
}

export interface UseItemGesturesOptions {
  /** Mantener presionado (~450 ms, con ratón, dedo o lápiz) o clic derecho. */
  onHold: (id: string) => void
  /** Deslizar a los lados (solo dedo o lápiz): `1` a la derecha, `-1` a la izquierda. */
  onSwipe: (id: string, direction: 1 | -1) => void
  /** `false` apaga solo el deslizamiento (p. ej. con el detalle abierto). */
  swipe?: boolean
}

/**
 * Gestos de un elemento del listado, para cualquiera de los siete modos:
 *  - **mantener** presionado ~450 ms (con ratón, dedo o lápiz) o **clic derecho** abre el detalle (`onHold`);
 *  - **deslizar** a los lados (solo dedo o lápiz; con ratón no) llama `onSwipe` con `1` o `-1` si el recorrido
 *    es de 40 px o más y claramente más horizontal que vertical.
 * Tocar sigue siendo tocar: el `click` normal del botón no se toca, salvo que venga justo después de un gesto.
 * Un solo manejador sirve a todos los elementos (se identifican con `id`); no guarda estado en React.
 */
export function useItemGestures({
  onHold,
  onSwipe,
  swipe = true,
}: UseItemGesturesOptions): (id: string) => ItemGestureProps {
  const gesture = useRef<Gesture | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const swallowClick = useRef(false)
  const releaseClick = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Los manejadores se leen siempre frescos sin recrear las props de cada elemento.
  const live = useRef({ onHold, onSwipe, swipe })
  useEffect(() => {
    live.current = { onHold, onSwipe, swipe }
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
        const g: Gesture = { id, x: e.clientX, y: e.clientY, type: e.pointerType, held: false, moved: false }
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
        if (!g || g.id !== id || g.moved) return
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > HOLD_TOLERANCE_PX) {
          g.moved = true
          stop()
        }
      },
      onPointerUp: (e) => {
        stop()
        const g = gesture.current
        gesture.current = null
        if (!g || g.id !== id) return
        if (g.held) {
          swallowNextClick()
          return
        }
        if (!live.current.swipe || !canSwipeWith(g.type)) return
        const direction = swipeDirection(e.clientX - g.x, e.clientY - g.y)
        if (direction === 0) return
        swallowNextClick()
        live.current.onSwipe(id, direction)
      },
      onPointerCancel: () => {
        stop()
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
