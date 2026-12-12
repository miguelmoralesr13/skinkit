import type { ComponentSpec } from '../../catalog/types'

/** Fuente de la verdad de <DisplayInput>. Actualizar SIEMPRE que cambie DisplayInput.tsx. */
export const displayInputSpec: ComponentSpec = {
  name: 'DisplayInput',
  dataSk: 'display-input',
  category: 'Formulario',
  description:
    'El campo grande de una pantalla de una sola pregunta: el valor centrado y enorme, con prefijo y sufijo («$ 65 / pieza») o texto grande («Coca-Cola 600 ml»). Con `numeric` la cifra va en la tipografía de display y el teclado del teléfono es decimal.',
  extends: "Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'size'>",
  props: [
    { name: 'prefix', type: 'ReactNode', required: false, description: 'Antes del valor, grande y apagado (p. ej. «$»). Decorativo (aria-hidden).' },
    { name: 'suffix', type: 'ReactNode', required: false, description: 'Después del valor, más chico (p. ej. «/ pieza», «kg»).' },
    { name: 'numeric', type: 'boolean', required: false, default: 'false', description: 'Monto o cantidad: cifra enorme (text-4xl, text-5xl desde md) e inputMode="decimal" si no se pasa otro. Emite data-numeric.' },
    { name: 'aria-label', type: 'string', required: false, description: 'La pregunta: el campo no trae etiqueta visible, así que pasa aria-label o aria-labelledby.' },
    { name: 'classNames', type: '{ prefix?, field?, suffix? }', required: false, description: 'Clases adicionales por sub-parte. `className` va a la raíz.' },
  ],
  parts: [
    { name: 'root', description: '<label> con borde primario de 2 px; envuelve todo para que un clic en el prefijo enfoque el campo. Lleva data-numeric.' },
    { name: 'prefix', description: 'Prefijo (aria-hidden).' },
    { name: 'field', description: 'El <input> (recibe el ref y las props nativas).' },
    { name: 'suffix', description: 'Sufijo.' },
  ],
  examples: [
    {
      title: 'Precio con Intro para seguir',
      code: `<DisplayInput
  numeric
  autoFocus
  aria-label="¿A cuánto lo vendes?"
  prefix="$"
  suffix="/ pieza"
  value={precio}
  onChange={(e) => setPrecio(e.target.value)}
  onKeyDown={(e) => e.key === 'Enter' && seguir()}
/>`,
    },
    { title: 'Texto grande', code: '<DisplayInput aria-label="¿Cómo se llama?" placeholder="Coca-Cola 600 ml" maxLength={120} value={nombre} onChange={(e) => setNombre(e.target.value)} />' },
  ],
  usage: [
    'Para la pantalla que hace UNA pregunta de un dato (precio, cantidad, nombre) y sigue con Intro; en formularios normales usa Input o NumberInput.',
    'No formatea ni valida: el valor es texto y quien lo usa decide cómo leerlo.',
    'Ancho máximo 28rem por omisión; se cambia con la variable `--sk-display-input-max-w`.',
    'La tipografía de las cifras usa `--font-sk-display` si la app la define; los colores, solo tokens (surface, primary, text, text-muted).',
  ],
  a11y: [
    'Sin etiqueta visible: aria-label (o aria-labelledby) con la pregunta es obligatorio.',
    'El prefijo es decorativo; si el sufijo cambia el sentido del valor («/ kg»), inclúyelo también en el aria-label.',
    'El foco se ve con una sombra mayor en todo el campo (focus-within).',
  ],
}
