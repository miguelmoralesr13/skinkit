import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export type ChoiceTileSize = 'sm' | 'md'

export interface ChoiceTileClassNames {
  icon?: string
  title?: string
  badge?: string
  description?: string
}

export interface ChoiceTileProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> {
  /** Título de la opción. */
  title: ReactNode
  /** Ícono en un cuadro tintado sobre el título. */
  icon?: ReactNode
  /** Nota corta debajo del título. */
  description?: ReactNode
  /** Lo que va junto al título (una insignia, una marca). */
  badge?: ReactNode
  /** El camino recomendado: borde de 2 px y cuadro del ícono lleno. */
  highlighted?: boolean
  /** Para opciones que se marcan: `aria-pressed` y borde de 2 px. Sin valor no es un botón de alternar. */
  pressed?: boolean
  /** `md` (por omisión) para preguntas con pocas opciones; `sm` más compacto para listas de opciones. */
  size?: ChoiceTileSize
  /** Clases para personalizar cada sub-parte. */
  classNames?: ChoiceTileClassNames
}

/**
 * ChoiceTile headless — un mosaico grande que contesta una pregunta con un clic (no hace falta
 * «Siguiente»): ícono en cuadro tintado, título, nota y una variante destacada.
 *
 * Contrato:
 *   [data-sk="choice-tile"]   raíz (<button>) [data-size sm|md] [data-highlighted] [aria-pressed]
 *   [data-part="icon"]        cuadro del ícono (opcional, aria-hidden)
 *   [data-part="title"]       título (con su `badge`)
 *   [data-part="badge"]       lo que va junto al título (opcional)
 *   [data-part="description"] nota (opcional)
 */
export const ChoiceTile = forwardRef<HTMLButtonElement, ChoiceTileProps>(function ChoiceTile(
  {
    title,
    icon,
    description,
    badge,
    highlighted = false,
    pressed,
    size = 'md',
    className,
    classNames,
    type = 'button',
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      data-sk="choice-tile"
      data-size={size}
      data-highlighted={highlighted ? '' : undefined}
      aria-pressed={pressed}
      className={cx('sk-choice-tile', className)}
      {...rest}
    >
      {icon ? (
        <span data-part="icon" aria-hidden="true" className={cx('sk-choice-tile__icon', classNames?.icon)}>
          {icon}
        </span>
      ) : null}
      <span data-part="title" className={cx('sk-choice-tile__title', classNames?.title)}>
        {title}
        {badge != null ? (
          <span data-part="badge" className={cx('sk-choice-tile__badge', classNames?.badge)}>
            {badge}
          </span>
        ) : null}
      </span>
      {description != null ? (
        <span data-part="description" className={cx('sk-choice-tile__description', classNames?.description)}>
          {description}
        </span>
      ) : null}
    </button>
  )
})
