import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useOverlayRootProps } from '../../provider/overlayRoot'
import { ItemThumb, ItemValue } from './ItemCollectionParts'
import type { ItemCollectionItem } from './types'

export interface ItemDetailProps<T extends ItemCollectionItem = ItemCollectionItem> {
  /** El elemento que se previsualiza. */
  item: T
  /** Párrafo opcional bajo el valor; sin texto no se pinta. */
  description?: string | null
  /** Contenido propio (filas de datos) bajo el valor. Solo para leer: la previa no recibe toques. */
  renderDetail?: (item: T) => ReactNode
}

/**
 * ItemDetail headless — PREVIA flotante de un elemento (no un diálogo). El listado la muestra mientras el dedo o el
 * botón del ratón siguen presionados sobre el elemento (mantener ~450 ms o clic derecho) y la quita al soltar; quien
 * la monte suelto decide cuándo existe: se monta, se ve; se desmonta, desaparece.
 *
 * Es solo para mirar: foto grande, título, valor, badge, descripción y el contenido propio de `renderDetail`.
 * Sin fondo oscuro, sin foco atrapado, sin botones (agregar, ‹ ›, ✕, − N +): `pointer-events: none` deja el gesto
 * en el elemento de abajo. Va en un portal a `<body>`, centrada en el viewport y sin salirse de él.
 * Con `role="tooltip"` (no `dialog`): no toma el foco ni se anuncia sola.
 *
 * Contrato (portal a <body>, dentro de su propia raíz `[data-skinkit-root]` como los demás overlays, para heredar
 * claro/oscuro):
 *   [data-sk="item-detail"]   [data-item-id]  capa fija a pantalla completa, transparente, sin eventos
 *   [data-part="panel"]       la tarjeta (role=tooltip)
 *   [data-part="media"]       caja de la imagen
 *   [data-part="thumb"]       imagen o recuadro con la inicial
 *   [data-part="info"]        columna de datos
 *   [data-part="title"]       título del elemento
 *   [data-part="headline"] [data-part="value"] [data-part="badge"]  valor y etiqueta
 *   [data-part="description"] párrafo opcional
 */
export function ItemDetail<T extends ItemCollectionItem = ItemCollectionItem>({
  item,
  description,
  renderDetail,
}: ItemDetailProps<T>) {
  const id = useId()
  const overlayRoot = useOverlayRootProps()
  if (typeof document === 'undefined') return null
  const text = description?.trim() ?? ''
  return createPortal(
    <div data-skinkit-root="" {...overlayRoot} className="skinkit-root">
      <div data-sk="item-detail" data-item-id={item.id}>
        <div data-part="panel" role="tooltip" id={id}>
          <div data-part="media">
            <ItemThumb item={item} />
          </div>
          <div data-part="info">
            <p data-part="title">{item.title}</p>
            <div data-part="headline">
              <ItemValue item={item} />
              {item.badge ? <span data-part="badge">{item.badge}</span> : null}
            </div>
            {text ? <p data-part="description">{text}</p> : null}
            {renderDetail?.(item)}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
