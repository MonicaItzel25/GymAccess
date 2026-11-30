// Pruebas de notificaciones (Sprint 4, US-S4-01 a US-S4-04): avisos de
// membresías, alertas de accesos rechazados, consulta, atención y permisos.

import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar } from '../../src/config/db.js';
import {
  reconcile, todayInZone, msUntilNextRun, startScheduler, readSchedule,
} from '../../src/services/notificacion.service.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

// Permite simular que falla la escritura de auditoría (H-22).
const fallo = vi.hoisted(() => ({ auditoria: false }));
vi.mock('../../src/models/auditoria.model.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    crear: (...args) => (fallo.auditoria
      ? Promise.reject(new Error('fallo simulado'))
      : real.crear(...args)),
  };
});

const app = crearApp();
const NOW = new Date('2026-12-10T18:00:00Z'); // 10 de diciembre en la zona del gimnasio
const day = (offset) => {
  const date = new Date('2026-12-10T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
};

describe('Notificaciones', () => {
  const tokens = {};
  const ids = {};
  let idTipo;
  let serie = 0;

  const pedir = (metodo, ruta, rol, cuerpo) => {
    const peticion = request(app)[metodo](ruta);
    if (rol) peticion.set('Authorization', `Bearer ${tokens[rol]}`);
    return peticion.send(cuerpo);
  };
  const cliente = async () => {
    serie += 1;
    return insertarCliente({ nombre: `Cliente${serie}`, correo: `aviso-${serie}@prueba.com` });
  };
  const membresia = async (idCliente, fin, estado = 'activa') => {
    const r = await ejecutar(
      `INSERT INTO membresias (id_cliente, id_tipo_membresia, fecha_inicio, fecha_fin, estado, precio_acordado)
       VALUES (?, ?, ?, ?, ?, 100)`,
      [idCliente, idTipo, day(-30), day(fin), estado]
    );
    return r.insertId;
  };
  const acceso = async (resultado, idCliente = null) => {
    const r = await ejecutar(
      `INSERT INTO accesos (id_cliente, fecha, hora, resultado, motivo_rechazo)
       VALUES (?, ?, '10:00:00', ?, ?)`,
      [idCliente, day(0), resultado, resultado === 'rechazado' ? 'Rostro no identificado' : null]
    );
    return r.insertId;
  };
  const avisos = () => consultar(
    'SELECT tipo, estado, id_membresia, id_acceso FROM notificaciones ORDER BY id_notificacion'
  );

  beforeAll(async () => {
    await vaciarTablas();
    for (const [clave, rol] of [
      ['admin', 'administrador'], ['recepcion', 'recepcionista'],
      ['entrenador', 'entrenador'], ['cliente', 'cliente'],
    ]) {
      const correo = `${clave}-aviso@prueba.com`;
      ids[clave] = await insertarUsuario({ nombre: `Cuenta ${clave}`, correo, rol });
      const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
      tokens[clave] = sesion.body.data.token;
    }
    const tipo = await ejecutar(
      "INSERT INTO tipos_membresia (nombre, duracion, precio, estado) VALUES ('Mensual avisos', 30, 100, 'activo')"
    );
    idTipo = tipo.insertId;
  });

  beforeEach(async () => {
    for (const tabla of ['notificaciones', 'accesos', 'pagos', 'membresias']) {
      await ejecutar(`DELETE FROM ${tabla}`);
    }
  });

  afterAll(async () => {
    await cerrarPool();
  });

  it('test_calcula_el_dia_en_la_zona_del_gimnasio', () => {
    expect(todayInZone(new Date('2026-12-10T03:00:00Z'))).toBe('2026-12-09');
    expect(todayInZone(NOW)).toBe('2026-12-10');
  });

  it('test_programa_la_siguiente_revision_a_las_seis', () => {
    // 12:00 en la zona: faltan 18 horas.
    expect(msUntilNextRun(NOW)).toBe(18 * 3600 * 1000);
    // 05:00 en la zona: falta una hora.
    expect(msUntilNextRun(new Date('2026-12-10T11:00:00Z'))).toBe(3600 * 1000);
  });

  it('test_la_revision_se_ejecuta_al_arrancar_y_un_fallo_no_la_detiene', async () => {
    const mensajes = [];
    let ejecuciones = 0;
    const detener = startScheduler({
      run: async () => {
        ejecuciones += 1;
        throw new Error('sin conexión');
      },
      log: { log: () => {}, error: (texto) => mensajes.push(texto) },
    });
    await new Promise((resolver) => setImmediate(resolver));
    detener();

    expect(ejecuciones).toBe(1);
    expect(mensajes).toEqual(['No se pudieron revisar las notificaciones: sin conexión']);
  });

  it('test_valida_la_zona_y_la_hora_configuradas', () => {
    expect(readSchedule({})).toEqual({ timeZone: 'America/Mexico_City', hour: 6 });
    expect(() => readSchedule({ NOTIFICATIONS_HOUR: '24' })).toThrow('NOTIFICATIONS_HOUR');
    expect(() => readSchedule({ NOTIFICATIONS_HOUR: 'seis' })).toThrow('NOTIFICATIONS_HOUR');
    expect(() => readSchedule({ NOTIFICATIONS_TIME_ZONE: 'Marte/Base' }))
      .toThrow('NOTIFICATIONS_TIME_ZONE');
  });

  it.each([
    ['vence_en_tres_dias', 3, 'membresia_por_vencer'],
    ['vence_hoy', 0, 'membresia_por_vencer'],
    ['vencio_ayer', -1, 'membresia_vencida'],
  ])('test_genera_el_aviso_si_%s', async (_caso, fin, tipo) => {
    const id = await membresia(await cliente(), fin);

    await reconcile(NOW);

    expect(await avisos()).toEqual([
      expect.objectContaining({ tipo, estado: 'pendiente', id_membresia: id }),
    ]);
  });

  it.each([
    ['vence_en_cuatro_dias', 4, 'activa'],
    ['esta_suspendida', 2, 'suspendida'],
    ['esta_cancelada', -2, 'cancelada'],
  ])('test_no_avisa_si_%s', async (_caso, fin, estado) => {
    await membresia(await cliente(), fin, estado);

    await reconcile(NOW);

    expect(await avisos()).toEqual([]);
  });

  it('test_repetir_la_revision_no_duplica_ni_cambia_los_atendidos', async () => {
    await membresia(await cliente(), 2);
    await acceso('rechazado');
    await reconcile(NOW);
    await ejecutar("UPDATE notificaciones SET estado = 'atendida'");

    await Promise.all([reconcile(NOW), reconcile(NOW)]);

    const filas = await avisos();
    expect(filas).toHaveLength(2);
    expect(filas.every((f) => f.estado === 'atendida')).toBe(true);
  });

  it('test_no_avisa_de_un_periodo_sustituido_por_otro_posterior', async () => {
    const id = await cliente();
    await membresia(id, -2, 'vencida');
    await membresia(id, 28);

    await reconcile(NOW);

    expect(await avisos()).toEqual([]);
  });

  it('test_renovar_marca_el_aviso_pendiente_como_no_aplicable', async () => {
    const id = await membresia(await cliente(), 2);
    await reconcile(NOW);

    const r = await pedir('put', `/api/membresias/${id}/renovar`, 'recepcion', {});

    expect(r.status).toBeLessThan(300);
    expect(await avisos()).toEqual([expect.objectContaining({ estado: 'no_aplicable' })]);
  });

  it('test_alerta_una_vez_cada_rechazo_y_nunca_un_acceso_autorizado', async () => {
    const rechazado = await acceso('rechazado');
    await acceso('autorizado', await cliente());

    await reconcile(NOW);
    await reconcile(NOW);

    expect(await avisos()).toEqual([
      expect.objectContaining({ tipo: 'acceso_rechazado', id_acceso: rechazado }),
    ]);
  });

  it('test_un_intento_rechazado_en_el_kiosco_genera_la_alerta_al_momento', async () => {
    const r = await pedir('post', '/api/acceso/intento', null, {
      descriptor_facial: Array.from({ length: 128 }, () => 0.9),
    });

    expect(r.body.data.resultado).toBe('rechazado');
    expect(await avisos()).toEqual([expect.objectContaining({ tipo: 'acceso_rechazado' })]);
  });

  async function sembrar() {
    const id = await cliente();
    await membresia(id, 2);
    await acceso('rechazado');
    await reconcile(NOW);
  }

  it('test_el_administrador_consulta_todo_con_los_datos_de_origen', async () => {
    await sembrar();

    const r = await pedir('get', '/api/notificaciones', 'admin');

    expect(r.status).toBe(200);
    expect(r.body.data.map((n) => n.tipo).sort()).toEqual(['acceso_rechazado', 'membresia_por_vencer']);
    const aviso = r.body.data.find((n) => n.tipo === 'membresia_por_vencer');
    expect(aviso).toMatchObject({ fecha_vencimiento: day(2), estado: 'pendiente' });
    expect(aviso.cliente_nombre).toMatch(/^Cliente/);
    const alerta = r.body.data.find((n) => n.tipo === 'acceso_rechazado');
    expect(alerta).toMatchObject({ cliente_nombre: null, motivo_rechazo: 'Rostro no identificado' });
  });

  it('test_la_recepcion_solo_ve_avisos_de_membresia', async () => {
    await sembrar();

    const r = await pedir('get', '/api/notificaciones', 'recepcion');
    const prohibido = await pedir('get', '/api/notificaciones?tipo=acceso_rechazado', 'recepcion');

    expect(r.body.data.map((n) => n.tipo)).toEqual(['membresia_por_vencer']);
    expect(prohibido.status).toBe(403);
  });

  it('test_filtra_por_tipo_y_estado_y_rechaza_valores_no_validos', async () => {
    await sembrar();

    const porTipo = await pedir('get', '/api/notificaciones?tipo=acceso_rechazado&estado=pendiente', 'admin');
    const atendidas = await pedir('get', '/api/notificaciones?estado=atendida', 'admin');

    expect(porTipo.body.data).toHaveLength(1);
    expect(atendidas.body.data).toEqual([]);
    expect((await pedir('get', '/api/notificaciones?tipo=otro', 'admin')).status).toBe(400);
    expect((await pedir('get', '/api/notificaciones?estado=borrada', 'admin')).status).toBe(400);
  });

  it.each(['entrenador', 'cliente'])('test_deniega_el_modulo_al_rol_%s', async (rol) => {
    expect((await pedir('get', '/api/notificaciones', rol)).status).toBe(403);
    expect((await pedir('patch', '/api/notificaciones/1/atencion', rol)).status).toBe(403);
  });

  const primera = async (tipo) =>
    (await consultar('SELECT id_notificacion AS id FROM notificaciones WHERE tipo = ?', [tipo]))[0].id;

  it('test_atender_guarda_responsable_fecha_y_auditoria', async () => {
    await sembrar();
    const id = await primera('membresia_por_vencer');

    const r = await pedir('patch', `/api/notificaciones/${id}/atencion`, 'recepcion', {
      id_usuario_atencion: ids.admin,
    });

    expect(r.status).toBe(200);
    expect(r.body.data).toMatchObject({ estado: 'atendida', id_usuario_atencion: ids.recepcion });
    expect(r.body.data.fecha_atencion).toBeTruthy();
    const auditoria = await consultar(
      "SELECT id_usuario FROM auditoria WHERE accion = 'atender_notificacion' AND descripcion LIKE ?",
      [`%#${id}%`]
    );
    expect(auditoria).toEqual([{ id_usuario: ids.recepcion }]);
  });

  it('test_dos_atenciones_simultaneas_dejan_un_exito_y_un_conflicto', async () => {
    await sembrar();
    const id = await primera('membresia_por_vencer');

    const estados = (await Promise.all([
      pedir('patch', `/api/notificaciones/${id}/atencion`, 'admin'),
      pedir('patch', `/api/notificaciones/${id}/atencion`, 'recepcion'),
    ])).map((r) => r.status).sort();

    expect(estados).toEqual([200, 409]);
  });

  it('test_si_falla_la_auditoria_la_notificacion_sigue_pendiente', async () => {
    await sembrar();
    const id = await primera('membresia_por_vencer');

    fallo.auditoria = true;
    const r = await pedir('patch', `/api/notificaciones/${id}/atencion`, 'admin');
    fallo.auditoria = false;

    expect(r.status).toBe(500);
    expect(r.body.message).not.toContain('fallo simulado');
    const [fila] = await consultar(
      'SELECT estado, id_usuario_atencion FROM notificaciones WHERE id_notificacion = ?', [id]
    );
    expect(fila).toEqual({ estado: 'pendiente', id_usuario_atencion: null });
  });

  it('test_la_recepcion_no_atiende_alertas_de_acceso', async () => {
    await sembrar();
    const id = await primera('acceso_rechazado');

    const r = await pedir('patch', `/api/notificaciones/${id}/atencion`, 'recepcion');

    expect(r.status).toBe(403);
    expect((await avisos()).find((n) => n.tipo === 'acceso_rechazado').estado).toBe('pendiente');
  });

  it('test_atender_responde_404_y_400_ante_identificadores_no_validos', async () => {
    expect((await pedir('patch', '/api/notificaciones/999999/atencion', 'admin')).status).toBe(404);
    expect((await pedir('patch', '/api/notificaciones/abc/atencion', 'admin')).status).toBe(400);
  });
});
