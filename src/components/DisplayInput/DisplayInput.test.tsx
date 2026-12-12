/// <reference types="bun" />
import '../../test/dom'
import { act, useState } from 'react'
import { afterEach, describe, expect, test } from 'bun:test'
import { DisplayInput } from './DisplayInput'
import { limpiar, montar } from '../../test/montar'

afterEach(limpiar)
const raiz = (h: HTMLElement) => h.querySelector<HTMLLabelElement>('[data-sk="display-input"]')!
const campo = (h: HTMLElement) => h.querySelector<HTMLInputElement>('[data-part="field"]')!

describe('DisplayInput', () => {
  test('numérico: prefijo decorativo, campo y sufijo dentro de un label; teclado decimal', () => {
    const h = montar(<DisplayInput numeric aria-label="Precio" prefix="$" suffix="/ pieza" defaultValue="65" />)
    const r = raiz(h)
    expect(r.tagName).toBe('LABEL')
    expect(r.hasAttribute('data-numeric')).toBe(true)
    expect(h.querySelector('[data-part="prefix"]')!.getAttribute('aria-hidden')).toBe('true')
    expect(h.querySelector('[data-part="prefix"]')!.textContent).toBe('$')
    expect(h.querySelector('[data-part="suffix"]')!.textContent).toBe('/ pieza')
    expect(campo(h).getAttribute('inputmode')).toBe('decimal')
    expect(campo(h).getAttribute('aria-label')).toBe('Precio')
    expect(campo(h).value).toBe('65')
  })

  test('texto: sin data-numeric, sin inputMode, sin prefijo ni sufijo', () => {
    const h = montar(<DisplayInput aria-label="Nombre" placeholder="Coca-Cola" maxLength={120} />)
    expect(raiz(h).hasAttribute('data-numeric')).toBe(false)
    expect(campo(h).hasAttribute('inputmode')).toBe(false)
    expect(campo(h).getAttribute('maxlength')).toBe('120')
    expect(campo(h).getAttribute('placeholder')).toBe('Coca-Cola')
    expect(h.querySelector('[data-part="prefix"]')).toBeNull()
    expect(h.querySelector('[data-part="suffix"]')).toBeNull()
  })

  test('un inputMode explícito gana al de numeric', () => {
    const h = montar(<DisplayInput numeric inputMode="numeric" aria-label="Piezas" />)
    expect(campo(h).getAttribute('inputmode')).toBe('numeric')
  })

  test('el ref va al input; className a la raíz y classNames a cada parte', () => {
    const ref = { current: null as HTMLInputElement | null }
    const h = montar(
      <DisplayInput ref={ref} aria-label="x" prefix="$" suffix="kg" className="r" classNames={{ prefix: 'p', field: 'f', suffix: 's' }} />,
    )
    expect(ref.current).toBe(campo(h))
    expect(raiz(h).className).toContain('r')
    expect(h.querySelector('[data-part="prefix"]')!.className).toContain('p')
    expect(campo(h).className).toContain('f')
    expect(h.querySelector('[data-part="suffix"]')!.className).toContain('s')
  })

  // happy-dom no entrega keydown a un <input> (ni a uno pelón), así que el Intro se prueba en la app que lo usa.
  test('controlado: onChange recibe lo tecleado', () => {
    function Caso() {
      const [v, setV] = useState('')
      return <DisplayInput aria-label="Precio" numeric value={v} onChange={(e) => setV(e.target.value)} />
    }
    const h = montar(<Caso />)
    const input = campo(h)
    act(() => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      set.call(input, '42')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(campo(h).value).toBe('42')
  })
})
