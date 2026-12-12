# Changelog

## 0.14.0

Versión menor, **solo suma** (nada existente cambia): dos piezas para asistentes de una pregunta por pantalla.

- **`<ChoiceTile>`** (Formulario): mosaico grande que contesta con un clic, sin botón «Siguiente». Ícono en cuadro tintado (`icon`), `title`, `description`, `badge` junto al título y `highlighted` para el camino recomendado (borde de 2 px y cuadro del ícono lleno). `pressed` emite `aria-pressed` para opciones que se marcan; `size` `md` | `sm`. Es un `<button type="button">` con ref y props nativas.
- **`<DisplayInput>`** (Formulario): el campo grande de la pantalla, centrado y enorme, con `prefix` y `suffix` («$ 65 / pieza») o texto grande. `numeric` pone la cifra en la tipografía de display (text-4xl, 5xl desde md) e `inputMode="decimal"`. El ref va al `<input>`; ancho máximo por `--sk-display-input-max-w` (28rem).
- Ambos toman la tipografía de `--font-sk-display` si la app la define (si no, `--font-sk-sans`); colores solo por tokens. Sin textos por omisión (no hay i18n nuevo).
- Estilos en `choice-tile.css` y `display-input.css`, fichas en `ChoiceTile.catalog.ts` y `DisplayInput.catalog.ts`, pruebas junto a cada componente.

## 0.13.0

Versión menor, **solo suma** (nada existente cambia): `SplashScreen` y `useSplashPhase`, la pantalla de arranque que cubre la app mientras carga y se levanta como un cajón al entrar.

- **`<SplashScreen>`** (Feedback): capa fija a pantalla completa con ranura de ilustración (`illustration`), `title`, `message` y `actions`. Estados `loading`, `slow`, `offline`, `error` y `enter`. En `enter` la ilustración salta, estalla un aro y la cortina sube (0.9 s) revelando la app ya montada debajo; `onExited` avisa al terminar para desmontarla.
- **`useSplashPhase(activo, { slowAfter = 6000, giveUpAfter = 12000 })`**: cuenta los tiempos de la espera (`idle` → `loading` → `slow` → `timeout`); qué mostrar en cada fase lo decide quien lo usa.
- Respeta `prefers-reduced-motion` (y la prop `reducedMotion`): sin caída, aro ni cortina; en `enter` se llama `onExited` de inmediato.
- Solo tokens (`surface`, `text`, `text-muted`, `primary`); sin ilustración propia ni textos por omisión (no hay i18n nuevo).
- Estilos en `src/styles/components/splash-screen.css`, ficha en `SplashScreen.catalog.ts`, pruebas en `SplashScreen.test.tsx`.

## 0.12.1

Parche compatible: las utilidades de Tailwind que publica `skinkit/styles/base` ya no pisan las del consumidor.

- **Antes:** el CSS compilado traía `.hidden`, `.flex`, `.grid`, `.block`, `.border`, `.gap-2`, `.py-2`… en la capa `utilities`. Como esa hoja llega después de la del consumidor, le ganaba a sus variantes: `hidden sm:flex` se quedaba oculto, `flex sm:hidden` siempre visible, `border border-2` en 1 px, `gap-2 md:gap-4` sin cambiar.
- **Ahora:** van en la subcapa `utilities.skinkit`. Las reglas directas de `utilities` (las del build de Tailwind del consumidor) ganan siempre a sus subcapas, con cualquier orden de carga.
- **Quien no tiene Tailwind:** mismas clases, y siguen ganándole a `components`. Sin cambios de API ni de marcado.
- **Revisa al actualizar:** las variantes que antes no se aplicaban ahora sí; si algo dependía de eso, se verá distinto.
- `src/styles/index.css` importa Tailwind por partes y declara `@layer theme, base, components, utilities`. Prueba nueva: `src/test/capas-css.test.ts`.

## 0.12.0

Versión menor con un **cambio de API en `ItemCollection` / `ItemDetail`** (el componente es de 0.10, aún en uso temprano): el detalle deja de ser un modal y pasa a ser **solo una previa flotante**.

### Previa, no modal
- Al mantener presionado un elemento (~450 ms, con dedo, lápiz o ratón) o al presionar el botón derecho del ratón aparece una previa centrada en el viewport con la foto, el título, el valor, el badge, la descripción y el `renderDetail` de quien usa la librería. **Se ve mientras el dedo o el botón siguen presionados y se quita al soltar** (o al cancelarse el gesto, o si el dedo arrastra de lado). Un arrastre horizontal antes de los 450 ms ya cancelaba el «mantener»; ahora, con la previa a la vista, también la quita (el recorrido no suma ni cuenta como toque).
- Sin fondo oscuro, sin foco atrapado y sin botones (ni «Agregar», ni ‹ ›, ni ✕, ni − N + ni «Listo»). `pointer-events: none` en la capa: el gesto sigue siendo del elemento. `role="tooltip"` (ya no `dialog` / `aria-modal`). Portal a `<body>` dentro de su propia raíz `[data-skinkit-root]` (hereda claro/oscuro como los demás overlays). Solo tokens de skinkit.
- Clic derecho: la previa sale al presionar y se quita al soltar; el menú contextual del navegador se suprime solo sobre el elemento. Con ratón la previa mantiene el puntero capturado, así que soltar siempre llega aunque el cursor se salga del elemento.
- Teclado (decisión mínima): agregar sigue siendo Enter / Espacio sobre el elemento (el botón). La tecla de menú o Shift+F10 muestra la previa y se quita con otra tecla, Esc o al perder el foco. No se usa «mantener Enter»: chocaría con el clic que activa.

### Cambios de API (rompen)
- `ItemDetail` ya no es un diálogo: sus props son solo `item`, `description?` y `renderDetail?`. Se quitan `items`, `activeId`, `onChange`, `onClose`, `onActivate`, `onDecrement`, `readOnly`, `texts` y toda la navegación ‹ ›. Montarlo la muestra; desmontarlo la quita.
- Partes del contrato que desaparecen: `previous`, `next`, `position`, `add`, `actions`, `stepper`, `decrement`, `count`, `increment`, `done`, `read-only`. Nuevas: `panel` (la tarjeta, `role=tooltip`) y `title`.
- Textos que se quitan del diccionario `itemCollection` (es/en y `SkinkitProvider messages`): `detailClose`, `detailPrevious`, `detailNext`, `detailPosition`, `detailAdd`, `detailDone`, `detailReadOnly`. Quien los pase en `texts` debe quitarlos (error de tipos). Siguen: `add` (botón del modo `large`), `increment`, `decrement`, `countLabel`, `readOnly` y los demás.
- `ItemCollection`: `onDetailOpen(item)` ahora avisa que se **mostró la previa** (ya no hay «se pasó a otro con ‹ ›»). `renderDetail` y `getDescription` siguen, para leer: no pongas botones ahí. Con la previa a la vista ya no se apaga el deslizar de otros elementos (no hay modal que lo tape).
- `useItemGestures`: opción nueva `onHoldEnd(id)` (siempre sigue a un `onHold`: soltar, cancelar, arrastre de lado, otra tecla o perder el foco). `onHold` ahora también se llama al presionar el botón derecho (antes, al soltarlo vía `contextmenu`). `ItemGestureProps` suma `onKeyDown` y `onBlur`; si armas tu propio listado, pégalos junto a los demás. El botón central del ratón no es un gesto.
- Sin cambios: `onActivate(item, quantity?)`, `onDecrement(item, quantity?)`, deslizar varios con insignia y aviso en vivo (0.11.0), `directActivation`, los siete modos y los estados.

## 0.11.0

Versión menor, aditiva y compatible: en `ItemCollection`, deslizar un elemento puede sumar o restar **varias unidades** según la distancia, con indicador en vivo.

- **Cantidad por distancia**: `swipeQuantity(dx)` (nueva, pura, exportada): 0 bajo 40 px, 1 de 40 a 87 px y una más por cada 48 px (`SWIPE_STEP_PX`), tope 20 (`SWIPE_MAX_QUANTITY`). Un deslizamiento corto sigue valiendo 1.
- `ItemCollection`: `onActivate(item, quantity?)` y `onDecrement(item, quantity?)` reciben la cantidad como segundo argumento (opcional; tocar, el «+», el «−» y «Agregar» llaman con `1`; un consumidor que lo ignore sigue sumando de una en una). A la derecha suma `n` solo si el elemento es `directActivation` (si abre algo antes, llega `1`); a la izquierda resta `min(n, count)`.
- **Indicador en vivo**: mientras se arrastra, el aviso (`[data-part="notice"]`, aria-live) dice «+N · título» / «−N · título» y sobre el elemento aparece la insignia `[data-part="swipe-badge"]` (aria-hidden; éxito a la derecha, aviso a la izquierda) que cambia con la distancia; el elemento se corre hasta 24 px con el dedo (visual, sin mover el layout) y todo se quita al soltar o cancelar. El aviso queda unos segundos como confirmación. Funciona en los siete modos y en claro/oscuro, solo con tokens. En solo lectura no hay indicador.
- `useItemGestures`: `onSwipe(id, direction, quantity)` recibe la cantidad al soltar; opciones nuevas `onSwipeProgress(id, direction, quantity)` (solo cuando cambian dirección o cantidad; `0, 0` al volver bajo el umbral, soltar o cancelar) y `onSwipeOffset(id, dx)`. Un arrastre que ya cuenta como deslizar cancela el «mantener».
- Textos: `noticeIncrement` y `noticeDecrement` ahora llevan `{count}` además de `{title}` («+{count} · {title}»); una cadena propia sin `{count}` sigue funcionando.
- Exporta también `SWIPE_STEP_PX`, `SWIPE_MAX_QUANTITY`, `SWIPE_MAX_OFFSET_PX` y `swipeOffset`.

## 0.10.0

Versión menor, aditiva y compatible: un componente nuevo (con dos piezas sueltas) y un arreglo de teclado en `Menu`. Sin usar lo nuevo, el marcado y el CSS de lo existente no cambian.

### Componentes nuevos
- `ItemCollection`: listado de elementos con siete modos de vista (`cards`, `list`, `list-image`, `image-grid`, `named-grid`, `dense`, `large`; el último, de letra y botones grandes para personas adultas). Incluye el selector «Vista», el detalle al mantener presionado (~450 ms; clic derecho en escritorio) con anterior/siguiente, deslizar a la derecha = `onActivate` y a la izquierda = `onDecrement` (solo touch/pen), tira de ayuda descartable, «Ver más» y los estados cargando (esqueleto con la forma del modo), vacío, error con «Reintentar», sin conexión y solo lectura. Genérico (`items` con título, subtítulo, imagen, valor, badge y unidades; callbacks `onActivate` / `onDecrement` / `onDetailOpen`; contenido propio del detalle con `renderDetail`). Modo controlado (`mode` + `onModeChange`) o no (`defaultMode`).
- `ItemViewSelector` e `ItemDetail`: las dos piezas del anterior, exportadas por si armas tu propio listado.
- Helpers exportados: `useItemGestures`, `ITEM_VIEW_MODES`, `safeItemViewMode`, `itemViewColumns`, `itemViewLimit` / `itemViewLimitForPages` (paginación por modo), `swipeDirection`, `placeholderTone` / `placeholderInitial`…
- Textos: diccionario `itemCollection` en es y en (modos, avisos, botones); se pisan por instancia con `texts` o para todo el árbol con `SkinkitProvider messages`. CSS en `item-collection.css`, `item-view-selector.css` e `item-detail.css`, con variables `--sk-item-collection-*`.

### Arreglos
- `Menu`: la navegación por teclado (foco inicial y ↑ ↓ Home End) ahora también recorre los ítems con `role="menuitemradio"` / `menuitemcheckbox` (antes solo `menuitem`). Los `menuitem` siguen igual.

## 0.9.3

Aditiva y compatible; reúne la 0.9.2 (token `--text-sk-xs`, sin publicar aparte) y tres huecos que Caxuela halló al migrar.

- `RangeSlider`: prop opt-in `wrap` para ejes cíclicos como las horas del día. `[22, 2]` en 0–24 es de 22:00 a 02:00. `value` va en `[min, max)`, `minDistance` se mide sobre el arco y los pulgares nunca se rebasan. El riel pinta el arco partido en dos tramos (`data-part="range-wrap"`, `data-wrap` y `data-crossing` en la raíz). Sin `wrap` no cambia nada.
- `Calendar`: props opt-in `month` (mes visible controlado) y `onMonthChange(month)`: permiten navegar dos calendarios a la par o saltar a un mes. Sin ellas funciona como siempre.
- `SortableList`: en contenedores de 28rem o menos (container query) los botones Subir/Bajar/Quitar bajan a su propia fila bajo el campo, en vez de dejarlo en ~70 px. Marcado sin cambios; la raíz declara `container-type: inline-size` (no la uses en un padre que se ajuste a su contenido). `SortableList` es nuevo de 0.9.0.

## 0.9.2

Aditiva y compatible: solo agrega un escalón a la escala tipográfica.

- Token nuevo `--text-sk-xs` (0.75rem, 12px) con su `--text-sk-xs--line-height` (1rem): genera la clase
  `text-sk-xs` (tamaño + interlineado; `leading-*` sigue mandando). Antes `text-sk-xs` no existía y el texto
  heredaba el tamaño del contenedor. `--text-sk-sm/md/lg` no cambian. Un consumidor que pisa la escala por
  tema define también `--text-sk-xs` (si no, toma el valor por omisión).

## 0.9.0

Versión menor: **todo es aditivo y opt-in**. Sin activar nada, el marcado y el CSS efectivo de los componentes
existentes son los mismos que en 0.8.3 (fijado con pruebas contra una base de 0.8.3). Quien usa `^0.x` no la recibe sola.

### Componentes nuevos
- `Keypad`: teclado numérico en pantalla (dígitos, borrar, limpiar, atajos, `onSubmit`, teclado físico, `captureKeys`); emite enteros de la unidad menor, `decimals` solo afecta al display.
- `RangeSlider`: control de dos extremos (`role=slider`, teclado, arrastre, `minDistance`, partes `track`/`range`/`thumb-start`/`thumb-end`).
- `StackedBar`: barra apilada con segmentos por tono, `role="img"` con `aria-label` generado, leyenda y ancho mínimo para valores pequeños.
- `Heatmap`: matriz de calor como `<table>` accesible; intensidad por `color-mix`; celda «aún no aplica» distinta de 0; el número siempre se escribe.
- `ScheduleGrid`: rejilla filas × columnas con encabezados fijos, varias entradas por celda con `data-state`, celdas vacías accionables, scroll horizontal propio y teclado tipo grid.
- `SortableList`: lista editable y reordenable (agregar, quitar, arrastre, Subir/Bajar, Alt+flechas), numeración automática y anuncios `aria-live`.
- `LocationPicker`: selector de ubicación con pin arrastrable, radio y campos numéricos sobre teselas de proveedor inyectable (`tileUrl`/`renderTiles`); sin proveedor ni red degrada a cuadrícula + campos y no hace peticiones a terceros.

### Props nuevas (opcionales)
- `PinInput`: `autoFocus`, `onClear`, `ref` (`focus()`/`clear()`) y `keypad` (teclado en pantalla).
- `Calendar`: `mode="multiple"` (toque, arrastre, teclado) y `marks`/`markLabels`/`renderDay`.
- `Field`: `associateLabel`. `SegmentedControl`: `scrollable`. `FileUpload`: `anchored`.
- `Popover`, `DatePicker` y `DateRangePicker`: `portal` (panel en `document.body`, se voltea y recorta a la ventana).
- `Disclosure.Trigger`: `badge`. `BottomNav.Item`: `badge`. `Badge`: `variant="soft"` + `tone`.
- `Sidebar`: `flyout` (con `collapsed`, el flyout se abre al tocar/clic y por teclado).
- `ZoneCanvas`: `readOnly`, `items[].tone`, `onItemClick`; genéricos `ZoneCanvas<TItem>`, `applyItemChanges<T>`, `applyZoneChanges<T>`.
- `SkinkitProvider`: `refinements` (activa todas) y sueltas `variantPriority` (en `Button`, `variant` manda sobre el fondo y `tone` sobre el color), `scopedNav` (los items del `Sidebar` no estilan los de un `Menu` anidado), `scopedBody` (el relleno de `Card`/`Dialog` no alcanza a un `Alert` anidado) e `inheritColorScheme` (los portales copian el modo claro/oscuro). Hook `useSkinkitRefinements`.
- Tokens de grosor de borde `--border-sk-width`, `--sk-card-border-width`, `--sk-alert-border-width`, `--sk-input-field-border-width` (valor por omisión 1px: sin cambio visual).
- i18n: claves nuevas `keypad`, `rangeSlider`, `heatmap`, `locationPicker`, `scheduleGrid`, `sortableList`.

## 0.8.3

- `Checkbox`, `Radio` y `Switch` anclan su input nativo oculto (`position: relative` en la raíz). Antes el input
  absoluto se colocaba respecto a otro contenedor y, al marcar una casilla dentro de un `Dialog` con desplazamiento,
  el navegador movía el panel para enfocarlo: se perdía el encabezado, el pie subía y el diálogo quedaba en blanco.
- El panel de `Dialog` usa `overflow: clip` (antes solo `hidden`): no se puede desplazar por código; el cuerpo sigue
  desplazándose igual. Sin cambios de API.

## 0.8.2

- `Dialog` ya no re-enfoca su panel cuando el padre pasa un `onClose` nuevo en cada render: antes,
  un campo dentro del diálogo cuyo valor vive en el padre perdía el foco después de cada letra. El
  foco, el bloqueo de scroll y el teclado se preparan solo al abrir; Esc llama siempre al `onClose`
  más reciente. Sin cambios de API.
- Pruebas con DOM (happy-dom, `src/test/dom.ts`) para los componentes que se montan con
  `react-dom/client`.

## 0.8.1

- `NumberInput` acepta `aria-label` y `aria-labelledby` y los pone en el `<input>` real: antes se
  descartaban y un campo sin `label` visible (una cantidad dentro de una fila) quedaba sin nombre
  para lectores de pantalla. Props opcionales; sin ellas el comportamiento es el mismo.
- Primera prueba de la librería (`bun run test`, `bun test src`, con `react-dom/server`).

## 0.8.0

- Nuevo `ChipGroup`: selección con chips en forma de píldora (una o varias), construido sobre `Toggle`.
- `ToggleTone` ahora se exporta desde la raíz.
