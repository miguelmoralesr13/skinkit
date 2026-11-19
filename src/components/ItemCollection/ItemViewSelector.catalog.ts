import type { ComponentSpec } from '../../catalog/types'

/** Fuente de la verdad de <ItemViewSelector>. Actualizar SIEMPRE que cambie ItemViewSelector.tsx. */
export const itemViewSelectorSpec: ComponentSpec = {
  name: 'ItemViewSelector',
  dataSk: 'item-view-selector',
  category: 'Navegación',
  description:
    'Botón «Vista ▾» con el menú de los modos de vista de un ItemCollection (ícono, nombre y una línea de ayuda por modo; el actual con paloma, nota opcional al pie). Compone Menu. Úsalo suelto si armas tu propio listado con `itemViewColumns` y `useItemGestures`; ItemCollection ya lo trae.',
  extends: "Omit<HTMLAttributes<HTMLDivElement>, 'onChange'>",
  props: [
    { name: 'mode', type: 'ItemViewMode', required: true, description: 'Modo activo (su ícono va en el botón).' },
    { name: 'onModeChange', type: '(mode: ItemViewMode) => void', required: true, description: 'Se eligió una opción del menú.' },
    { name: 'modes', type: 'readonly ItemViewMode[]', required: false, default: 'los siete', description: 'Modos que ofrece el menú, en ese orden.' },
    { name: 'texts', type: 'Partial<ItemCollectionTexts>', required: false, description: 'Textos propios: viewButton, viewButtonLabel, viewMenuTitle, viewMenuNote (nota al pie; vacía = no se pinta) y los nombres/ayudas de los modos.' },
    { name: 'ref', type: 'Ref<HTMLDivElement>', required: false, description: 'Ref a la raíz.' },
  ],
  parts: [
    { name: 'root', description: '[data-sk=item-view-selector]; envuelve un Menu.' },
    { name: 'trigger', description: 'Botón (del Menu) con el ícono del modo activo, «Vista» y la flecha.' },
    { name: 'content', description: 'Panel role=menu (del Menu), alineado a la derecha.' },
    { name: 'menu-title', description: 'Encabezado del panel.' },
    { name: 'item', description: 'Opción role=menuitemradio [data-mode] [aria-checked].' },
    { name: 'item-icon / item-text / item-name / item-help / item-check', description: 'Cuadro del ícono, bloque de texto, nombre, ayuda y paloma del modo activo.' },
    { name: 'menu-note', description: 'Nota al pie (solo si `texts.viewMenuNote` tiene texto).' },
  ],
  examples: [
    { title: 'Con nota', code: "<ItemViewSelector mode={modo} onModeChange={setModo} texts={{ viewMenuNote: 'Se guarda en este equipo' }} />" },
    { title: 'Solo algunos modos', code: "<ItemViewSelector mode={modo} onModeChange={setModo} modes={['list', 'cards', 'large']} />" },
  ],
  usage: [
    'Normalmente no lo usas directo: ItemCollection lo incluye. Úsalo si pintas tú los elementos.',
    'Una opción cierra el menú al elegirse. Flechas ↑↓ Home End navegan; Esc cierra.',
  ],
  a11y: [
    'Disparador con aria-label (`viewButtonLabel`), aria-haspopup=menu y aria-expanded; opciones menuitemradio con aria-checked; el foco va a la primera al abrir.',
  ],
}
