// skinkit — componentes headless con un único sistema de tokens (color + forma) Tailwind-nativo.
export { SkinkitProvider, useSkinkitColorScheme, useSkinkitRefinements } from './provider/SkinkitProvider'
export type { SkinkitProviderProps, SkinkitRefinements } from './provider/SkinkitProvider'

// i18n — textos por defecto de la librería (es/en incluidos), ver src/i18n/
export {
  useSkinkitI18n,
  useSkinkitMessages,
  formatMessage,
  skinkitMessagesEs,
  skinkitMessagesEn,
  SKINKIT_MESSAGES,
  SkinkitI18nProvider,
} from './i18n'
export type { SkinkitMessages, SkinkitMessagesOverrides, SkinkitBuiltinLocale, SkinkitI18n } from './i18n'

export { Button } from './components/Button'
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/Button'

export { ButtonGroup } from './components/ButtonGroup'
export type { ButtonGroupProps, ButtonGroupOrientation } from './components/ButtonGroup'

export { Toggle } from './components/Toggle'
export type { ToggleProps, ToggleSize, ToggleTone } from './components/Toggle'
export { Keypad } from './components/Keypad'
export type { KeypadProps, KeypadClassNames } from './components/Keypad'
export { RangeSlider } from './components/RangeSlider'
export type { RangeSliderProps, RangeSliderValue, RangeSliderTone, RangeSliderClassNames } from './components/RangeSlider'
export { ChipGroup } from './components/ChipGroup'
export type { ChipGroupProps, ChipGroupOption } from './components/ChipGroup'

export { Toolbar } from './components/Toolbar'
export type { ToolbarProps, ToolbarSeparatorProps, ToolbarOrientation } from './components/Toolbar'

export { SplitButton } from './components/SplitButton'
export type { SplitButtonProps, SplitButtonItemProps } from './components/SplitButton'

export { CopyButton } from './components/CopyButton'
export type { CopyButtonProps } from './components/CopyButton'

export { Card } from './components/Card'
export type { CardProps } from './components/Card'

export { Input } from './components/Input'
export type { InputProps } from './components/Input'

export { Textarea } from './components/Textarea'
export type { TextareaProps } from './components/Textarea'

export { Checkbox } from './components/Checkbox'
export type { CheckboxProps } from './components/Checkbox'

export { Radio, RadioGroup } from './components/Radio'
export type { RadioProps, RadioGroupProps } from './components/Radio'

export { Switch } from './components/Switch'
export type { SwitchProps } from './components/Switch'

export { Select } from './components/Select'
export type { SelectProps } from './components/Select'

export { FileUpload } from './components/FileUpload'
export type { FileUploadProps, FileUploadVariant } from './components/FileUpload'

export { PasswordInput } from './components/PasswordInput'
export type { PasswordInputProps } from './components/PasswordInput'

export { PinInput } from './components/PinInput'
export type { PinInputProps, PinInputType, PinInputHandle } from './components/PinInput'

export { TimePicker } from './components/TimePicker'
export type { TimePickerProps } from './components/TimePicker'

export { RadioCardGroup, RadioCard } from './components/RadioCardGroup'
export type { RadioCardGroupProps, RadioCardProps } from './components/RadioCardGroup'
export { CheckboxCardGroup, CheckboxCard } from './components/CheckboxCardGroup'
export type {
  CheckboxCardGroupProps,
  CheckboxCardProps,
  CheckboxCardTone,
} from './components/CheckboxCardGroup'

export { Fieldset } from './components/Fieldset'
export type { FieldsetProps } from './components/Fieldset'

export { TagInput } from './components/TagInput'
export type { TagInputProps } from './components/TagInput'

export { Combobox } from './components/Combobox'
export type { ComboboxProps, ComboboxOption } from './components/Combobox'

export { MultiSelect } from './components/MultiSelect'
export type { MultiSelectProps, MultiSelectOption } from './components/MultiSelect'

export { Editable } from './components/Editable'
export type { EditableProps } from './components/Editable'

export { Calendar } from './components/Calendar'
export type {
  CalendarProps,
  CalendarBaseProps,
  CalendarSingleProps,
  CalendarMultipleProps,
  CalendarDayContext,
} from './components/Calendar'

export { DatePicker } from './components/DatePicker'
export type { DatePickerProps } from './components/DatePicker'

export { RangeCalendar } from './components/RangeCalendar'
export type { RangeCalendarProps, DateRange } from './components/RangeCalendar'

export { DateRangePicker } from './components/DateRangePicker'
export type { DateRangePickerProps } from './components/DateRangePicker'

export { Slider } from './components/Slider'
export type { SliderProps } from './components/Slider'

export { Rating } from './components/Rating'
export type { RatingProps } from './components/Rating'

export { SegmentedControl } from './components/SegmentedControl'
export type { SegmentedControlProps, SegmentedItemProps } from './components/SegmentedControl'

export { NumberInput } from './components/NumberInput'
export type { NumberInputProps } from './components/NumberInput'

export { Badge } from './components/Badge'
export type { BadgeProps, BadgeVariant, BadgeTone } from './components/Badge'

export { Avatar } from './components/Avatar'
export type { AvatarProps, AvatarSize } from './components/Avatar'

export { AvatarGroup } from './components/AvatarGroup'
export type { AvatarGroupProps } from './components/AvatarGroup'

export { Separator } from './components/Separator'
export type { SeparatorProps, SeparatorOrientation } from './components/Separator'

export { Stat } from './components/Stat'
export type { StatProps, StatTrend } from './components/Stat'

export { EmptyState } from './components/EmptyState'
export type { EmptyStateProps } from './components/EmptyState'

export { Timeline } from './components/Timeline'
export type {
  TimelineProps,
  TimelineItemProps,
  TimelineItemTone,
  TimelineAlign,
} from './components/Timeline'

export { DescriptionList } from './components/DescriptionList'
export type {
  DescriptionListProps,
  DescriptionItemProps,
  DescriptionListOrientation,
} from './components/DescriptionList'

export { Code } from './components/Code'
export type { CodeProps } from './components/Code'

export { Tag } from './components/Tag'
export type { TagProps, TagVariant } from './components/Tag'

export { Kbd } from './components/Kbd'
export type { KbdProps } from './components/Kbd'

export { Spinner } from './components/Spinner'
export type { SpinnerProps, SpinnerSize } from './components/Spinner'
export { SplashScreen, useSplashPhase } from './components/SplashScreen'
export type {
  SplashScreenProps,
  SplashState,
  SplashScreenClassNames,
  SplashPhase,
  UseSplashPhaseOptions,
} from './components/SplashScreen'
export { ChoiceTile } from './components/ChoiceTile'
export type { ChoiceTileProps, ChoiceTileSize, ChoiceTileClassNames } from './components/ChoiceTile'
export { DisplayInput } from './components/DisplayInput'
export type { DisplayInputProps, DisplayInputClassNames } from './components/DisplayInput'

export { Progress } from './components/Progress'
export type { ProgressProps } from './components/Progress'

export { Skeleton } from './components/Skeleton'
export type { SkeletonProps, SkeletonVariant } from './components/Skeleton'

export { RadialProgress } from './components/RadialProgress'
export type { RadialProgressProps, RadialTone } from './components/RadialProgress'

export { ScrollArea } from './components/ScrollArea'
export type { ScrollAreaProps, ScrollAreaOrientation } from './components/ScrollArea'

export { Meter } from './components/Meter'
export type { MeterProps, MeterTone } from './components/Meter'

export { AspectRatio } from './components/AspectRatio'
export type { AspectRatioProps } from './components/AspectRatio'

export { VisuallyHidden } from './components/VisuallyHidden'
export type { VisuallyHiddenProps } from './components/VisuallyHidden'

export { ColorSwatch } from './components/ColorSwatch'
export type { ColorSwatchProps, ColorSwatchSize } from './components/ColorSwatch'

export { Marquee } from './components/Marquee'
export type { MarqueeProps, MarqueeDirection } from './components/Marquee'

export { Highlight } from './components/Highlight'
export type { HighlightProps } from './components/Highlight'

export { AnimatedNumber } from './components/AnimatedNumber'
export type { AnimatedNumberProps } from './components/AnimatedNumber'

export { Blockquote } from './components/Blockquote'
export type { BlockquoteProps } from './components/Blockquote'

export { Sparkline } from './components/Sparkline'
export type { SparklineProps, SparklineTone } from './components/Sparkline'

export { Resizable } from './components/Resizable'
export type { ResizableProps, ResizableDirection } from './components/Resizable'

export { Countdown } from './components/Countdown'
export type { CountdownProps } from './components/Countdown'

export { Carousel } from './components/Carousel'
export type { CarouselProps, CarouselSlideProps } from './components/Carousel'

export { Tabs } from './components/Tabs'
export type { TabsProps, TabsTabProps, TabsPanelProps } from './components/Tabs'

export { Tooltip } from './components/Tooltip'
export type { TooltipProps, TooltipSide } from './components/Tooltip'

export { Alert } from './components/Alert'
export type { AlertProps, AlertVariant } from './components/Alert'

export { Banner } from './components/Banner'
export type { BannerProps, BannerVariant } from './components/Banner'

export { Breadcrumb } from './components/Breadcrumb'
export type { BreadcrumbProps, BreadcrumbItemProps } from './components/Breadcrumb'

export { Pagination } from './components/Pagination'
export type { PaginationProps } from './components/Pagination'

export { Disclosure } from './components/Disclosure'
export type { DisclosureProps, DisclosureContentProps, DisclosureTriggerProps } from './components/Disclosure'

export { Stepper } from './components/Stepper'
export type { StepperProps, StepProps, StepperOrientation, StepState } from './components/Stepper'

export { Tree } from './components/Tree'
export type { TreeProps, TreeItemProps } from './components/Tree'

export { List } from './components/List'
export type { ListProps, ListItemProps } from './components/List'

export { Flow, useFlow } from './components/Flow'
export type {
  Connection,
  EdgeChange,
  FlowClassNames,
  FlowControlsProps,
  FlowEdge,
  FlowHandleProps,
  FlowNode,
  FlowNodeComponentProps,
  FlowPosition,
  FlowProps,
  FlowViewport,
  HandleKind,
  HandlePosition,
  NodeChange,
  NodeTypes,
  UseFlowResult,
} from './components/Flow'

export { ZoneCanvas, applyZoneChanges, applyItemChanges } from './components/ZoneCanvas'
export type {
  CanvasPosition,
  CanvasSize,
  Item,
  ItemChange,
  ItemTone,
  ItemComponentProps,
  ItemTypes,
  ResizeHandlePosition,
  Zone,
  ZoneCanvasProps,
  ZoneChange,
  ZoneComponentProps,
  ZoneTypes,
} from './components/ZoneCanvas'

export { Menu } from './components/Menu'
export type { MenuProps, MenuItemProps, MenuSide } from './components/Menu'

export { Popover } from './components/Popover'
export type { PopoverProps, PopoverSide } from './components/Popover'

export { CommandMenu } from './components/CommandMenu'
export type { CommandMenuProps, CommandItem } from './components/CommandMenu'

export { HoverCard } from './components/HoverCard'
export type { HoverCardProps, HoverCardSide } from './components/HoverCard'

export { Dialog, ConfirmDialog, AlertDialog, PromptDialog } from './components/Dialog'
export type {
  DialogProps,
  DialogSize,
  DialogPlacement,
  ConfirmDialogProps,
  ConfirmTone,
  AlertDialogProps,
  PromptDialogProps,
} from './components/Dialog'

export { ToastProvider, useToast } from './components/Toast'
export type {
  ToastProviderProps,
  ToastOptions,
  ToastVariant,
  ToastPosition,
} from './components/Toast'

export { Accordion, useAccordion } from './components/Accordion'
export type {
  AccordionProps,
  AccordionItemProps,
  AccordionPanelProps,
  AccordionType,
} from './components/Accordion'

export { ComparisonSlider } from './components/ComparisonSlider'
export type { ComparisonSliderProps } from './components/ComparisonSlider'

export { Menubar } from './components/Menubar'
export type { MenubarProps, MenubarMenuProps, MenubarItemProps } from './components/Menubar'

export { BackTop } from './components/BackTop'
export type { BackTopProps } from './components/BackTop'

export { Prose } from './components/Prose'
export type { ProseProps } from './components/Prose'

export { Grid } from './components/Grid'
export type { GridProps, GridItemProps } from './components/Grid'

export { Stack } from './components/Stack'
export type { StackProps, StackDirection } from './components/Stack'

export { Container } from './components/Container'
export type { ContainerProps, ContainerSize } from './components/Container'

export { Spacer } from './components/Spacer'
export type { SpacerProps } from './components/Spacer'

export { Field } from './components/Field'
export type { FieldProps } from './components/Field'

export { InputGroup } from './components/InputGroup'
export type { InputGroupProps, InputGroupAddonProps } from './components/InputGroup'

export { Image } from './components/Image'
export type { ImageProps } from './components/Image'

export { Popconfirm } from './components/Popconfirm'
export type { PopconfirmProps } from './components/Popconfirm'

export { Topbar } from './components/Topbar'
export type {
  TopbarProps,
  TopbarItemProps,
  TopbarSearchProps,
  TopbarUserMenuProps,
  TopbarIconButtonProps,
  TopbarMenuToggleProps,
} from './components/Topbar'

export { Sidebar } from './components/Sidebar'
export type {
  SidebarProps,
  SidebarSectionProps,
  SidebarItemProps,
  SidebarActionProps,
  SidebarToggleProps,
  SidebarGroupProps,
  SidebarSize,
  NavTone,
} from './components/Sidebar'

export { BottomNav } from './components/BottomNav'
export type {
  BottomNavProps,
  BottomNavItemProps,
  BottomNavSheetProps,
  BottomNavSheetItemProps,
  BottomNavTone,
} from './components/BottomNav'

export { AppShell } from './components/AppShell'
export type { AppShellProps } from './components/AppShell'

export type { Responsive, Breakpoint } from './lib/responsive'

export { DataTable, useDataTable } from './components/DataTable'
export type {
  DataTableProps,
  DataTableModel,
  ColumnDef,
  ColumnAlign,
  CardRole,
  SortState,
  SortDir,
  ViewMode,
  PaginationMode,
  SelectionMode,
  RowKey,
  Row,
} from './components/DataTable'

export { VideoPlayer } from './components/VideoPlayer'
export type {
  VideoPlayerProps,
  VideoPlayerControlsProps,
  VideoPlayerPlayButtonProps,
  VideoPlayerSkipButtonProps,
  VideoPlayerTimeProps,
  VideoPlayerSeekProps,
  VideoPlayerVolumeButtonProps,
  VideoPlayerVolumeSliderProps,
  VideoPlayerPlaybackRateProps,
  VideoPlayerFullscreenButtonProps,
  VideoPlayerPipButtonProps,
} from './components/VideoPlayer'

export { AudioPlayer } from './components/AudioPlayer'
export type {
  AudioPlayerProps,
  AudioPlayerControlsProps,
  AudioPlayerPlayButtonProps,
  AudioPlayerSkipButtonProps,
  AudioPlayerTimeProps,
  AudioPlayerSeekProps,
  AudioPlayerVolumeButtonProps,
  AudioPlayerVolumeSliderProps,
  AudioPlayerPlaybackRateProps,
} from './components/AudioPlayer'

export { FilePreviewer } from './components/FilePreviewer'
export type { FilePreviewerProps, PreviewRenderer, FileKind, PreviewFile } from './components/FilePreviewer'

export { QRCode } from './components/QRCode'
export type { QRCodeProps, ErrorCorrectionLevel } from './components/QRCode'

export { TourProvider, useTour } from './components/Tour'
export type {
  TourProviderProps,
  TourActiveStep,
  TourConfig,
  TourFlowDef,
  TourFlowEntry,
  TourPlacement,
  TourStepDef,
  TourStepRenderContext,
  TourTrigger,
  UseTourEngineResult,
} from './components/Tour'
export { StackedBar } from './components/StackedBar'
export type { StackedBarProps, StackedBarSegment, StackedBarTone } from './components/StackedBar'
export { Heatmap, heatLevel } from './components/Heatmap'
export type { HeatmapProps, HeatmapAxisItem } from './components/Heatmap'
export { ScheduleGrid } from './components/ScheduleGrid'
export type { ScheduleGridProps, ScheduleGridAxisItem, ScheduleGridEntry } from './components/ScheduleGrid'
export { SortableList, moveItem } from './components/SortableList'
export type { SortableListProps, SortableListItemContext } from './components/SortableList'
export { LocationPicker } from './components/LocationPicker'
export type { LocationPickerProps, LatLng, TileInfo } from './components/LocationPicker'
export {
  ItemCollection,
  ItemViewSelector,
  ItemDetail,
  useItemGestures,
  ITEM_VIEW_MODE_ICONS,
  ITEM_VIEW_MODES,
  DEFAULT_ITEM_VIEW_MODE,
  ITEM_VIEW_MAX_LIMIT,
  PLACEHOLDER_TONES,
  HOLD_MS,
  HOLD_TOLERANCE_PX,
  SWIPE_THRESHOLD_PX,
  SWIPE_STEP_PX,
  SWIPE_MAX_QUANTITY,
  SWIPE_MAX_OFFSET_PX,
  swipeQuantity,
  swipeOffset,
  SWIPE_HORIZONTAL_RATIO,
  TWO_COLUMN_MIN_WIDTH,
  ASSUMED_WIDTH,
  isItemViewMode,
  safeItemViewMode,
  isRowMode,
  itemViewColumns,
  itemViewGap,
  itemViewLimit,
  itemViewLimitForPages,
  itemViewHasShowMore,
  swipeDirection,
  canSwipeWith,
  placeholderTone,
  placeholderInitial,
} from './components/ItemCollection'
export type {
  ItemCollectionProps,
  ItemCollectionItem,
  ItemCollectionTexts,
  ItemCollectionTextOverrides,
  ItemViewSelectorProps,
  ItemDetailProps,
  ItemGestureProps,
  UseItemGesturesOptions,
  ItemViewMode,
  PlaceholderTone,
} from './components/ItemCollection'
