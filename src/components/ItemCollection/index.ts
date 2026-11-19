export { ItemCollection } from './ItemCollection'
export type { ItemCollectionProps } from './ItemCollection'
export { ItemViewSelector, ITEM_VIEW_MODE_ICONS } from './ItemViewSelector'
export type { ItemViewSelectorProps } from './ItemViewSelector'
export { ItemDetail } from './ItemDetail'
export type { ItemDetailProps } from './ItemDetail'
export { useItemGestures } from './useItemGestures'
export type { ItemGestureProps, UseItemGesturesOptions } from './useItemGestures'
export type { ItemCollectionItem, ItemCollectionTextOverrides } from './types'
export type { ItemCollectionTexts } from './texts'
export {
  ASSUMED_WIDTH,
  DEFAULT_ITEM_VIEW_MODE,
  HOLD_MS,
  HOLD_TOLERANCE_PX,
  ITEM_VIEW_MAX_LIMIT,
  ITEM_VIEW_MODES,
  PLACEHOLDER_TONES,
  SWIPE_HORIZONTAL_RATIO,
  SWIPE_THRESHOLD_PX,
  SWIPE_STEP_PX,
  SWIPE_MAX_QUANTITY,
  SWIPE_MAX_OFFSET_PX,
  swipeQuantity,
  swipeOffset,
  TWO_COLUMN_MIN_WIDTH,
  canSwipeWith,
  isItemViewMode,
  isRowMode,
  itemViewColumns,
  itemViewGap,
  itemViewHasShowMore,
  itemViewLimit,
  itemViewLimitForPages,
  placeholderInitial,
  placeholderTone,
  safeItemViewMode,
  swipeDirection,
} from './viewModes'
export type { ItemViewMode, PlaceholderTone } from './viewModes'
// Los specs NO se re-exportan acá; se registran en src/catalog/index.ts.
