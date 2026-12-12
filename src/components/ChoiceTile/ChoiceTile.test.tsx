/// <reference types="bun" />
import '../../test/dom'
import { afterEach, describe, expect, test } from 'bun:test'
import { ChoiceTile } from './ChoiceTile'
import { evento, limpiar, montar } from '../../test/montar'

afterEach(limpiar)
const raiz = (h: HTMLElement) => h.querySelector<HTMLButtonElement>('[data-sk="choice-tile"]')!

describe('ChoiceTile', () => {
  test('pinta ícono, título, insignia y nota con sus partes; es un botón que no envía', () => {
    const h = montar(<ChoiceTile icon={<i data-x="ico" />} title="Escanear" badge={<b>Pro</b>} description="Con la cámara" />)
    const b = raiz(h)
    expect(b.tagName).toBe('BUTTON')
    expect(b.getAttribute('type')).toBe('button')
    expect(b.getAttribute('data-size')).toBe('md')
    expect(h.querySelector('[data-part="icon"]')!.getAttribute('aria-hidden')).toBe('true')
    expect(h.querySelector('[data-part="icon"] [data-x="ico"]')).not.toBeNull()
    expect(h.querySelector('[data-part="title"]')!.textContent).toBe('EscanearPro')
    expect(h.querySelector('[data-part="title"] [data-part="badge"]')!.textContent).toBe('Pro')
    expect(h.querySelector('[data-part="description"]')!.textContent).toBe('Con la cámara')
  })

  test('sin ícono, insignia ni nota no deja partes vacías ni atributos de estado', () => {
    const h = montar(<ChoiceTile title="M" />)
    const b = raiz(h)
    expect(h.querySelector('[data-part="icon"]')).toBeNull()
    expect(h.querySelector('[data-part="badge"]')).toBeNull()
    expect(h.querySelector('[data-part="description"]')).toBeNull()
    expect(b.hasAttribute('data-highlighted')).toBe(false)
    expect(b.hasAttribute('aria-pressed')).toBe(false)
  })

  test('highlighted, pressed y size llegan como atributos del contrato', () => {
    const h = montar(
      <>
        <ChoiceTile title="A" highlighted size="sm" />
        <ChoiceTile title="B" pressed />
        <ChoiceTile title="C" pressed={false} />
      </>,
    )
    const [a, b, c] = Array.from(h.querySelectorAll<HTMLButtonElement>('[data-sk="choice-tile"]'))
    expect(a.hasAttribute('data-highlighted')).toBe(true)
    expect(a.getAttribute('data-size')).toBe('sm')
    expect(b.getAttribute('aria-pressed')).toBe('true')
    expect(c.getAttribute('aria-pressed')).toBe('false')
  })

  test('un clic llama onClick; deshabilitado no', () => {
    let clics = 0
    const h = montar(
      <>
        <ChoiceTile title="Sí" onClick={() => clics++} />
        <ChoiceTile title="No" disabled onClick={() => clics++} />
      </>,
    )
    const [si, no] = Array.from(h.querySelectorAll('[data-sk="choice-tile"]'))
    evento(si, 'click')
    evento(no, 'click')
    expect(clics).toBe(1)
  })

  test('reenvía el ref al botón y respeta className, classNames y props nativas', () => {
    const ref = { current: null as HTMLButtonElement | null }
    const h = montar(
      <ChoiceTile ref={ref} title="T" description="d" className="extra" classNames={{ title: 'ct' }} aria-label="Opción T" type="submit" />,
    )
    const b = raiz(h)
    expect(ref.current).toBe(b)
    expect(b.className).toContain('extra')
    expect(h.querySelector('[data-part="title"]')!.className).toContain('ct')
    expect(b.getAttribute('aria-label')).toBe('Opción T')
    expect(b.getAttribute('type')).toBe('submit')
  })
})
