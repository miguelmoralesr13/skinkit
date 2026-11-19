import type { ItemCollectionTexts } from './texts'

/**
 * Contrato genérico del listado con modos de vista (sin nada del negocio): cada dato que se pinta llega ya listo en
 * un `ItemCollectionItem`. Quien lo use convierte lo suyo a este tipo (o lo extiende con campos propios).
 */
export interface ItemCollectionItem {
  id: string
  title: string
  /** Segunda línea del modo `list` («Pieza · 24 en existencia · código»). */
  subtitle?: string
  /** Valor ya formateado (un precio, una fecha, un conteo). */
  value?: string
  /** Valor anterior, tachado (p. ej. el precio base cuando manda uno de nivel). */
  previousValue?: string | null
  /** Si viene, reemplaza al valor y se pinta como aviso («Sin precio»). */
  valueNotice?: string | null
  /** Imagen; sin ella, o si no baja, se pinta un recuadro de color con la inicial. */
  image?: string | null
  /** Etiqueta corta junto al valor («PIEZA», «KILO»). */
  badge?: string | null
  /** El badge dice algo fuera de lo común: las cuadrículas sin chip fijo solo lo muestran entonces. */
  badgeNotable?: boolean
  /** Unidades ya agregadas (con alguna aparece el `− N +`). */
  count?: number
  /**
   * `true` si activar el elemento suma una unidad sin pedir nada más (habilita el aviso «+1» al deslizar);
   * `false` si abre algo antes (cuánto, variantes…): el detalle se cierra para no taparlo y no hay «+1» que avisar.
   */
  directActivation?: boolean
}

/** Textos propios de una instancia: pisan al diccionario del idioma (y a lo que dé `SkinkitProvider messages`). */
export type ItemCollectionTextOverrides = Partial<ItemCollectionTexts>
