import type { ComponentSpec } from '../../catalog/types'

/** Fuente de la verdad de <ChoiceTile>. Actualizar SIEMPRE que cambie ChoiceTile.tsx. */
export const choiceTileSpec: ComponentSpec = {
  name: 'ChoiceTile',
  dataSk: 'choice-tile',
  category: 'Formulario',
  description:
    'Mosaico grande que contesta una pregunta con un solo clic (sin botón «Siguiente»): ícono en un cuadro tintado, título, nota y una variante destacada para el camino recomendado. Para asistentes de una pregunta por pantalla; en grupo se acomoda con <Grid>.',
  extends: "Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'>",
  props: [
    { name: 'title', type: 'ReactNode', required: true, description: 'Título de la opción.' },
    { name: 'icon', type: 'ReactNode', required: false, description: 'Ícono sobre el título, dentro de un cuadro tintado con el color primario (lleno si `highlighted`).' },
    { name: 'description', type: 'ReactNode', required: false, description: 'Nota corta debajo del título.' },
    { name: 'badge', type: 'ReactNode', required: false, description: 'Lo que va junto al título (una insignia «Pro», un contador).' },
    { name: 'highlighted', type: 'boolean', required: false, default: 'false', description: 'El camino recomendado o la opción ya elegida: borde de 2 px primario y cuadro del ícono lleno. Emite data-highlighted.' },
    { name: 'pressed', type: 'boolean', required: false, description: 'Para opciones que se marcan y desmarcan (tallas, colores): emite aria-pressed y borde de 2 px. Sin valor no es un botón de alternar.' },
    { name: 'size', type: "'sm' | 'md'", required: false, default: "'md'", description: '`md` para preguntas con pocas opciones grandes; `sm` (menos alto) para listas de opciones.' },
    { name: 'type', type: "'button' | 'submit' | 'reset'", required: false, default: "'button'", description: 'Tipo del botón; por omisión no envía formularios.' },
    { name: 'classNames', type: '{ icon?, title?, badge?, description? }', required: false, description: 'Clases adicionales por sub-parte.' },
  ],
  parts: [
    { name: 'root', description: '<button> con data-size, data-highlighted y aria-pressed.' },
    { name: 'icon', description: 'Cuadro del ícono (aria-hidden).' },
    { name: 'title', description: 'Título; incluye la parte badge.' },
    { name: 'badge', description: 'Lo que va junto al título.' },
    { name: 'description', description: 'Nota debajo del título.' },
  ],
  examples: [
    {
      title: 'Caminos de una pregunta, el recomendado destacado',
      code: `<Grid cols={1} gap={3} role="group" aria-label="¿Cómo lo agregas?">
  <ChoiceTile highlighted autoFocus icon={<ScanLine />} title="Escanear" description="Con la cámara o el lector" onClick={escanear} />
  <ChoiceTile icon={<Pencil />} title="Escribirlo" description="Nombre y precio a mano" onClick={escribir} />
</Grid>`,
    },
    { title: 'Opción compacta que se marca', code: '<ChoiceTile size="sm" pressed={elegidas.includes("M")} title="M" onClick={() => alternar("M")} />' },
    { title: 'Con insignia', code: '<ChoiceTile icon={<Sparkles />} title="Con foto" badge={<Badge>Pro</Badge>} disabled />' },
  ],
  usage: [
    'Úsalo cuando la pantalla hace UNA pregunta y cada respuesta lleva al siguiente paso: el clic contesta y avanza, sin botón «Siguiente».',
    'Destaca a lo más una opción (el camino recomendado o la respuesta ya elegida).',
    'Para selección múltiple usa `pressed` en cada mosaico y un botón aparte para continuar.',
    'Agrúpalos con <Grid> (o un contenedor con role="group" y aria-label con la pregunta).',
    'NO lo uses para formularios con varias preguntas a la vez: ahí van RadioCardGroup o CheckboxCardGroup.',
    'La tipografía del título usa `--font-sk-display` si la app la define; los colores, solo tokens (surface, surface-2, border, primary, on-primary, text, text-muted).',
  ],
  a11y: [
    'Es un <button> real: Tab, Intro y Espacio funcionan; foco visible con contorno primario.',
    'El ícono es decorativo (aria-hidden): el nombre accesible sale del título y la nota.',
    'Con `pressed` expone aria-pressed para que el lector de pantalla diga si está marcado.',
    '`autoFocus` en la primera opción deja la pregunta lista para el teclado.',
  ],
}
