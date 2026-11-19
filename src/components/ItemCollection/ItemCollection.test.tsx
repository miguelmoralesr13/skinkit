/// <reference types="bun" />
import '../../test/dom'
import { afterEach, describe, expect, mock, test } from 'bun:test'
import { createRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SkinkitProvider } from '../../provider/SkinkitProvider'
import { click, esperar, evento, limpiar, montar, pointer, rerender, tecla } from '../../test/montar'
import { ItemCollection, type ItemCollectionProps } from './ItemCollection'
import type { ItemCollectionItem } from './types'
import { HOLD_MS, ITEM_VIEW_MODES, type ItemViewMode } from './viewModes'

afterEach(limpiar)

const texts = { label: 'Cosas', viewMenuNote: 'Se guarda aquí', detailAdd: 'Agregar al carrito', showMore: 'Ver más cosas' }

const PAN: ItemCollectionItem = {
  id: 'pan',
  title: 'Pan',
  subtitle: 'Pieza · 5 en existencia',
  value: '$10.00',
  badge: 'PIEZA',
  directActivation: true,
  image: 'https://x.test/pan.jpg',
}
const JAMON: ItemCollectionItem = {
  id: 'jamon',
  title: 'Jamón',
  value: '$145.00',
  badge: 'KILO',
  badgeNotable: true,
  directActivation: false,
}
const SIN_PRECIO: ItemCollectionItem = {
  id: 'sp',
  title: 'Marías',
  value: '$0.00',
  valueNotice: 'Sin precio',
  badge: 'PIEZA',
  directActivation: false,
}
const CON_NIVEL: ItemCollectionItem = {
  id: 'niv',
  title: 'Leche',
  value: '$20.00',
  previousValue: '$25.00',
  badge: 'MAYOREO',
  badgeNotable: true,
  count: 2,
  directActivation: true,
}

const montarLista = (p: Partial<ItemCollectionProps> = {}) => {
  const onActivate = mock(() => {})
  const onDecrement = mock(() => {})
  const onModeChange = mock(() => {})
  const ui = (extra: Partial<ItemCollectionProps> = {}) => (
    <ItemCollection
      items={[PAN, JAMON, SIN_PRECIO, CON_NIVEL]}
      mode="cards"
      onModeChange={onModeChange}
      texts={texts}
      onActivate={onActivate}
      onDecrement={onDecrement}
      renderDetail={(i) => <p>datos de {i.title}</p>}
      {...p}
      {...extra}
    />
  )
  const host = montar(ui())
  return { host, onActivate, onDecrement, onModeChange, ui }
}
const el = (id: string) => document.querySelector<HTMLElement>(`[data-part="main"][data-item-id="${id}"]`)!
const porAria = (raiz: ParentNode, nombre: string) =>
  Array.from(raiz.querySelectorAll<HTMLElement>('button, [role]')).filter((e) => e.getAttribute('aria-label') === nombre)
const texto = (raiz: ParentNode, t: string) =>
  Array.from(raiz.querySelectorAll<HTMLElement>('*')).find((e) => e.children.length === 0 && e.textContent === t)
const dialogo = () => document.querySelector<HTMLElement>('[role="dialog"]')
const tocar = (e: Element, tipo: string, x0: number, x1: number) => {
  pointer(e, 'pointerdown', { pointerType: tipo, clientX: x0, clientY: 0 })
  pointer(e, 'pointerup', { pointerType: tipo, clientX: x1, clientY: 0 })
}

describe('ItemCollection · cada uno de los siete modos pinta los elementos y activa al tocar', () => {
  for (const modo of ITEM_VIEW_MODES)
    test(`${modo}: cuatro elementos, tocar uno activa solo ese`, () => {
      const { host, onActivate } = montarLista({ mode: modo })
      expect(host.querySelector('[data-sk="item-collection"]')!.getAttribute('data-mode')).toBe(modo)
      expect(host.querySelectorAll('[data-part="item"]').length).toBe(4)
      click(el('pan'))
      expect(onActivate).toHaveBeenCalledTimes(1)
      expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'pan' }), 1)
      // El que ya tiene unidades trae su − N +.
      const grupo = host.querySelector('[role="group"][aria-label="Cantidad de Leche: 2"]')!
      expect(grupo).toBeTruthy()
      expect(porAria(grupo, 'Quitar uno a Leche').length).toBe(1)
      expect(porAria(grupo, 'Sumar uno a Leche').length).toBe(1)
    })

  test('el − quita una y el + suma una, sin mezclarse con tocar el elemento', () => {
    const { onActivate, onDecrement } = montarLista({ mode: 'list' })
    click(porAria(document.body, 'Quitar uno a Leche')[0]!)
    expect(onDecrement).toHaveBeenCalledWith(expect.objectContaining({ id: 'niv' }), 1)
    click(porAria(document.body, 'Sumar uno a Leche')[0]!)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'niv' }), 1)
  })

  test('«large» trae un botón Agregar por elemento sin unidades', () => {
    const { host, onActivate } = montarLista({ mode: 'large' })
    const agregar = host.querySelectorAll('[data-part="add"]')
    expect(agregar.length).toBe(3)
    click(agregar[0]!)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'pan' }), 1)
  })
})

describe('ItemCollection · contenido de cada modo', () => {
  test('list: subtítulo y valor con el anterior tachado (aparte del valor)', () => {
    montarLista({ mode: 'list' })
    expect(texto(document.body, 'Pieza · 5 en existencia')).toBeTruthy()
    expect(texto(document.body, '$25.00')!.getAttribute('data-part')).toBe('value-previous')
  })

  test('«Sin precio» reemplaza al valor, en cualquier modo', () => {
    for (const modo of ITEM_VIEW_MODES) {
      montarLista({ mode: modo })
      const sp = el('sp').closest('[data-part="item"]')!
      expect(texto(sp, 'Sin precio')).toBeTruthy()
      expect(texto(sp, '$0.00')).toBeUndefined()
      limpiar()
    }
  })

  test('el aviso del valor lleva data-notice para pintarse con el color de aviso', () => {
    montarLista({ mode: 'cards' })
    expect(texto(document.body, 'Sin precio')!.hasAttribute('data-notice')).toBe(true)
    expect(texto(document.body, '$10.00')!.hasAttribute('data-notice')).toBe(false)
  })

  test('las cuadrículas sin chip fijo solo muestran el badge cuando dice algo fuera de lo común', () => {
    montarLista({ mode: 'image-grid' })
    expect(texto(el('jamon'), 'KILO')).toBeTruthy()
    expect(texto(el('pan'), 'PIEZA')).toBeUndefined()
  })

  test('cards y list-image conservan el chip de cómo se vende', () => {
    montarLista({ mode: 'list-image' })
    expect(texto(el('pan'), 'PIEZA')).toBeTruthy()
    limpiar()
    montarLista({ mode: 'cards' })
    expect(texto(el('pan'), 'PIEZA')).toBeTruthy()
  })

  test('en cards el chip se oculta (sin mover el diseño) cuando ya hay unidades', () => {
    montarLista({ mode: 'cards' })
    const chip = el('niv').querySelector('[data-part="badge"]')!
    expect(chip.hasAttribute('data-concealed')).toBe(true)
    expect(chip.getAttribute('aria-hidden')).toBe('true')
  })

  test('sin imagen: recuadro con la inicial y tono estable; si la imagen no baja, cae a lo mismo', () => {
    montarLista({ mode: 'list-image' })
    const sin = el('jamon').querySelector('[data-placeholder]')!
    expect(sin.textContent).toBe('J')
    expect(sin.getAttribute('data-tone')).toBeTruthy()
    const img = el('pan').querySelector('img')!
    expect(img.getAttribute('src')).toBe('https://x.test/pan.jpg')
    act_error(img)
    expect(el('pan').querySelector('img')).toBeNull()
    expect(el('pan').querySelector('[data-placeholder]')!.textContent).toBe('P')
  })

  test('la columnas salen en la variable CSS y en data-columns (sin medir: el ancho supuesto)', () => {
    const { host } = montarLista({ mode: 'cards' })
    const lista = host.querySelector<HTMLElement>('[data-part="list"]')!
    expect(lista.getAttribute('data-columns')).toBe('4')
    expect(lista.style.getPropertyValue('--sk-item-collection-columns')).toBe('4')
    expect(lista.hasAttribute('data-rows')).toBe(false)
    rerender(<ItemCollection items={[PAN]} mode="list" onActivate={() => {}} onDecrement={() => {}} />)
    expect(host.querySelector('[data-part="list"]')!.hasAttribute('data-rows')).toBe(true)
  })
})

function act_error(img: Element) {
  // El evento `error` de la imagen no burbujea; React lo escucha en el propio nodo.
  evento(img, 'error', { bubbles: false })
}

describe('ItemCollection · modo controlado y no controlado', () => {
  test('sin `mode` usa defaultMode y cambia solo; con `mode` lo manda el padre', () => {
    const onModeChange = mock(() => {})
    const host = montar(
      <ItemCollection items={[PAN]} defaultMode="list" onModeChange={onModeChange} onActivate={() => {}} onDecrement={() => {}} />,
    )
    const raiz = () => host.querySelector('[data-sk="item-collection"]')!
    expect(raiz().getAttribute('data-mode')).toBe('list')
    click(host.querySelector('[data-sk="item-view-selector"] [data-part="trigger"]')!)
    click(document.querySelector('[data-mode="dense"][role="menuitemradio"]')!)
    expect(onModeChange).toHaveBeenCalledWith('dense')
    expect(raiz().getAttribute('data-mode')).toBe('dense')
  })

  test('controlado: elegir avisa pero el modo no cambia hasta que el padre lo cambie', () => {
    const { host, onModeChange } = montarLista({ mode: 'cards' })
    click(host.querySelector('[data-sk="item-view-selector"] [data-part="trigger"]')!)
    click(document.querySelector('[data-mode="list"][role="menuitemradio"]')!)
    expect(onModeChange).toHaveBeenCalledWith('list')
    expect(host.querySelector('[data-sk="item-collection"]')!.getAttribute('data-mode')).toBe('cards')
  })
})

describe('ItemCollection · selector de vista', () => {
  test('abre con los siete modos, el actual marcado, la nota al pie, y las flechas recorren', () => {
    const { host } = montarLista({ mode: 'dense' })
    const disparador = host.querySelector('[data-sk="item-view-selector"] [data-part="trigger"]')!
    expect(disparador.getAttribute('aria-label')).toBe('Cambiar la vista')
    click(disparador)
    const opciones = Array.from(document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'))
    expect(opciones.length).toBe(7)
    expect(opciones.filter((o) => o.getAttribute('aria-checked') === 'true').map((o) => o.dataset.mode)).toEqual(['dense'])
    expect(texto(document.body, 'Se guarda aquí')).toBeTruthy()
    // La primera recibe el foco al abrir y ↓ pasa a la siguiente (antes solo `menuitem` se recorría).
    expect(document.activeElement).toBe(opciones[0])
    tecla(document.activeElement!, 'ArrowDown')
    expect(document.activeElement).toBe(opciones[1])
  })

  test('`modes` limita las opciones; sin nota (vacía) no se pinta', () => {
    const { host } = montarLista({ mode: 'list', modes: ['list', 'cards'], texts: { ...texts, viewMenuNote: '' } })
    click(host.querySelector('[data-sk="item-view-selector"] [data-part="trigger"]')!)
    expect(Array.from(document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')).map((o) => o.dataset.mode)).toEqual([
      'list',
      'cards',
    ])
    expect(document.querySelector('[data-part="menu-note"]')).toBeNull()
  })
})

describe('ItemCollection · detalle al mantener presionado', () => {
  test('mantener abre el detalle con su contenido y NO activa nada', async () => {
    const onDetailOpen = mock(() => {})
    const { onActivate, onDecrement } = montarLista({ mode: 'image-grid', onDetailOpen })
    pointer(el('jamon'), 'pointerdown', { pointerType: 'mouse' })
    await esperar(HOLD_MS + 80)
    pointer(el('jamon'), 'pointerup', { pointerType: 'mouse' })
    click(el('jamon'))
    const d = dialogo()!
    expect(d).toBeTruthy()
    expect(texto(d, 'datos de Jamón') ?? d.textContent!.includes('datos de Jamón')).toBeTruthy()
    expect(texto(d, '$145.00')).toBeTruthy()
    expect(onDetailOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 'jamon' }))
    expect(onActivate).not.toHaveBeenCalled()
    expect(onDecrement).not.toHaveBeenCalled()
  })

  test('clic derecho también lo abre, y ‹ › recorren la lista con vuelta', () => {
    montarLista()
    evento(el('pan'), 'contextmenu', { button: 2 })
    const d = dialogo()!
    expect(texto(d, '1 de 4')).toBeTruthy()
    click(porAria(d, 'Siguiente')[0]!)
    expect(d.textContent).toContain('datos de Jamón')
    click(porAria(d, 'Anterior')[0]!)
    click(porAria(d, 'Anterior')[0]!)
    expect(d.textContent).toContain('datos de Leche')
    expect(texto(d, '4 de 4')).toBeTruthy()
  })

  test('las flechas del teclado y deslizar la imagen también cambian de elemento', () => {
    montarLista()
    evento(el('pan'), 'contextmenu', { button: 2 })
    const d = dialogo()!
    const cuerpo = d.querySelector('[data-sk="item-detail"]')!
    tecla(cuerpo, 'ArrowRight')
    expect(cuerpo.getAttribute('data-item-id')).toBe('jamon')
    tecla(cuerpo, 'ArrowLeft')
    expect(cuerpo.getAttribute('data-item-id')).toBe('pan')
    const media = d.querySelector('[data-part="media"]')!
    // Deslizar la imagen a la derecha va al anterior (con vuelta); a la izquierda, al siguiente. Solo touch/pen.
    pointer(media, 'pointerdown', { pointerType: 'touch', clientX: 0 })
    pointer(media, 'pointerup', { pointerType: 'touch', clientX: 80 })
    expect(cuerpo.getAttribute('data-item-id')).toBe('niv')
    pointer(media, 'pointerdown', { pointerType: 'mouse', clientX: 0 })
    pointer(media, 'pointerup', { pointerType: 'mouse', clientX: 80 })
    expect(cuerpo.getAttribute('data-item-id')).toBe('niv')
  })

  test('«Agregar» activa el elemento abierto; con unidades hay − N + y Listo', () => {
    const { onActivate, onDecrement } = montarLista()
    evento(el('pan'), 'contextmenu', { button: 2 })
    let d = dialogo()!
    click(d.querySelector('[data-part="add"]')!)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'pan' }), 1)
    // El detalle de Pan (directo) sigue abierto tras agregar.
    expect(dialogo()).toBeTruthy()
    for (let i = 0; i < 3; i++) click(porAria(d, 'Siguiente')[0]!)
    d = dialogo()!
    expect(d.querySelector('[role="status"][aria-label="Cantidad de Leche: 2"]')).toBeTruthy()
    click(porAria(d, 'Quitar uno a Leche')[0]!)
    expect(onDecrement).toHaveBeenCalledWith(expect.objectContaining({ id: 'niv' }), 1)
    click(d.querySelector('[data-part="done"]')!)
    expect(dialogo()).toBeNull()
  })

  test('un elemento que pide algo antes (kilo) cierra el detalle para no taparlo', () => {
    const { onActivate } = montarLista()
    evento(el('jamon'), 'contextmenu', { button: 2 })
    click(dialogo()!.querySelector('[data-part="add"]')!)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'jamon' }), 1)
    expect(dialogo()).toBeNull()
  })

  test('la descripción opcional solo se pinta si trae texto', () => {
    montarLista({ getDescription: (i) => (i.id === 'pan' ? 'Pan de caja.' : null) })
    evento(el('pan'), 'contextmenu', { button: 2 })
    expect(dialogo()!.querySelector('[data-part="description"]')!.textContent).toBe('Pan de caja.')
    limpiar()
    montarLista({ getDescription: () => null })
    evento(el('pan'), 'contextmenu', { button: 2 })
    expect(dialogo()!.querySelector('[data-part="description"]')).toBeNull()
  })

  test('el título del diálogo es su nombre accesible y ✕ cierra', () => {
    montarLista()
    evento(el('pan'), 'contextmenu', { button: 2 })
    const d = dialogo()!
    expect(d.getAttribute('aria-labelledby')).toBe(d.querySelector('[data-part="title"]')!.id)
    click(porAria(d, 'Cerrar detalle')[0]!)
    expect(dialogo()).toBeNull()
  })
})

describe('ItemCollection · deslizar', () => {
  test('a la derecha suma y avisa «+1 · nombre»; a la izquierda resta y avisa «−1»', () => {
    const { onActivate, onDecrement } = montarLista({ mode: 'list' })
    tocar(el('pan'), 'touch', 0, 60)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'pan' }), 1)
    expect(texto(document.body, '+1 · Pan')).toBeTruthy()
    expect(texto(document.body, '+1 · Pan')!.getAttribute('role')).toBe('status')
    tocar(el('niv'), 'touch', 80, 20)
    expect(onDecrement).toHaveBeenCalledWith(expect.objectContaining({ id: 'niv' }), 1)
    expect(texto(document.body, '−1 · Leche')).toBeTruthy()
  })

  test('lo que pide algo antes (kilo): desliza a la derecha y activa, sin aviso de «+1»', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    tocar(el('jamon'), 'touch', 0, 90)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'jamon' }), 1)
    expect(texto(document.body, '+1 · Jamón')).toBeUndefined()
  })

  test('a la izquierda sin unidades no hace nada', () => {
    const { onDecrement } = montarLista({ mode: 'list' })
    tocar(el('pan'), 'touch', 90, 0)
    expect(onDecrement).not.toHaveBeenCalled()
  })

  test('con ratón no se desliza; con dedo, 39 px tampoco', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    tocar(el('pan'), 'mouse', 0, 120)
    tocar(el('pan'), 'touch', 0, 39)
    expect(onActivate).not.toHaveBeenCalled()
  })

  test('tocar sigue activando (y deslizar no lo cuenta dos veces)', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    tocar(el('pan'), 'touch', 0, 70)
    click(el('pan'))
    expect(onActivate).toHaveBeenCalledTimes(1)
    click(el('pan'))
    expect(onActivate).toHaveBeenCalledTimes(2)
  })

  test('con el detalle abierto no se desliza', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    evento(el('pan'), 'contextmenu', { button: 2 })
    tocar(el('jamon'), 'touch', 0, 90)
    expect(onActivate).not.toHaveBeenCalled()
  })
})

describe('ItemCollection · deslizar varios', () => {
  const arrastrar = (e: Element, tipo: string, x0: number, ...xs: number[]) => {
    pointer(e, 'pointerdown', { pointerType: tipo, clientX: x0, clientY: 0 })
    for (const x of xs) pointer(e, 'pointermove', { pointerType: tipo, clientX: x, clientY: 0 })
  }
  const soltar = (e: Element, tipo: string, x: number) => pointer(e, 'pointerup', { pointerType: tipo, clientX: x, clientY: 0 })
  const insignia = () => document.querySelector<HTMLElement>('[data-part="swipe-badge"]')
  const aviso = () => document.querySelector('[data-part="notice"]')?.textContent

  test('40 px suma 1; ~140 px suma 3; el tope es 20', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    tocar(el('pan'), 'touch', 0, 40)
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'pan' }), 1)
    tocar(el('pan'), 'touch', 0, 87)
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'pan' }), 1)
    tocar(el('pan'), 'touch', 0, 88)
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'pan' }), 2)
    tocar(el('pan'), 'touch', 0, 140)
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'pan' }), 3)
    expect(texto(document.body, '+3 · Pan')).toBeTruthy()
    tocar(el('pan'), 'touch', 0, 5000)
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'pan' }), 20)
    expect(onActivate).toHaveBeenCalledTimes(5)
  })

  test('a la izquierda resta varios, sin pasar de las unidades que hay (count)', () => {
    const { onDecrement } = montarLista({ mode: 'list' })
    // Leche tiene 2: 140 px valdría 3, se topa en 2.
    tocar(el('niv'), 'touch', 200, 60)
    expect(onDecrement).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'niv' }), 2)
    expect(texto(document.body, '−2 · Leche')).toBeTruthy()
    // 60 px vale 1.
    tocar(el('niv'), 'touch', 100, 40)
    expect(onDecrement).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'niv' }), 1)
  })

  test('lo que abre algo antes (no directActivation) suma siempre 1 aunque el recorrido sea largo, sin aviso', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    tocar(el('jamon'), 'touch', 0, 200)
    expect(onActivate).toHaveBeenCalledTimes(1)
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: 'jamon' }), 1)
    expect(aviso()).toBeUndefined()
  })

  test('el botón +, el − y tocar siguen llamando con 1', () => {
    const { onActivate, onDecrement } = montarLista({ mode: 'list' })
    click(el('pan'))
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'pan' }), 1)
    click(porAria(document.body, 'Sumar uno a Leche')[0]!)
    expect(onActivate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'niv' }), 1)
    click(porAria(document.body, 'Quitar uno a Leche')[0]!)
    expect(onDecrement).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'niv' }), 1)
  })

  const mover = (e: Element, tipo: string, x: number) => pointer(e, 'pointermove', { pointerType: tipo, clientX: x, clientY: 0 })
  const cancelar = (e: Element) => pointer(e, 'pointercancel')

  test('mientras se arrastra: aviso en vivo e insignia que cambian con la distancia', () => {
    montarLista({ mode: 'list' })
    const pan = el('pan')
    pointer(pan, 'pointerdown', { pointerType: 'touch', clientX: 0, clientY: 0 })
    mover(pan, 'touch', 30)
    expect(insignia()).toBeNull()
    expect(aviso()).toBeUndefined()
    mover(pan, 'touch', 45)
    expect(insignia()!.textContent).toBe('+1')
    expect(insignia()!.getAttribute('aria-hidden')).toBe('true')
    expect(insignia()!.closest('[data-part="item"]')!.getAttribute('data-direction')).toBe('1')
    expect(aviso()).toBe('+1 · Pan')
    mover(pan, 'touch', 140)
    expect(insignia()!.textContent).toBe('+3')
    expect(aviso()).toBe('+3 · Pan')
    expect(document.querySelectorAll('[data-part="swipe-badge"]').length).toBe(1)
    // Vuelve bajo el umbral: todo se limpia.
    mover(pan, 'touch', 20)
    expect(insignia()).toBeNull()
    expect(aviso()).toBeUndefined()
    mover(pan, 'touch', 100)
    expect(insignia()!.textContent).toBe('+2')
    // Al soltar: la insignia se va y el aviso queda como confirmación.
    soltar(pan, 'touch', 100)
    expect(insignia()).toBeNull()
    expect(aviso()).toBe('+2 · Pan')
  })

  test('a la izquierda la insignia es «−N» y no pasa de las unidades que hay', () => {
    montarLista({ mode: 'list' })
    const niv = el('niv')
    pointer(niv, 'pointerdown', { pointerType: 'touch', clientX: 200, clientY: 0 })
    mover(niv, 'touch', 150)
    expect(insignia()!.textContent).toBe('−1')
    expect(insignia()!.closest('[data-part="item"]')!.getAttribute('data-direction')).toBe('-1')
    mover(niv, 'touch', 20)
    expect(insignia()!.textContent).toBe('−2')
    expect(aviso()).toBe('−2 · Leche')
    soltar(niv, 'touch', 20)
    expect(insignia()).toBeNull()
  })

  test('sin efecto no hay insignia: izquierda sin unidades y derecha en lo que abre algo antes', () => {
    montarLista({ mode: 'list' })
    arrastrar(el('pan'), 'touch', 200, 100)
    expect(insignia()).toBeNull()
    expect(aviso()).toBeUndefined()
    cancelar(el('pan'))
    arrastrar(el('jamon'), 'touch', 0, 100)
    expect(insignia()).toBeNull()
  })

  test('cancelar el gesto quita la insignia y el aviso, y no llama a nada', () => {
    const { onActivate } = montarLista({ mode: 'list' })
    arrastrar(el('pan'), 'touch', 0, 100)
    expect(insignia()).toBeTruthy()
    cancelar(el('pan'))
    expect(insignia()).toBeNull()
    expect(aviso()).toBeUndefined()
    expect(onActivate).not.toHaveBeenCalled()
  })

  test('con ratón no hay insignia', () => {
    montarLista({ mode: 'list' })
    arrastrar(el('pan'), 'mouse', 0, 120)
    expect(insignia()).toBeNull()
  })

  test('el elemento se corre un poco con el dedo (acotado) y vuelve al soltar', () => {
    montarLista({ mode: 'list' })
    const pan = el('pan')
    const li = pan.closest<HTMLElement>('[data-part="item"]')!
    pointer(pan, 'pointerdown', { pointerType: 'touch', clientX: 0, clientY: 0 })
    mover(pan, 'touch', 50)
    expect(li.hasAttribute('data-swiping')).toBe(true)
    expect(li.style.getPropertyValue('--sk-item-collection-swipe-x')).toBe('15px')
    mover(pan, 'touch', 400)
    expect(li.style.getPropertyValue('--sk-item-collection-swipe-x')).toBe('24px')
    soltar(pan, 'touch', 400)
    expect(li.style.getPropertyValue('--sk-item-collection-swipe-x')).toBe('')
    expect(li.hasAttribute('data-swiping')).toBe(false)
  })

  for (const modo of ITEM_VIEW_MODES)
    test(`${modo}: la insignia aparece dentro del elemento que se arrastra y solo en él`, () => {
      montarLista({ mode: modo })
      arrastrar(el('pan'), 'touch', 0, 110)
      const b = document.querySelectorAll('[data-part="swipe-badge"]')
      expect(b.length).toBe(1)
      expect(b[0]!.textContent).toBe('+2')
      expect(b[0]!.closest('[data-part="item"]')).toBe(el('pan').closest('[data-part="item"]'))
      soltar(el('pan'), 'touch', 110)
      expect(document.querySelector('[data-part="swipe-badge"]')).toBeNull()
    })

  test('con el texto antiguo (sin {count}) sigue funcionando', () => {
    montarLista({ mode: 'list', texts: { ...texts, noticeIncrement: '+1 · {title}' } })
    tocar(el('pan'), 'touch', 0, 140)
    expect(aviso()).toBe('+1 · Pan')
  })

  test('en inglés el aviso lleva la cantidad', () => {
    montar(
      <SkinkitProvider locale="en">
        <ItemCollection items={[PAN]} onActivate={() => {}} onDecrement={() => {}} />
      </SkinkitProvider>,
    )
    tocar(el('pan'), 'touch', 0, 140)
    expect(aviso()).toBe('+3 · Pan')
  })

  test('solo lectura: ni insignia ni llamadas, solo el aviso al soltar', () => {
    const { onActivate, onDecrement } = montarLista({ mode: 'list', readOnly: true })
    arrastrar(el('pan'), 'touch', 0, 140)
    expect(insignia()).toBeNull()
    expect(aviso()).toBeUndefined()
    soltar(el('pan'), 'touch', 140)
    expect(aviso()).toBe('Solo lectura: no se puede modificar.')
    expect(onActivate).not.toHaveBeenCalled()
    expect(onDecrement).not.toHaveBeenCalled()
  })
})

describe('ItemCollection · solo lectura (sin permiso para modificar)', () => {
  test('se ve, no activa ni quita, y dice por qué', () => {
    const { host, onActivate, onDecrement } = montarLista({
      mode: 'list',
      readOnly: true,
      readOnlyBanner: 'Tu rol solo puede ver',
    })
    expect(texto(host, 'Tu rol solo puede ver')).toBeTruthy()
    expect(el('pan').getAttribute('aria-disabled')).toBe('true')
    click(el('pan'))
    expect(texto(host, 'Solo lectura: no se puede modificar.')).toBeTruthy()
    click(porAria(host, 'Quitar uno a Leche')[0]!)
    tocar(el('pan'), 'touch', 0, 80)
    expect(onActivate).not.toHaveBeenCalled()
    expect(onDecrement).not.toHaveBeenCalled()
    // El selector de vista y el detalle siguen funcionando.
    evento(el('pan'), 'contextmenu', { button: 2 })
    const d = dialogo()!
    expect(texto(d, 'No tienes permiso para modificar.')).toBeTruthy()
    expect(d.querySelector<HTMLButtonElement>('[data-part="add"]')!.disabled).toBe(true)
  })
})

describe('ItemCollection · estados', () => {
  for (const modo of ITEM_VIEW_MODES)
    test(`cargando (${modo}): esqueleto con la forma del modo, no una pantalla en blanco`, () => {
      const { host } = montarLista({ mode: modo as ItemViewMode, items: undefined })
      const estado = host.querySelector('[role="status"][aria-busy="true"]')!
      expect(estado.getAttribute('aria-label')).toBe('Cargando…')
      expect(estado.querySelectorAll('[data-part="skeleton-item"]').length).toBeGreaterThan(0)
      expect(host.querySelector('[data-part="item"]')).toBeNull()
    })

  test('vacío: pinta lo que el padre da y no el selector', () => {
    const { host } = montarLista({ items: [], empty: <p>Agrega cosas</p> })
    expect(host.textContent).toBe('Agrega cosas')
    expect(host.querySelector('[data-sk="item-view-selector"]')).toBeNull()
  })

  test('vacío sin guía: un texto por omisión; con null, nada', () => {
    const { host } = montarLista({ items: [] })
    expect(host.querySelector('[data-part="empty"]')!.textContent).toBe('Sin elementos')
    limpiar()
    const { host: h2 } = montarLista({ items: [], empty: null })
    expect(h2.textContent).toBe('')
  })

  test('error: mensaje con role=alert, «Reintentar» y sin lista', () => {
    const onRetry = mock(() => {})
    const { host } = montarLista({ error: 'Sin servidor', onRetry, hasMore: true, onShowMore: () => {} })
    const e = host.querySelector('[role="alert"]')!
    expect(e.textContent).toContain('Sin servidor')
    expect(host.querySelector('[data-part="item"]')).toBeNull()
    expect(host.querySelector('[data-part="more"]')).toBeNull()
    click(host.querySelector('[data-part="retry"]')!)
    expect(onRetry).toHaveBeenCalledTimes(1)
    limpiar()
    const { host: h2 } = montarLista({ items: [], error: true })
    expect(h2.querySelector('[role="alert"]')!.textContent).toContain('No se pudo cargar la lista.')
    expect(h2.querySelector('[data-part="retry"]')).toBeNull()
  })

  test('sin conexión: chip junto al título', () => {
    const { host } = montarLista({ offline: true })
    expect(texto(host, 'Sin conexión')).toBeTruthy()
    limpiar()
    const { host: h2 } = montarLista({ offline: false })
    expect(texto(h2, 'Sin conexión')).toBeUndefined()
  })

  test('tira de ayuda con ✕', () => {
    const onClose = mock(() => {})
    const { host } = montarLista({ help: { text: 'Mantén presionado', onClose } })
    expect(texto(host, 'Mantén presionado')).toBeTruthy()
    click(porAria(host, 'Cerrar ayuda')[0]!)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  test('«Ver más» solo cuando hay más', () => {
    const onShowMore = mock(() => {})
    const { host } = montarLista({ hasMore: true, onShowMore })
    click(host.querySelector('[data-part="more"]')!)
    expect(onShowMore).toHaveBeenCalledTimes(1)
    expect(host.querySelector('[data-part="more"]')!.textContent).toBe('Ver más cosas')
    limpiar()
    const { host: h2 } = montarLista({ hasMore: false, onShowMore })
    expect(h2.querySelector('[data-part="more"]')).toBeNull()
  })

  test('el aviso breve desaparece solo', async () => {
    montarLista({ mode: 'list' })
    tocar(el('pan'), 'touch', 0, 60)
    expect(document.querySelector('[data-part="notice"]')).toBeTruthy()
    await esperar(1700)
    expect(document.querySelector('[data-part="notice"]')).toBeNull()
  })
})

describe('ItemCollection · textos, idioma y accesibilidad', () => {
  test('región con nombre (label); sin label, el del idioma', () => {
    const { host } = montarLista()
    expect(host.querySelector('section')!.getAttribute('aria-label')).toBe('Cosas')
    limpiar()
    const h2 = montar(<ItemCollection items={[PAN]} onActivate={() => {}} onDecrement={() => {}} />)
    expect(h2.querySelector('section')!.getAttribute('aria-label')).toBe('Elementos')
  })

  test('en inglés por el provider, y `texts` pisa al diccionario', () => {
    const h = montar(
      <SkinkitProvider locale="en">
        <ItemCollection items={[CON_NIVEL]} onActivate={() => {}} onDecrement={() => {}} texts={{ viewButton: 'Layout' }} />
      </SkinkitProvider>,
    )
    expect(h.querySelector('section')!.getAttribute('aria-label')).toBe('Items')
    expect(h.querySelector('[data-part="trigger"]')!.getAttribute('aria-label')).toBe('Change view')
    expect(texto(h, 'Layout')).toBeTruthy()
    expect(h.querySelector('[role="group"]')!.getAttribute('aria-label')).toBe('Leche count: 2')
  })

  test('`SkinkitProvider messages` cambia un texto para todas las instancias', () => {
    const h = montar(
      <SkinkitProvider messages={{ itemCollection: { showMore: 'Más' } }}>
        <ItemCollection items={[PAN]} hasMore onShowMore={() => {}} onActivate={() => {}} onDecrement={() => {}} />
      </SkinkitProvider>,
    )
    expect(h.querySelector('[data-part="more"]')!.textContent).toBe('Más')
  })

  test('reenvía el ref a la <section> y esparce el resto de props', () => {
    const ref = createRef<HTMLElement>()
    const h = montar(
      <ItemCollection ref={ref} data-x="1" className="mio" items={[PAN]} onActivate={() => {}} onDecrement={() => {}} />,
    )
    expect(ref.current).toBe(h.querySelector('section'))
    expect(ref.current!.getAttribute('data-x')).toBe('1')
    expect(ref.current!.className).toContain('mio')
    expect(ref.current!.className).toContain('sk-item-collection')
  })

  test('todos los botones propios traen nombre accesible', () => {
    const { host } = montarLista({ mode: 'large' })
    for (const b of Array.from(host.querySelectorAll<HTMLElement>('button')))
      expect((b.getAttribute('aria-label') || b.textContent || '').trim().length).toBeGreaterThan(0)
  })
})

describe('ItemCollection · sin estilos propios (contrato data-*)', () => {
  test('el marcado no lleva utilidades de Tailwind ni colores en línea', () => {
    for (const modo of ITEM_VIEW_MODES) {
      const html = renderToStaticMarkup(
        <ItemCollection items={[PAN, CON_NIVEL]} mode={modo} onActivate={() => {}} onDecrement={() => {}} />,
      )
      const clases = Array.from(html.matchAll(/class="([^"]*)"/g)).flatMap((m) => m[1]!.split(/\s+/))
      // (los íconos de lucide traen sus propias clases `lucide-*`)
      expect(clases.filter((c) => c && !c.startsWith('sk-') && !c.startsWith('lucide'))).toEqual([])
      // El único style es la variable con el número de columnas.
      const estilos = Array.from(html.matchAll(/style="([^"]*)"/g)).map((m) => m[1])
      expect(estilos.every((s) => /^--sk-item-collection-columns:\d+;?$/.test(s!))).toBe(true)
      expect(html).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    }
  })
})
