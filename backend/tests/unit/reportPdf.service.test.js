// Factura de pagos en PDF (formato de factura). No usa base de datos.

import { inflateSync } from 'node:zlib';
import { describe, it, expect } from 'vitest';
import { toPdf } from '../../src/services/reportPdf.service.js';
import { MAX_ROWS } from '../../src/services/reportDocx.service.js';

/** Texto de todas las páginas: las cadenas del PDF van en hexadecimal y trozos. */
function textoPdf(buffer) {
  const crudo = buffer.toString('latin1');
  let contenido = '';
  for (const parte of crudo.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)) {
    try {
      contenido += inflateSync(Buffer.from(parte[1], 'latin1')).toString('latin1');
    } catch {
      // Los flujos de imagen no se comprimen igual: no aportan texto.
    }
  }
  return [...contenido.matchAll(/<([0-9a-f]+)>/g)]
    .map((cadena) => Buffer.from(cadena[1], 'hex').toString('latin1'))
    .join('');
}

const paginas = (buffer) => (buffer.toString('latin1').match(/\/Type \/Page\b(?!s)/g) ?? []).length;

const fila = (i, extra = {}) => ({
  fecha_pago: '2026-03-01', cliente: `Cliente ${i}`, id_membresia: i, metodo_pago: 'efectivo',
  estado: 'pagado', monto: 100, ...extra,
});

const reporte = (resultados, totales = { pagado: 100, pendiente: 0, cancelado: 0 }) => ({
  titulo: 'Reporte de pagos',
  periodo: { desde: '2026-03-01', hasta: '2026-03-31' },
  etiquetas_filtros: ['Método de pago: efectivo'],
  resultados,
  totales_por_estado: totales,
});

const AHORA = new Date(2026, 11, 2, 12);

describe('Factura de pagos en PDF', () => {
  it('test_genera_un_pdf_con_el_formato_de_factura', async () => {
    const buffer = await toPdf(reporte([fila(1, { cliente: 'Ana Reporte' })]), AHORA);

    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-');
    const texto = textoPdf(buffer);
    for (const esperado of [
      'FACTURA DE PAGOS', '2 de diciembre de 2026', 'Administración del gimnasio',
      'PERIODO 2026-03-01 A 2026-03-31', 'Ana Reporte', '$100.00', 'TOTAL PAGADO',
      'Método de pago: efectivo', 'No es un comprobante fiscal',
    ]) expect(texto).toContain(esperado);
  });

  it('test_separa_los_importes_por_estado_y_el_total_es_solo_lo_pagado', async () => {
    const buffer = await toPdf(
      reporte([fila(1)], { pagado: 100, pendiente: 50, cancelado: 25 }), AHORA
    );
    const texto = textoPdf(buffer);

    expect(texto).toContain('Pagado');
    expect(texto).toContain('$50.00');
    expect(texto).toContain('$25.00');
    expect(texto).toContain('TOTAL PAGADO');
  });

  it('test_pasa_a_otra_pagina_cuando_hay_muchos_pagos', async () => {
    const pocos = await toPdf(reporte([fila(1)]), AHORA);
    const muchos = await toPdf(reporte(Array.from({ length: 60 }, (_, i) => fila(i + 1))), AHORA);

    expect(paginas(pocos)).toBe(1);
    expect(paginas(muchos)).toBeGreaterThanOrEqual(3);
    expect(textoPdf(muchos)).toContain('Cliente 60');
  });

  it('test_sin_resultados_indica_que_no_hay_pagos', async () => {
    const buffer = await toPdf(reporte([]), AHORA);

    expect(textoPdf(buffer)).toContain('No hay resultados para los criterios seleccionados.');
  });

  it('test_rechaza_un_reporte_mayor_al_limite_sin_recortarlo', async () => {
    const enorme = reporte(Array.from({ length: MAX_ROWS + 1 }, (_, i) => fila(i)));

    await expect(toPdf(enorme, AHORA)).rejects.toMatchObject({ statusCode: 413 });
  });
});
