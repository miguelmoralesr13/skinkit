import { forwardRef, type HTMLAttributes } from 'react'
import {
  Check,
  ChevronDown,
  Grid3x3,
  Image as ImageIcon,
  LayoutGrid,
  LayoutList,
  List,
  PanelTop,
  Type,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cx } from '../../lib/cx'
import { Menu } from '../Menu'
import { modeTexts, useItemCollectionTexts, type ItemCollectionTexts } from './texts'
import { ITEM_VIEW_MODES, type ItemViewMode } from './viewModes'

/** Un ícono por modo (el del botón es el del modo activo). */
export const ITEM_VIEW_MODE_ICONS: Record<ItemViewMode, LucideIcon> = {
  cards: LayoutGrid,
  list: List,
  'list-image': LayoutList,
  'image-grid': ImageIcon,
  'named-grid': PanelTop,
  dense: Grid3x3,
  large: Type,
}

export interface ItemViewSelectorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Modo activo. */
  mode: ItemViewMode
  onModeChange: (mode: ItemViewMode) => void
  /** Modos que ofrece el menú, en ese orden. Por omisión los siete. */
  modes?: readonly ItemViewMode[]
  /** Textos propios de esta instancia (pisan al diccionario). */
  texts?: Partial<ItemCollectionTexts>
}

/**
 * ItemViewSelector headless — botón «Vista ▾» con el menú de los modos de vista (ícono, nombre y una línea de
 * ayuda; el actual con paloma). Compone `Menu`: abre al clic, cierra con Esc / clic afuera / elegir, y las flechas
 * recorren las opciones.
 *
 * Contrato:
 *   [data-sk="item-view-selector"]   raíz (envuelve el Menu)
 *   [data-part="trigger"]            botón con ícono del modo activo, nombre y flecha  (del Menu)
 *   [data-part="content"]            panel del menú (role=menu)                         (del Menu)
 *   [data-part="menu-title"]         encabezado del panel
 *   [data-part="item"]               [data-mode] [aria-checked]  una opción (role=menuitemradio)
 *   [data-part="item-icon"]          cuadro con el ícono del modo
 *   [data-part="item-name"] [data-part="item-help"]   nombre y ayuda del modo
 *   [data-part="menu-note"]          nota al pie (solo si hay texto)
 */
export const ItemViewSelector = forwardRef<HTMLDivElement, ItemViewSelectorProps>(function ItemViewSelector(
  { mode, onModeChange, modes = ITEM_VIEW_MODES, texts, className, ...rest },
  ref,
) {
  const t = useItemCollectionTexts(texts)
  const CurrentIcon = ITEM_VIEW_MODE_ICONS[mode]
  return (
    <div ref={ref} data-sk="item-view-selector" className={cx('sk-item-view-selector', className)} {...rest}>
      <Menu>
        <Menu.Trigger aria-label={t.viewButtonLabel}>
          <CurrentIcon size={18} aria-hidden="true" />
          <span>{t.viewButton}</span>
          <ChevronDown size={14} aria-hidden="true" />
        </Menu.Trigger>
        <Menu.Content aria-label={t.viewMenuTitle}>
          <div data-part="menu-title">{t.viewMenuTitle}</div>
          {modes.map((m) => {
            const Icon = ITEM_VIEW_MODE_ICONS[m]
            const active = m === mode
            const { name, help } = modeTexts(t, m)
            return (
              <Menu.Item
                key={m}
                role="menuitemradio"
                aria-checked={active}
                data-mode={m}
                onSelect={() => onModeChange(m)}
              >
                <span data-part="item-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span data-part="item-text">
                  <span data-part="item-name">{name}</span>
                  <span data-part="item-help">{help}</span>
                </span>
                {active ? <Check size={18} data-part="item-check" aria-hidden="true" /> : null}
              </Menu.Item>
            )
          })}
          {t.viewMenuNote ? <div data-part="menu-note">{t.viewMenuNote}</div> : null}
        </Menu.Content>
      </Menu>
    </div>
  )
})
