import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cx } from '../../lib/cx'

export interface DisplayInputClassNames {
  prefix?: string
  field?: string
  suffix?: string
}

export interface DisplayInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'size'> {
  /** Lo que va antes del valor, grande y apagado (p. ej. «$»). Decorativo: aria-hidden. */
  prefix?: ReactNode
  /** Lo que va después del valor, más chico (p. ej. «/ pieza»). */
  suffix?: ReactNode
  /** Monto o cantidad: cifra enorme en la tipografía de display e `inputMode="decimal"` por omisión. */
  numeric?: boolean
  /** Clases para personalizar cada sub-parte. */
  classNames?: DisplayInputClassNames
}

/**
 * DisplayInput headless — el campo grande de una pantalla de una sola pregunta: el valor centrado
 * y enorme, con prefijo y sufijo («$ 65 / pieza») o texto grande. El ref va al <input>.
 *
 * Contrato:
 *   [data-sk="display-input"]  raíz (<label>) [data-numeric]
 *   [data-part="prefix"]       prefijo (opcional, aria-hidden)
 *   [data-part="field"]        el <input>
 *   [data-part="suffix"]       sufijo (opcional)
 *
 * Sin etiqueta visible: pasa `aria-label` (o `aria-labelledby`) con la pregunta.
 */
export const DisplayInput = forwardRef<HTMLInputElement, DisplayInputProps>(function DisplayInput(
  { prefix, suffix, numeric = false, inputMode, className, classNames, ...rest },
  ref,
) {
  return (
    <label data-sk="display-input" data-numeric={numeric ? '' : undefined} className={cx('sk-display-input', className)}>
      {prefix != null ? (
        <span data-part="prefix" aria-hidden="true" className={cx('sk-display-input__prefix', classNames?.prefix)}>
          {prefix}
        </span>
      ) : null}
      <input
        ref={ref}
        data-part="field"
        inputMode={inputMode ?? (numeric ? 'decimal' : undefined)}
        className={cx('sk-display-input__field', classNames?.field)}
        {...rest}
      />
      {suffix != null ? (
        <span data-part="suffix" className={cx('sk-display-input__suffix', classNames?.suffix)}>
          {suffix}
        </span>
      ) : null}
    </label>
  )
})
