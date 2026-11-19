import type { ComponentSpec } from '../../catalog/types'

/** Fuente de la verdad de <ItemDetail>. Actualizar SIEMPRE que cambie ItemDetail.tsx. */
export const itemDetailSpec: ComponentSpec = {
  name: 'ItemDetail',
  dataSk: 'item-detail',
  category: 'Overlay',
  description:
    'PREVIA flotante de un elemento de ItemCollection (no es un modal): foto grande, título, valor, badge, descripción opcional y contenido propio (`renderDetail`). ItemCollection la muestra mientras el dedo o el botón del ratón siguen presionados sobre el elemento (mantener ~450 ms o clic derecho) y la quita al soltar. Sin fondo oscuro, sin foco atrapado y sin botones; `pointer-events: none` para que el gesto siga siendo del elemento. Portal a <body>, centrada en el viewport sin salirse. Montarla la muestra y desmontarla la quita.',
  extends: '—',
  props: [
    { name: 'item', type: 'T extends ItemCollectionItem', required: true, description: 'El elemento que se previsualiza.' },
    { name: 'description', type: 'string | null', required: false, description: 'Párrafo bajo el valor; sin texto no se pinta.' },
    { name: 'renderDetail', type: '(item: T) => ReactNode', required: false, description: 'Contenido propio (filas de datos) bajo el valor. Solo lectura: la previa no recibe toques.' },
  ],
  parts: [
    { name: 'root', description: '[data-sk=item-detail] [data-item-id]: capa fija transparente a pantalla completa, sin eventos, en un portal a <body>.' },
    { name: 'panel', description: 'La tarjeta (role=tooltip), centrada, de ancho máximo acotado.' },
    { name: 'media', description: 'Caja de la imagen (arriba en angosto, a la izquierda desde `sm`).' },
    { name: 'thumb', description: 'Imagen o recuadro con la inicial.' },
    { name: 'info', description: 'Columna de datos: title, headline (value + badge), description y el contenido propio.' },
  ],
  examples: [
    { title: 'Suelta (la montas mientras dure el gesto)', code: "{previa ? <ItemDetail item={previa} description={previa.subtitle} renderDetail={(i) => <p>{i.subtitle}</p>} /> : null}" },
  ],
  usage: [
    'Normalmente la muestra ItemCollection; úsala suelta solo si pintas tú el listado con `useItemGestures` (`onHold` la monta y `onHoldEnd` la desmonta).',
    'Es una previa para mirar: no pongas botones ni campos en `renderDetail`, no recibirán toques ni foco.',
  ],
  a11y: [
    'role=tooltip, no dialog: no atrapa el foco, no se anuncia sola y no tapa la pantalla con un fondo. Es ayuda visual: lo que muestra también está en el elemento o en tu contenido propio.',
    'Con teclado la previa sale con la tecla de menú o Shift+F10 sobre el elemento y se quita con otra tecla, Esc o al perder el foco; agregar sigue siendo Enter / Espacio.',
  ],
}
