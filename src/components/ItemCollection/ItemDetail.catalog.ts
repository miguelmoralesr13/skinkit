import type { ComponentSpec } from '../../catalog/types'

/** Fuente de la verdad de <ItemDetail>. Actualizar SIEMPRE que cambie ItemDetail.tsx. */
export const itemDetailSpec: ComponentSpec = {
  name: 'ItemDetail',
  dataSk: 'item-detail',
  category: 'Overlay',
  description:
    'Detalle de un elemento de ItemCollection dentro de un Dialog: imagen grande, título, valor, badge, descripción opcional, contenido propio (`renderDetail`), − N + o el botón de agregar, y ‹ › para ir al anterior o siguiente sin cerrar (también deslizando la imagen con dedo o lápiz, o con las flechas del teclado). Abrirlo no activa nada. Controlado: tú decides cuál está abierto.',
  extends: '—',
  props: [
    { name: 'items', type: 'T[]', required: true, description: 'La lista que se está viendo, en su orden; ‹ › la recorren con vuelta.' },
    { name: 'activeId', type: 'string', required: true, description: 'Id del elemento abierto. Si no está en `items`, no se pinta nada.' },
    { name: 'onChange', type: '(id: string) => void', required: true, description: 'Se pasó a otro elemento con ‹ ›, flechas o deslizando.' },
    { name: 'onClose', type: '() => void', required: true, description: 'Cerrar (Esc, ✕, fondo o «Listo»).' },
    { name: 'onActivate', type: '(item: T) => void', required: true, description: '«Agregar» (sin unidades) o «+».' },
    { name: 'onDecrement', type: '(item: T) => void', required: true, description: 'El «−».' },
    { name: 'readOnly', type: 'boolean', required: false, default: 'false', description: 'Deshabilita agregar y sumar y dice por qué (`texts.detailReadOnly`).' },
    { name: 'description', type: 'string | null', required: false, description: 'Párrafo bajo el valor; sin texto no se pinta.' },
    { name: 'renderDetail', type: '(item: T) => ReactNode', required: false, description: 'Contenido propio (filas de datos) bajo el valor.' },
    { name: 'texts', type: 'Partial<ItemCollectionTexts>', required: false, description: 'Textos propios: detailClose, detailPrevious, detailNext, detailPosition, detailAdd, detailDone, detailReadOnly, increment, decrement, countLabel.' },
  ],
  parts: [
    { name: 'root', description: '[data-sk=item-detail] [data-item-id] dentro del cuerpo del Dialog.' },
    { name: 'media', description: 'Caja de la imagen (recibe el deslizar) con thumb, previous, next y position.' },
    { name: 'thumb', description: 'Imagen o recuadro con la inicial.' },
    { name: 'previous / next / position', description: 'Botones ‹ › y «n de total» (aria-live); solo con 2 o más elementos.' },
    { name: 'info', description: 'Columna de datos: headline (value + badge), description, contenido propio, read-only, acciones.' },
    { name: 'add', description: 'Botón «Agregar» (sin unidades).' },
    { name: 'actions', description: 'Con unidades: stepper (decrement · count · increment) y «Listo» (done).' },
  ],
  examples: [
    { title: 'Controlado', code: "<ItemDetail items={items} activeId={abierto} onChange={setAbierto} onClose={() => setAbierto(null)} onActivate={agregar} onDecrement={quitar} renderDetail={(i) => <p>{i.subtitle}</p>} />" },
  ],
  usage: [
    'Normalmente lo abre ItemCollection (mantener presionado o clic derecho); úsalo suelto si pintas tú el listado.',
    'Un elemento con `directActivation: false` cierra el detalle de quien lo orquesta al activarse (lo hace ItemCollection); aquí `onActivate` es solo el aviso.',
  ],
  a11y: [
    'Dialog modal: foco atrapado, Esc cierra, título como nombre. ‹ › con aria-label; «n de total» en aria-live=polite; el conteo es role=status con nombre accesible.',
  ],
}
