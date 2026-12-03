// Toda tabla de la aplicación va dentro de un contenedor que se desplaza, para
// que en el teléfono no se salga de su tarjeta ni desplace la página de lado.

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

// Las pruebas se ejecutan desde la carpeta frontend.
const raiz = resolve(process.cwd(), 'src');

function archivosJsx(carpeta) {
  return readdirSync(join(raiz, carpeta))
    .filter((nombre) => nombre.endsWith('.jsx') && !nombre.endsWith('.test.jsx'))
    .map((nombre) => join(raiz, carpeta, nombre));
}

describe('Tablas responsivas', () => {
  const archivos = [...archivosJsx('pages'), ...archivosJsx('components')];

  it('test_cada_tabla_esta_dentro_de_un_contenedor_con_desplazamiento', () => {
    const sueltas = [];
    for (const ruta of archivos) {
      const texto = readFileSync(ruta, 'utf8');
      for (const coincidencia of texto.matchAll(/<table className="tabla"/g)) {
        const antes = texto.slice(Math.max(0, coincidencia.index - 80), coincidencia.index);
        if (!/className="tabla-desplazable">\s*$/.test(antes)) sueltas.push(ruta.slice(raiz.length + 1));
      }
    }

    expect(sueltas).toEqual([]);
  });

  it('test_hay_tablas_que_proteger', () => {
    const total = archivos.reduce(
      (suma, ruta) => suma + (readFileSync(ruta, 'utf8').match(/<table className="tabla"/g) ?? []).length, 0
    );

    expect(total).toBeGreaterThan(20);
  });
});
