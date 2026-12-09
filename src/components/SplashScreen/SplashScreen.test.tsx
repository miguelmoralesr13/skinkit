/// <reference types="bun" />
import '../../test/dom'
import { act } from 'react'
import { afterEach, describe, expect, test } from 'bun:test'
import { SplashScreen } from './SplashScreen'
import { useSplashPhase, type SplashPhase } from './useSplashPhase'
import { limpiar, montar } from '../../test/montar'

afterEach(limpiar)
const raiz = (h: HTMLElement) => h.querySelector<HTMLElement>('[data-sk="splash"]')!
const espera = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)))

describe('SplashScreen', () => {
  test('pinta ilustración, título, mensaje y acciones; el texto va en una región en vivo', () => {
    const h = montar(
      <SplashScreen state="offline" illustration={<i data-x="ilu" />} title="Sin conexión" message="Sigue con lo guardado" actions={<button>Reintentar</button>} />,
    )
    expect(raiz(h).getAttribute('data-state')).toBe('offline')
    expect(h.querySelector('[data-x="ilu"]')).not.toBeNull()
    const vivo = h.querySelector('[role="status"]')!
    expect(vivo.textContent).toContain('Sin conexión')
    expect(vivo.textContent).toContain('Sigue con lo guardado')
    expect(vivo.querySelector('button')).toBeNull() // las acciones van fuera de la región en vivo
    expect(h.querySelector('[data-part="actions"] button')!.textContent).toBe('Reintentar')
  })

  test('por omisión es loading y no trae lip ni aro (solo en enter)', () => {
    const h = montar(<SplashScreen title="Cajón" />)
    expect(raiz(h).getAttribute('data-state')).toBe('loading')
    expect(h.querySelector('[data-part="lip"]')).toBeNull()
    expect(h.querySelector('[data-part="burst"]')).toBeNull()
  })

  test('enter trae lip y aro, y llama onExited al terminar la cortina (solo la de la raíz)', () => {
    let salidas = 0
    const h = montar(<SplashScreen state="enter" reducedMotion={false} title="¡Listo!" onExited={() => salidas++} />)
    expect(h.querySelector('[data-part="lip"]')).not.toBeNull()
    expect(h.querySelector('[data-part="burst"]')).not.toBeNull()
    // una animación de un hijo no cuenta
    const hijo = new Event('animationend', { bubbles: true })
    act(() => void h.querySelector('[data-part="burst"]')!.dispatchEvent(hijo))
    expect(salidas).toBe(0)
    // la de otra animación de la raíz tampoco
    const otra = Object.assign(new Event('animationend', { bubbles: true }), { animationName: 'otra' })
    act(() => void raiz(h).dispatchEvent(otra))
    expect(salidas).toBe(0)
    const lift = Object.assign(new Event('animationend', { bubbles: true }), { animationName: 'sk-splash-lift' })
    act(() => void raiz(h).dispatchEvent(lift))
    expect(salidas).toBe(1)
  })

  test('con reducir movimiento, enter llama onExited enseguida y marca la raíz', () => {
    let salidas = 0
    const h = montar(<SplashScreen state="enter" reducedMotion onExited={() => salidas++} />)
    expect(salidas).toBe(1)
    expect(raiz(h).getAttribute('data-reduced-motion')).toBe('true')
  })

  test('fuera de enter, una animación terminada no llama onExited', () => {
    let salidas = 0
    const h = montar(<SplashScreen state="loading" reducedMotion={false} onExited={() => salidas++} />)
    const lift = Object.assign(new Event('animationend', { bubbles: true }), { animationName: 'sk-splash-lift' })
    act(() => void raiz(h).dispatchEvent(lift))
    expect(salidas).toBe(0)
  })
})

describe('useSplashPhase', () => {
  function Sonda({ activo, slow, fail }: { activo: boolean; slow: number; fail: number }) {
    const fase: SplashPhase = useSplashPhase(activo, { slowAfter: slow, giveUpAfter: fail })
    return <span data-fase={fase} />
  }
  const fase = (h: HTMLElement) => h.querySelector('span')!.getAttribute('data-fase')

  test('idle sin espera; loading → slow → timeout con los tiempos dados', async () => {
    const h = montar(<Sonda activo slow={30} fail={70} />)
    expect(fase(h)).toBe('loading')
    await espera(45)
    expect(fase(h)).toBe('slow')
    await espera(50)
    expect(fase(h)).toBe('timeout')
  })

  test('inactivo es idle y no avanza', async () => {
    const h = montar(<Sonda activo={false} slow={10} fail={20} />)
    await espera(40)
    expect(fase(h)).toBe('idle')
  })
})
