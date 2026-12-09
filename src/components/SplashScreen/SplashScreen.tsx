import { forwardRef, useEffect, type AnimationEvent, type HTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export type SplashState = 'loading' | 'slow' | 'offline' | 'error' | 'enter'

export interface SplashScreenClassNames {
  illustration?: string
  title?: string
  message?: string
  actions?: string
}

export interface SplashScreenProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Qué momento del arranque se muestra. Default 'loading'. */
  state?: SplashState
  /** Ilustración o mascota (ranura): el componente no trae ninguna. */
  illustration?: ReactNode
  title?: ReactNode
  message?: ReactNode
  /** Botones de salida (Reintentar…), debajo del texto. */
  actions?: ReactNode
  /** Fuerza «reducir movimiento». Sin valor se respeta `prefers-reduced-motion` del sistema. */
  reducedMotion?: boolean
  /**
   * Con `state="enter"`: se llama cuando la pantalla termina de levantarse (o enseguida, si hay
   * «reducir movimiento»). Aquí se desmonta el splash.
   */
  onExited?: () => void
  classNames?: SplashScreenClassNames
}

function prefiereMenosMovimiento(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
}

/**
 * SplashScreen headless — pantalla de arranque que cubre la app mientras carga (sesión, datos) y se
 * «levanta» como un cajón al entrar: la ilustración salta, estalla un aro y la cortina sube
 * revelando la app que ya está montada debajo. Estados: loading · slow · offline · error · enter.
 * La forma y el movimiento los da el CSS; los tiempos de espera, `useSplashPhase`.
 *
 * Contrato:
 *   [data-sk="splash"]        raíz (capa fija a pantalla completa; es la «cortina»)
 *   [data-state]              loading | slow | offline | error | enter
 *   [data-part="glow"]        resplandor de fondo
 *   [data-part="lip"]         borde de color en la base (solo en enter)
 *   [data-part="content"]     texto en vivo (role=status)
 *   [data-part="illustration" | "title" | "message" | "actions"]
 *   [data-part="burst"]       aro que estalla (solo en enter, decorativo)
 */
export const SplashScreen = forwardRef<HTMLDivElement, SplashScreenProps>(function SplashScreen(
  {
    state = 'loading',
    illustration,
    title,
    message,
    actions,
    reducedMotion,
    onExited,
    classNames,
    className,
    onAnimationEnd,
    ...rest
  },
  ref,
) {
  const quieto = reducedMotion ?? prefiereMenosMovimiento()
  useEffect(() => {
    if (state === 'enter' && quieto) onExited?.()
    // onExited se llama una vez por entrada; no debe re-disparar si cambia su identidad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, quieto])

  const alTerminar = (e: AnimationEvent<HTMLDivElement>) => {
    onAnimationEnd?.(e)
    if (state !== 'enter' || e.target !== e.currentTarget) return
    if (e.animationName && e.animationName !== 'sk-splash-lift') return
    onExited?.()
  }

  return (
    <div
      ref={ref}
      data-sk="splash"
      data-state={state}
      data-reduced-motion={quieto ? 'true' : undefined}
      className={cx('sk-splash', className)}
      onAnimationEnd={alTerminar}
      {...rest}
    >
      <div data-part="glow" aria-hidden="true" />
      {state === 'enter' ? <div data-part="lip" aria-hidden="true" /> : null}
      <div data-part="stack">
        {illustration ? (
          <div data-part="illustration" className={cx('sk-splash__illustration', classNames?.illustration)}>
            {illustration}
          </div>
        ) : null}
        <div data-part="content" role="status" aria-live="polite">
          {title ? <div data-part="title" className={cx('sk-splash__title', classNames?.title)}>{title}</div> : null}
          {message ? <div data-part="message" className={cx('sk-splash__message', classNames?.message)}>{message}</div> : null}
        </div>
        {actions ? <div data-part="actions" className={cx('sk-splash__actions', classNames?.actions)}>{actions}</div> : null}
      </div>
      {state === 'enter' ? <div data-part="burst" aria-hidden="true" /> : null}
    </div>
  )
})
