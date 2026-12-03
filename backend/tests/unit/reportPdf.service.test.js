// Reportes en PDF (formato de factura). No usa base de datos.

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

const COLUMNAS_PAGOS = [
  { clave: 'fecha_pago', titulo: 'Fecha', formato: 'texto', vacio: '—' },
  { clave: 'cliente', titulo: 'Cliente', formato: 'texto', vacio: '—' },
  { clave: 'id_membresia', titulo: 'Membresía', formato: 'texto', vacio: '—' },
  { clave: 'metodo_pago', titulo: 'Método', formato: 'texto', vacio: '—' },
  { clave: 'estado', titulo: 'Estado', formato: 'texto', vacio: '—' },
  { clave: 'monto', titulo: 'Monto', formato: 'dinero', vacio: '—' },
];

const reporte = (resultados, totales = { pagado: 100, pendiente: 0, cancelado: 0 }) => ({
  tipo: 'pagos',
  titulo: 'Reporte de pagos',
  columnas: COLUMNAS_PAGOS,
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

  it('test_el_reporte_de_adeudos_usa_el_mismo_formato_con_su_total_de_adeudo', async () => {
    const buffer = await toPdf({
      tipo: 'adeudos',
      titulo: 'Reporte de adeudos actuales',
      columnas: [
        { clave: 'cliente', titulo: 'Cliente', formato: 'texto', vacio: '—' },
        { clave: 'precio_acordado', titulo: 'Precio', formato: 'dinero', vacio: '—' },
        { clave: 'total_pagado', titulo: 'Pagado', formato: 'dinero', vacio: '—' },
        { clave: 'adeudo', titulo: 'Adeudo', formato: 'dinero', vacio: '—' },
      ],
      etiquetas_filtros: [],
      resultados: [
        { cliente: 'Ana Deuda', precio_acordado: 500, total_pagado: 100, adeudo: 400 },
        { cliente: 'Luis Deuda', precio_acordado: 300, total_pagado: 300, adeudo: 0 },
      ],
      conteos: { total: 2 },
    }, AHORA);
    const texto = textoPdf(buffer);

    for (const esperado of [
      'REPORTE DE ADEUDOS ACTUALES', 'FOTOGRAFÍA DEL SALDO ACTUAL', 'Ana Deuda',
      'TOTAL ADEUDO', '$400.00', '$800.00', '$400.00',
    ]) expect(texto).toContain(esperado);
    expect(texto).not.toContain('PERIODO');
  });

  it('test_los_reportes_operativos_muestran_conteos_y_el_numero_de_registros', async () => {
    const buffer = await toPdf({
      tipo: 'clientes',
      titulo: 'Reporte de clientes',
      periodo: { desde: '2026-03-01', hasta: '2026-03-31' },
      columnas: [
        { clave: 'cliente', titulo: 'Cliente', formato: 'texto', vacio: '—' },
        { clave: 'estado', titulo: 'Estado actual', formato: 'texto', vacio: '—' },
      ],
      etiquetas_filtros: [],
      resultados: [
        { cliente: 'Ana Activa', estado: 'activo' },
        { cliente: 'Luis Inactivo', estado: 'inactivo' },
        { cliente: 'Eva Activa', estado: 'activo' },
      ],
      conteos: { total: 3, por_estado: { activo: 2, inactivo: 1 } },
    }, AHORA);
    const texto = textoPdf(buffer);

    for (const esperado of ['REPORTE DE CLIENTES', 'REGISTROS', 'Activo', 'Inactivo', 'Registros: 3'])
      expect(texto).toContain(esperado);
  });
});
