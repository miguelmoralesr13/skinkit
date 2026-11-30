/// <reference types="bun" />
import { beforeAll, describe, expect, test } from 'bun:test';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * GAP-082: las utilidades que publica `skinkit/styles/base` no pueden pisar las del consumidor.
 * Se compila el CSS como se publica y luego como lo consume una app con su propio Tailwind v4.
 */
const raiz = resolve(import.meta.dir, '../..');
const cli = join(raiz, 'node_modules/.bin/tailwindcss');

function compilar(entrada: string, salida: string, ...opciones: string[]): string {
  const orden = [cli, '-i', entrada, '-o', salida, ...opciones];
  const r = Bun.spawnSync(orden, { cwd: raiz, stderr: 'pipe' });
  if (r.exitCode !== 0) throw new Error(r.stderr.toString());
  return readFileSync(salida, 'utf8');
}

interface Regla {
  capas: string;
  selector: string;
}

/** Aplana el CSS en reglas con la cadena de `@layer` que las envuelve (`utilities.skinkit`). */
function reglas(css: string): Regla[] {
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const salida: Regla[] = [];
  const pila: (string | null)[] = [];
  let inicio = 0;
  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];
    if (c === '\\') i++;
    else if (c === '"' || c === "'") {
      for (i++; limpio[i] !== c; i++) if (limpio[i] === '\\') i++;
    } else if (c === '{') {
      const cabeza = limpio.slice(inicio, i).trim();
      const capa = cabeza.startsWith('@layer ') ? cabeza.slice(7).trim() : null;
      if (!cabeza.startsWith('@')) {
        salida.push({ capas: pila.filter(Boolean).join('.'), selector: cabeza });
      }
      pila.push(capa);
      inicio = i + 1;
    } else if (c === '}') {
      pila.pop();
      inicio = i + 1;
    } else if (c === ';') inicio = i + 1;
  }
  return salida;
}

/** Capas de primer nivel en el orden en que el navegador las declara (primera aparición). */
const ordenDeCapas = (css: string) => [
  ...new Set(
    [...css.matchAll(/@layer ([^{;]+)[{;]/g)].flatMap((m) =>
      m[1]!.split(',').map((n) => n.trim().split('.')[0]),
    ),
  ),
];

const capasDe = (lista: Regla[], selector: string) =>
  lista.filter((r) => r.selector === selector).map((r) => r.capas);

describe('capas del CSS publicado', () => {
  let publicado: Regla[];
  let consumidor: Regla[];
  let texto: string;

  beforeAll(() => {
    // Dentro del repo para que el consumidor resuelva `tailwindcss` desde node_modules.
    const dir = mkdtempSync(join(raiz, 'node_modules/.capas-'));
    try {
      // `--minify` como en `build:css`: el minificador reordena las declaraciones de capa.
      const entrada = join(raiz, 'src/styles/index.css');
      texto = compilar(entrada, join(dir, 'skinkit.min.css'), '--minify');
      compilar(entrada, join(dir, 'skinkit.css'));
      publicado = reglas(readFileSync(join(dir, 'skinkit.css'), 'utf8'));
      writeFileSync(join(dir, 'uso.html'), '<div class="hidden sm:flex flex"></div>');
      writeFileSync(
        join(dir, 'app.css'),
        `@import 'tailwindcss' source(none);\n@source './uso.html';\n@import './skinkit.css';\n`,
      );
      consumidor = reglas(compilar(join(dir, 'app.css'), join(dir, 'salida.css')));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);

  test('sigue publicando sus utilidades, todas en la subcapa utilities.skinkit', () => {
    expect(capasDe(publicado, '.hidden')).toEqual(['utilities.skinkit']);
    expect(capasDe(publicado, '.flex')).toEqual(['utilities.skinkit']);
    const sueltas = publicado.filter((r) => r.capas === 'utilities');
    expect(sueltas).toEqual([]);
  });

  test('declara las capas en el orden de Tailwind', () => {
    const orden = ordenDeCapas(texto).filter((c) => c !== 'properties');
    expect(orden).toEqual(['theme', 'base', 'components', 'utilities']);
  });

  test('las utilidades del consumidor quedan por encima de las de skinkit', () => {
    // Directas en `utilities` ganan a las de la subcapa, con cualquier orden de carga.
    expect(capasDe(consumidor, '.hidden').sort()).toEqual(['utilities', 'utilities.skinkit']);
    expect(capasDe(consumidor, '.sm\\:flex')).toContain('utilities');
  });

  test('el CSS de los componentes sigue en la capa components', () => {
    const boton = publicado.filter((r) => r.selector === "[data-sk='button']");
    expect(boton.length).toBeGreaterThan(0);
    expect(boton.every((r) => r.capas === 'components')).toBe(true);
  });
});
