import { useEffect, useState } from 'react'

export type SplashPhase = 'idle' | 'loading' | 'slow' | 'timeout'

export interface UseSplashPhaseOptions {
  /** Milisegundos antes de pasar a `slow` (el aviso «tarda más de lo normal»). Default 6000. */
  slowAfter?: number
  /** Milisegundos antes de pasar a `timeout` (corte: mostrar una salida útil). Default 12000. */
  giveUpAfter?: number
}

/**
 * Tiempos de una espera de arranque: `idle` (nada pendiente) → `loading` → `slow` → `timeout`.
 * Solo cuenta el tiempo; qué mostrar en cada fase (sin conexión, error…) lo decide quien lo usa.
 * Al volver `active` a false (o a true otra vez, p. ej. «Reintentar») la cuenta empieza de cero.
 */
export function useSplashPhase(active: boolean, opts: UseSplashPhaseOptions = {}): SplashPhase {
  const { slowAfter = 6000, giveUpAfter = 12000 } = opts
  const [phase, setPhase] = useState<SplashPhase>(active ? 'loading' : 'idle')
  useEffect(() => {
    if (!active) {
      setPhase('idle')
      return
    }
    setPhase('loading')
    const slow = setTimeout(() => setPhase('slow'), slowAfter)
    const fail = setTimeout(() => setPhase('timeout'), giveUpAfter)
    return () => {
      clearTimeout(slow)
      clearTimeout(fail)
    }
  }, [active, slowAfter, giveUpAfter])
  return phase
}
