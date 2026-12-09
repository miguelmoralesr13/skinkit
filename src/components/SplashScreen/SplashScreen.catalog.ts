import type { ComponentSpec } from '../../catalog/types'

/** Fuente de la verdad de <SplashScreen>. Actualizar SIEMPRE que cambie SplashScreen.tsx. */
export const splashScreenSpec: ComponentSpec = {
  name: 'SplashScreen',
  dataSk: 'splash',
  category: 'Feedback',
  description:
    'Pantalla de arranque que cubre la app mientras carga (sesión, datos) y se levanta como un cajón al entrar: la ilustración salta, estalla un aro y la cortina sube revelando la app ya montada debajo. Estados: loading, slow, offline, error y enter. No trae ilustración propia: se pasa por la ranura `illustration`.',
  extends: "Omit<HTMLAttributes<HTMLDivElement>, 'title'>",
  props: [
    { name: 'state', type: "'loading' | 'slow' | 'offline' | 'error' | 'enter'", required: false, default: "'loading'", description: 'Momento del arranque que se muestra. `enter` lanza la animación de entrada.' },
    { name: 'illustration', type: 'ReactNode', required: false, description: 'Ilustración o mascota (ranura). Cambiarla por estado (cargando, sin conexión, error, éxito) es cosa de quien lo usa.' },
    { name: 'title', type: 'ReactNode', required: false, description: 'Título (p. ej. el nombre de la app, o «Sin conexión»).' },
    { name: 'message', type: 'ReactNode', required: false, description: 'Texto de apoyo. Va en una región role="status".' },
    { name: 'actions', type: 'ReactNode', required: false, description: 'Botones de salida (Reintentar…). Van fuera de la región en vivo.' },
    { name: 'reducedMotion', type: 'boolean', required: false, description: 'Fuerza «reducir movimiento». Sin valor, se respeta `prefers-reduced-motion`.' },
    { name: 'onExited', type: '() => void', required: false, description: 'Con `state="enter"`: se llama al terminar de levantarse (o enseguida con reducir movimiento). Aquí se desmonta el splash.' },
    { name: 'classNames', type: '{ illustration?, title?, message?, actions? }', required: false, description: 'Clases adicionales por sub-parte.' },
  ],
  parts: [
    { name: 'root', description: 'Capa fija a pantalla completa; es la «cortina» que sube en `enter`. Lleva data-state.' },
    { name: 'glow', description: 'Resplandor de fondo (solo decoración).' },
    { name: 'lip', description: 'Borde de color en la base de la cortina, solo en `enter`.' },
    { name: 'illustration', description: 'Ranura de la ilustración; cae al aparecer y salta en `enter`.' },
    { name: 'content', description: 'Región role="status" con título y mensaje.' },
    { name: 'title', description: 'Título.' },
    { name: 'message', description: 'Mensaje.' },
    { name: 'actions', description: 'Acciones de salida.' },
    { name: 'burst', description: 'Aro que estalla en `enter` (decorativo).' },
  ],
  examples: [
    {
      title: 'Arranque con espera y entrada',
      code: `const fase = useSplashPhase(cargando)
<SplashScreen
  state={entrando ? 'enter' : fase === 'slow' ? 'slow' : 'loading'}
  illustration={<MiMascota />}
  title="Mi app"
  message={fase === 'slow' ? 'Está tardando más de lo normal.' : 'Abriendo…'}
  onExited={() => setVisible(false)}
/>`,
    },
    { title: 'Sin conexión con salida', code: '<SplashScreen state="offline" illustration={<Nube />} title="Sin conexión" message="Puedes seguir con lo guardado." actions={<Button onClick={reintentar}>Reintentar</Button>} />' },
  ],
  usage: [
    'Móntalo SOBRE la app (no en lugar de ella): al pasar a `enter` la app ya debe estar renderizada debajo para que la cortina la revele.',
    'Nunca debe retrasar el arranque real: el trabajo corre en paralelo y `enter` se activa apenas hay algo que mostrar.',
    '`useSplashPhase(activo)` cuenta 6 s (`slow`) y 12 s (`timeout`); qué mostrar en el corte (sin conexión o error) lo decide quien lo usa.',
    'Desmóntalo en `onExited`; con «reducir movimiento» se llama enseguida y no hay animación.',
    'Colores solo por tokens (surface, text, text-muted, primary): se adapta a los temas y a claro/oscuro.',
  ],
  a11y: [
    'El texto vive en una región role="status" (aria-live polite): cada cambio de estado se anuncia sin interrumpir.',
    'Respeta prefers-reduced-motion: sin caída, aro ni cortina; en enter el splash se oculta de inmediato.',
    'Las acciones quedan fuera de la región en vivo y son botones reales de quien lo usa (≥44 px).',
  ],
}
