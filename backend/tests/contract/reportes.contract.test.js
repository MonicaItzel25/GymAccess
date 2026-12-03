// Pruebas de reportes (Sprint 4, US-S4-05 a US-S4-07): financieros,
// operativos, filtros, permisos y exportación a Word.

import { inflateRawSync } from 'node:zlib';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar } from '../../src/config/db.js';
import { toDocx, MAX_ROWS } from '../../src/services/reportDocx.service.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

// Permite simular fallos de consulta y de generación del documento.
const fallo = vi.hoisted(() => ({ consulta: false, documento: false }));
vi.mock('../../src/models/reporte.model.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    accesos: (...args) => (fallo.consulta
      ? Promise.reject(new Error('SELECT secreto FROM accesos'))
      : real.accesos(...args)),
  };
});
vi.mock('docx', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    Packer: {
      toBuffer: (...args) => (fallo.documento
        ? Promise.reject(new Error('detalle interno del generador'))
        : real.Packer.toBuffer(...args)),
    },
  };
});

const app = crearApp();
const MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MARZO = 'desde=2026-03-01&hasta=2026-03-31';

/** Texto de `word/document.xml` leído del directorio central del ZIP. */
function textoDocx(buffer) {
  const fin = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let posicion = buffer.readUInt32LE(fin + 16);
  for (let i = 0; i < buffer.readUInt16LE(fin + 10); i += 1) {
    const metodo = buffer.readUInt16LE(posicion + 10);
    const comprimido = buffer.readUInt32LE(posicion + 20);
    const largoNombre = buffer.readUInt16LE(posicion + 28);
    const local = buffer.readUInt32LE(posicion + 42);
    const nombre = buffer.toString('utf8', posicion + 46, posicion + 46 + largoNombre);
    if (nombre === 'word/document.xml') {
      const inicio = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
      const datos = buffer.subarray(inicio, inicio + comprimido);
      const xml = (metodo === 8 ? inflateRawSync(datos) : datos).toString('utf8');
      return xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
    }
    posicion += 46 + largoNombre + buffer.readUInt16LE(posicion + 30) + buffer.readUInt16LE(posicion + 32);
  }
  throw new Error('El archivo no contiene word/document.xml');
}

const binario = (res, listo) => {
  const partes = [];
  res.on('data', (parte) => partes.push(parte));
  res.on('end', () => listo(null, Buffer.concat(partes)));
};

describe('Reportes', () => {
  const tokens = {};
  const ids = {};

  const pedir = (ruta, rol = 'admin') => {
    const peticion = request(app).get(`/api/reportes${ruta}`);
    if (rol) peticion.set('Authorization', `Bearer ${tokens[rol]}`);
    return peticion;
  };
  const descargar = (ruta, rol = 'admin') => pedir(ruta, rol).buffer(true).parse(binario);
  const insertar = async (sql, valores) => (await ejecutar(sql, valores)).insertId;

  beforeAll(async () => {
    await vaciarTablas();
    for (const [clave, rol] of [
      ['admin', 'administrador'], ['recepcion', 'recepcionista'],
      ['entrenador', 'entrenador'], ['cliente', 'cliente'],
    ]) {
      const correo = `${clave}-reporte@prueba.com`;
      await insertarUsuario({ nombre: `Cuenta ${clave}`, correo, rol });
      const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
      tokens[clave] = sesion.body.data.token;
    }
    ids.ana = await insertarCliente({ nombre: 'Ana', apellido: 'Reporte', correo: 'ana-rep@prueba.com' });
    ids.beto = await insertarCliente({ nombre: 'Beto', apellido: 'Informe', correo: 'beto-rep@prueba.com', estado: 'inactivo' });
    await ejecutar('UPDATE clientes SET fecha_registro = ? WHERE id_cliente = ?', ['2026-03-31 23:50:00', ids.ana]);
    await ejecutar('UPDATE clientes SET fecha_registro = ? WHERE id_cliente = ?', ['2026-04-01 00:00:00', ids.beto]);
    ids.tipo = await insertar(
      "INSERT INTO tipos_membresia (nombre, duracion, precio, estado) VALUES ('Plan reporte', 30, 500, 'activo')", []
    );
    const membresia = (cliente, inicio, estado, precio) => insertar(
      `INSERT INTO membresias (id_cliente, id_tipo_membresia, fecha_inicio, fecha_fin, estado, precio_acordado)
       VALUES (?, ?, ?, DATE_ADD(?, INTERVAL 30 DAY), ?, ?)`,
      [cliente, ids.tipo, inicio, inicio, estado, precio]
    );
    ids.conAdeudo = await membresia(ids.ana, '2026-03-01', 'activa', 500);
    ids.pagada = await membresia(ids.beto, '2026-02-28', 'vencida', 300);
    for (const [cliente, id, monto, fecha, metodo, estado] of [
      [ids.ana, ids.conAdeudo, 100, '2026-03-01 00:00:00', 'efectivo', 'pagado'],
      [ids.ana, ids.conAdeudo, 50, '2026-03-31 23:59:59', 'tarjeta', 'pendiente'],
      [ids.ana, ids.conAdeudo, 25, '2026-03-15 10:00:00', 'efectivo', 'cancelado'],
      [ids.beto, ids.pagada, 300, '2026-04-01 00:00:00', 'efectivo', 'pagado'],
    ]) {
      await ejecutar(
        `INSERT INTO pagos (id_cliente, id_membresia, monto, fecha_pago, metodo_pago, estado)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [cliente, id, monto, fecha, metodo, estado]
      );
    }
    for (const [cliente, fecha, resultado, motivo] of [
      [ids.ana, '2026-03-01', 'autorizado', null],
      [null, '2026-03-31', 'rechazado', 'Rostro no identificado'],
      [ids.ana, '2026-04-01', 'autorizado', null],
    ]) {
      await ejecutar(
        `INSERT INTO accesos (id_cliente, fecha, hora, resultado, motivo_rechazo)
         VALUES (?, ?, '09:00:00', ?, ?)`,
        [cliente, fecha, resultado, motivo]
      );
    }
  });

  afterAll(async () => {
    await cerrarPool();
  });

  it('test_pagos_incluye_ambos_limites_y_separa_importes_por_estado', async () => {
    const r = await pedir(`/financieros/pagos?${MARZO}`);

    expect(r.status).toBe(200);
    expect(r.body.data.resultados.map((p) => p.monto).sort((a, b) => a - b)).toEqual([25, 50, 100]);
    expect(r.body.data.totales_por_estado).toEqual({ pagado: 100, pendiente: 50, cancelado: 25 });
    expect(r.body.data).not.toHaveProperty('total');
    expect(r.body.data.periodo).toEqual({ desde: '2026-03-01', hasta: '2026-03-31' });
  });

  it('test_pagos_combina_los_filtros', async () => {
    const r = await pedir(
      `/financieros/pagos?${MARZO}&cliente=${ids.ana}&membresia=${ids.conAdeudo}&metodo_pago=efectivo&estado=pagado`
    );

    expect(r.body.data.resultados).toHaveLength(1);
    expect(r.body.data.resultados[0]).toMatchObject({ cliente: 'Ana Reporte', fecha_pago: '2026-03-01 00:00' });
  });

  it('test_un_periodo_sin_registros_devuelve_lista_vacia_y_ceros', async () => {
    const r = await pedir('/financieros/pagos?desde=2020-01-01&hasta=2020-01-31');

    expect(r.body.data.resultados).toEqual([]);
    expect(r.body.data.totales_por_estado).toEqual({ pagado: 0, pendiente: 0, cancelado: 0 });
  });

  it('test_adeudos_muestra_el_saldo_actual_por_membresia_sin_suma_global', async () => {
    const r = await pedir('/financieros/adeudos');

    expect(r.body.data.resultados).toEqual([
      expect.objectContaining({
        id_membresia: ids.conAdeudo, precio_acordado: 500, total_pagado: 100, adeudo: 400,
      }),
    ]);
    expect(r.body.data).not.toHaveProperty('periodo');
    expect(JSON.stringify(r.body.data)).not.toContain('total_adeudo');
    expect((await pedir(`/financieros/adeudos?${MARZO}`)).status).toBe(400);
  });

  it('test_clientes_filtra_por_registro_y_busqueda_sin_datos_de_contacto', async () => {
    const marzo = await pedir(`/operativos/clientes?${MARZO}`);
    const filtrado = await pedir('/operativos/clientes?desde=2026-03-01&hasta=2026-04-30&buscar=beto&estado=inactivo');

    expect(marzo.body.data.resultados.map((c) => c.cliente)).toEqual(['Ana Reporte']);
    expect(filtrado.body.data.resultados.map((c) => c.cliente)).toEqual(['Beto Informe']);
    expect(filtrado.body.data.conteos).toEqual({ total: 1, por_estado: { activo: 0, inactivo: 1 } });
    expect(Object.keys(marzo.body.data.resultados[0]).sort()).toEqual(
      ['cliente', 'estado', 'fecha_registro', 'id_cliente']
    );
  });

  it('test_membresias_filtra_por_fecha_de_inicio_tipo_y_estado', async () => {
    const marzo = await pedir(`/operativos/membresias?${MARZO}&tipo=${ids.tipo}`);
    const vencidas = await pedir('/operativos/membresias?desde=2026-02-01&hasta=2026-03-31&estado=vencida');

    expect(marzo.body.data.resultados.map((m) => m.id_membresia)).toEqual([ids.conAdeudo]);
    expect(vencidas.body.data.resultados.map((m) => m.id_membresia)).toEqual([ids.pagada]);
    expect(vencidas.body.data.conteos.por_estado.vencida).toBe(1);
  });

  it('test_accesos_conserva_el_cliente_no_identificado', async () => {
    const r = await pedir(`/operativos/accesos?${MARZO}`);
    const rechazados = await pedir(`/operativos/accesos?${MARZO}&resultado=rechazado`);
    const deAna = await pedir(`/operativos/accesos?${MARZO}&cliente=${ids.ana}`);

    expect(r.body.data.resultados).toHaveLength(2);
    expect(rechazados.body.data.resultados[0]).toMatchObject({
      cliente: null, motivo_rechazo: 'Rostro no identificado',
    });
    expect(deAna.body.data.resultados).toHaveLength(1);
  });

  it.each([
    ['sin_periodo', '/financieros/pagos'],
    ['fecha_imposible', '/operativos/accesos?desde=2026-02-30&hasta=2026-03-01'],
    ['rango_invertido', '/operativos/clientes?desde=2026-03-02&hasta=2026-03-01'],
    ['estado_desconocido', `/financieros/pagos?${MARZO}&estado=otro`],
    ['metodo_desconocido', `/financieros/pagos?${MARZO}&metodo_pago=trueque`],
    ['cliente_no_numerico', `/operativos/accesos?${MARZO}&cliente=abc`],
    ['resultado_desconocido', `/operativos/accesos?${MARZO}&resultado=quizas`],
    ['exportacion_sin_periodo', '/operativos/membresias/docx'],
  ])('test_rechaza_%s', async (_caso, ruta) => {
    expect((await pedir(ruta)).status).toBe(400);
  });

  it('test_un_reporte_inexistente_responde_404', async () => {
    expect((await pedir(`/operativos/usuarios?${MARZO}`)).status).toBe(404);
  });

  const RUTAS = [
    `/financieros/pagos?${MARZO}`, '/financieros/adeudos', `/financieros/pagos/docx?${MARZO}`,
    '/financieros/adeudos/docx', `/operativos/clientes?${MARZO}`,
    `/operativos/membresias/docx?${MARZO}`, `/operativos/accesos?${MARZO}`,
    `/financieros/pagos/pdf?${MARZO}`, '/financieros/adeudos/pdf',
    `/operativos/clientes/pdf?${MARZO}`, `/operativos/membresias/pdf?${MARZO}`,
    `/operativos/accesos/pdf?${MARZO}`,
  ];

  it.each(['recepcion', 'entrenador', 'cliente'])('test_deniega_todos_los_reportes_al_rol_%s', async (rol) => {
    for (const ruta of RUTAS) expect((await pedir(ruta, rol)).status).toBe(403);
  });

  it('test_exige_sesion', async () => {
    for (const ruta of RUTAS) expect((await pedir(ruta, null)).status).toBe(401);
  });

  it('test_exporta_pagos_a_word_con_los_mismos_datos', async () => {
    const r = await descargar(`/financieros/pagos/docx?${MARZO}&metodo_pago=efectivo`);

    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toBe(MIME);
    expect(r.headers['content-disposition'])
      .toBe('attachment; filename="reporte-pagos-2026-03-01-2026-03-31.docx"');
    expect(r.headers['cache-control']).toBe('no-store');
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    const texto = textoDocx(r.body);
    for (const esperado of [
      'GymAccess', 'Reporte de pagos', 'Fecha de generación', 'Periodo: 2026-03-01 a 2026-03-31',
      'Método de pago: efectivo', 'Ana Reporte', '$100.00', '$25.00', 'Pagado: $100.00',
      'Pendiente: $0.00',
    ]) expect(texto).toContain(esperado);
    expect(texto).not.toContain('$50.00');
    expect(texto).not.toContain('ana-rep@prueba.com');
  });

  it('test_descarga_la_factura_de_pagos_en_pdf', async () => {
    const r = await descargar(`/financieros/pagos/pdf?${MARZO}&metodo_pago=efectivo`);

    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toBe('application/pdf');
    expect(r.headers['content-disposition'])
      .toBe('attachment; filename="factura-pagos-2026-03-01-2026-03-31.pdf"');
    expect(r.headers['cache-control']).toBe('no-store');
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
  });

  it('test_el_pdf_exige_periodo_y_valida_los_filtros', async () => {
    expect((await pedir('/financieros/pagos/pdf')).status).toBe(400);
    expect((await pedir(`/financieros/pagos/pdf?${MARZO}&estado=otro`)).status).toBe(400);
  });

  it('test_todos_los_reportes_tienen_version_pdf', async () => {
    for (const ruta of ['/financieros/adeudos/pdf', `/operativos/clientes/pdf?${MARZO}`,
      `/operativos/membresias/pdf?${MARZO}`, `/operativos/accesos/pdf?${MARZO}`]) {
      const r = await descargar(ruta);
      expect(r.status, ruta).toBe(200);
      expect(r.headers['content-type']).toBe('application/pdf');
      expect(r.body.subarray(0, 5).toString()).toBe('%PDF-');
    }
  });

  it('test_el_pdf_de_adeudos_se_nombra_con_la_fecha_del_dia', async () => {
    const r = await descargar('/financieros/adeudos/pdf');

    expect(r.headers['content-disposition'])
      .toMatch(/^attachment; filename="reporte-adeudos-\d{4}-\d{2}-\d{2}\.pdf"$/);
  });

  it('test_el_word_de_adeudos_se_identifica_como_fotografia_actual', async () => {
    const r = await descargar('/financieros/adeudos/docx');
    const texto = textoDocx(r.body);

    expect(r.headers['content-disposition'])
      .toMatch(/^attachment; filename="reporte-adeudos-\d{4}-\d{2}-\d{2}\.docx"$/);
    expect(texto).toContain('Fotografía del saldo actual');
    expect(texto).toContain('$400.00');
    expect(texto).not.toContain('Periodo:');
  });

  it.each(['clientes', 'membresias', 'accesos'])('test_exporta_%s_sin_resultados', async (tipo) => {
    const r = await descargar(`/operativos/${tipo}/docx?desde=2020-01-01&hasta=2020-01-31`);

    expect(r.status).toBe(200);
    expect(textoDocx(r.body)).toContain('No hay resultados para los criterios seleccionados.');
  });

  it('test_rechaza_exportar_mas_filas_que_el_limite', async () => {
    const resultados = Array.from({ length: MAX_ROWS + 1 }, () => ({}));

    await expect(toDocx({ titulo: 'x', columnas: [], resultados, filtros: [] }))
      .rejects.toMatchObject({ statusCode: 413 });
  });

  it.each([
    ['clientes', ''], ['membresias', ''], ['accesos', '&resultado=rechazado'],
  ])('test_el_word_de_%s_contiene_las_mismas_filas_que_la_consulta', async (tipo, filtro) => {
    const ruta = `${tipo}`;
    const consulta = await pedir(`/operativos/${ruta}?desde=2026-02-01&hasta=2026-04-30${filtro}`);
    const r = await descargar(`/operativos/${ruta}/docx?desde=2026-02-01&hasta=2026-04-30${filtro}`);
    const texto = textoDocx(r.body);
    const { resultados, columnas } = consulta.body.data;

    expect(resultados.length).toBeGreaterThan(0);
    expect(texto).toContain(`Registros: ${resultados.length}`);
    for (const fila of resultados) {
      for (const columna of columnas) {
        expect(texto).toContain(String(fila[columna.clave] ?? columna.vacio));
      }
    }
    expect(texto).not.toContain('@prueba.com');
  });

  it.each(['consulta', 'documento'])('test_un_fallo_de_%s_responde_json_sin_detalles', async (origen) => {
    fallo[origen] = true;
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {});

    const r = await pedir(`/operativos/accesos/docx?${MARZO}`);
    fallo[origen] = false;
    registro.mockRestore();

    expect(r.status).toBe(500);
    expect(r.body).toEqual({ ok: false, message: 'Error interno del servidor' });
    expect(r.headers['content-disposition']).toBeUndefined();
  });

  it('test_los_importes_decimales_no_acumulan_error', async () => {
    for (const monto of [0.1, 0.2]) {
      await ejecutar(
        `INSERT INTO pagos (id_cliente, id_membresia, monto, fecha_pago, metodo_pago, estado)
         VALUES (?, ?, ?, '2027-05-10 12:00:00', 'efectivo', 'pagado')`,
        [ids.ana, ids.conAdeudo, monto]
      );
    }

    const r = await pedir('/financieros/pagos?desde=2027-05-10&hasta=2027-05-10');

    expect(r.body.data.totales_por_estado.pagado).toBe(0.3);
  });

  it('test_consultar_y_exportar_no_modifica_los_datos_de_origen', async () => {
    const foto = async () => JSON.stringify(await Promise.all(
      ['clientes', 'membresias', 'pagos', 'accesos'].map((t) => consultar(`SELECT * FROM ${t}`))
    ));
    const antes = await foto();

    for (const ruta of RUTAS) await descargar(ruta);

    expect(await foto()).toBe(antes);
  });
});
