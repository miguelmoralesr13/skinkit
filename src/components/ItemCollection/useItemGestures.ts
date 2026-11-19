import { useCallback, useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { HOLD_MS, HOLD_TOLERANCE_PX, canSwipeWith, swipeDirection, swipeQuantity } from './viewModes'

/** Lo que se le pega al botón principal de un elemento para que entienda los gestos. */
export interface ItemGestureProps {
  onPointerDown: (e: PointerEvent<HTMLElement>) => void
  onPointerMove: (e: PointerEvent<HTMLElement>) => void
  onPointerUp: (e: PointerEvent<HTMLElement>) => void
  onPointerCancel: () => void
  onPointerLeave: () => void
  onContextMenu: (e: MouseEvent<HTMLElement>) => void
  /** Con el teclado, cualquier tecla (salvo la que repite) cierra la previa abierta con el menú contextual. */
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void
  /** Perder el foco cierra la previa abierta con el teclado. */
  onBlur: () => void
  /** Se traga el toque que el navegador manda después de un «mantener» o de un deslizamiento. */
  onClickCapture: (e: MouseEvent<HTMLElement>) => void
}

interface Gesture {
  id: string
  /** El elemento que recibió el gesto (para capturar el puntero mientras dura la previa). */
  el: HTMLElement
  pointerId: number
  /** Botón derecho del ratón: la previa sale al presionar y se quita al soltar. */
  right: boolean
  x: number
  y: number
  type: string
  /** Ya pasó el tiempo de «mantener» (o fue clic derecho): hubo previa y lo que siga no cuenta como toque ni deslizar. */
  held: boolean
  /** La previa se ve ahora (se apaga al soltar, cancelar o arrastrar de lado). */
  shown: boolean
  /** Se movió demasiado para ser «mantener». */
  moved: boolean
  /** Último avance avisado a `onSwipeProgress` (`0`/`0` = nada). */
  direction: 1 | -1 | 0
  quantity: number
}

export interface UseItemGesturesOptions {
  /**
   * Empezó la previa: se mantuvo presionado (~450 ms, con ratón, dedo o lápiz), se presionó el botón derecho del
   * ratón o se pidió el menú contextual con el teclado.
   */
  onHold: (id: string) => void
  /**
   * Terminó la previa: se soltó el dedo o el botón, se canceló el gesto, el dedo arrastró de lado o, con el teclado,
   * se pulsó otra tecla o se perdió el foco. Siempre sigue a un `onHold`.
   */
  onHoldEnd?: (id: string) => void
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
  /** `false` apaga solo el deslizamiento. */
  swipe?: boolean
}

/**
 * Gestos de un elemento del listado, para cualquiera de los siete modos:
 *  - **mantener** presionado ~450 ms (con ratón, dedo o lápiz) o **clic derecho** muestra la previa (`onHold`) y
 *    soltar la quita (`onHoldEnd`); el menú contextual del navegador se suprime solo sobre el elemento;
 *  - con el **teclado**, la tecla de menú o Shift+F10 la muestra y otra tecla, Esc o perder el foco la quita;
 *  - **deslizar** a los lados (solo dedo o lápiz; con ratón no) llama `onSwipe` con `1` o `-1` y la cantidad
 *    (`swipeQuantity`: 1 de 40 a 87 px, +1 por cada 48 px más, tope 20) si el recorrido es de 40 px o más y
 *    claramente más horizontal que vertical; mientras se arrastra avisa por `onSwipeProgress`.
 * Tocar sigue siendo tocar: el `click` normal del botón no se toca, salvo que venga justo después de un gesto.
 * Un solo manejador sirve a todos los elementos (se identifican con `id`); no guarda estado en React.
 */
export function useItemGestures({
  onHold,
  onHoldEnd,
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
  const live = useRef({ onHold, onHoldEnd, onSwipe, onSwipeProgress, onSwipeOffset, swipe })
  useEffect(() => {
    live.current = { onHold, onHoldEnd, onSwipe, onSwipeProgress, onSwipeOffset, swipe }
  })
  /** Elemento con la previa abierta desde el teclado (sin gesto de puntero que la cierre). */
  const keyboardId = useRef<string | null>(null)
  /** El botón derecho acaba de soltarse: el `contextmenu` que algunos sistemas mandan después ya está atendido. */
  const rightRecent = useRef(false)
  const rightTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])
  useEffect(
    () => () => {
      stop()
      if (releaseClick.current) clearTimeout(releaseClick.current)
      if (rightTimer.current) clearTimeout(rightTimer.current)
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

  /** Quita la previa de un gesto si se estaba viendo. */
  const endHold = (g: Gesture) => {
    if (!g.shown) return
    g.shown = false
    live.current.onHoldEnd?.(g.id)
  }
  /** Quita la previa abierta con el teclado, si la hay. */
  const endKeyboardHold = () => {
    const id = keyboardId.current
    if (id === null) return
    keyboardId.current = null
    live.current.onHoldEnd?.(id)
  }
  /** Mientras dura la previa con ratón el puntero se queda en el elemento aunque se mueva: soltar siempre llega. */
  const capture = (g: Gesture) => {
    if (g.type !== 'mouse') return
    try {
      g.el.setPointerCapture?.(g.pointerId)
    } catch {
      /* sin captura: pointerleave cierra la previa */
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
        // Otro gesto empieza: la previa que dejó el teclado se quita.
        endKeyboardHold()
        // Solo el botón principal y el derecho (la previa); el resto no es un gesto.
        if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return
        stop()
        const right = e.pointerType === 'mouse' && e.button === 2
        const g: Gesture = {
          id,
          el: e.currentTarget,
          pointerId: e.pointerId,
          right,
          x: e.clientX,
          y: e.clientY,
          type: e.pointerType,
          held: false,
          shown: false,
          moved: false,
          direction: 0,
          quantity: 0,
        }
        gesture.current = g
        if (right) {
          // Botón derecho: la previa sale al presionar y se quita al soltar (sin menú del navegador).
          rightRecent.current = true
          g.held = true
          g.shown = true
          capture(g)
          live.current.onHold(id)
          return
        }
        timer.current = setTimeout(() => {
          timer.current = null
          if (gesture.current !== g || g.moved) return
          g.held = true
          g.shown = true
          capture(g)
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
        if (g.right) return
        if (g.held) {
          // Un arrastre de lado con la previa a la vista la cancela: el dedo ya no la está «sosteniendo».
          if (g.shown && canSwipeWith(g.type) && swipeDirection(dx, dy) !== 0) endHold(g)
          return
        }
        if (!live.current.swipe || !canSwipeWith(g.type)) return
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
        if (g?.right) {
          if (rightTimer.current) clearTimeout(rightTimer.current)
          // Algunos sistemas mandan el `contextmenu` justo después de soltar: ya está atendido.
          rightTimer.current = setTimeout(() => {
            rightRecent.current = false
          }, 50)
        }
        if (!g || g.id !== id) return
        endProgress(g)
        if (g.held) {
          endHold(g)
          // El botón derecho no manda `click`; el principal sí, y no cuenta como toque.
          if (!g.right) swallowNextClick()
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
        const g = gesture.current
        if (g) {
          endProgress(g)
          endHold(g)
        }
        gesture.current = null
      },
      onPointerLeave: () => {
        // Con ratón, salir del botón antes de mantener cancela el «mantener». Ya con la previa, el puntero está
        // capturado y esto no llega; si no se pudo capturar, salir la quita.
        const g = gesture.current
        if (g?.type === 'mouse') {
          stop()
          endHold(g)
          gesture.current = null
        }
      },
      onContextMenu: (e) => {
        // El menú del navegador nunca sale sobre un elemento: el clic derecho y el mantener son la previa.
        e.preventDefault()
        stop()
        const g = gesture.current
        // Con dedo, el menú contextual llega justo tras el «mantener» (o un poco antes): se muestra una sola vez y
        // el dedo, al soltarse, no cuenta como un toque.
        if (g && g.id === id) {
          if (g.held) return
          g.held = true
          g.shown = true
          live.current.onHold(id)
          return
        }
        // El botón derecho ya mostró (y quitó) la previa con el puntero.
        if (rightRecent.current) return
        // Sin puntero: la tecla de menú o Shift+F10. La previa se queda hasta otra tecla, Esc o perder el foco.
        endKeyboardHold()
        keyboardId.current = id
        live.current.onHold(id)
      },
      onKeyDown: (e) => {
        if (e.repeat || keyboardId.current === null) return
        endKeyboardHold()
      },
      onBlur: endKeyboardHold,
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
