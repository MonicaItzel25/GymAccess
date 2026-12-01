// Pruebas de fallos y carreras de notificaciones (Sprint 4, H-22): renovación
// simultánea, interrupciones, reversión de escrituras y registro sin detalles.

import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar, obtenerPool } from '../../src/config/db.js';
import {
  reconcile, createAccessAlert, startScheduler,
} from '../../src/services/notificacion.service.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

// Permite provocar fallos puntuales en el acceso a datos.
const fallo = vi.hoisted(() => ({
  insertarAcceso: null, descartar: false, atender: false, candidatas: [],
}));
vi.mock('../../src/models/notificacion.model.js', async (importOriginal) => {
  const real = await importOriginal();
  const sqlError = () => Object.assign(
    new Error("You have an error in your SQL syntax near 'UPDATE notificaciones'"),
    { code: 'ER_PARSE_ERROR' }
  );
  return {
    ...real,
    // Registra qué periodos encontró la revisión antes de bloquearlos.
    candidatas: async (...args) => {
      const filas = await real.candidatas(...args);
      fallo.candidatas.push(...filas.map((f) => f.id_membresia));
      return filas;
    },
    insertarDeAcceso: (...args) => (fallo.insertarAcceso
      ? Promise.reject(fallo.insertarAcceso)
      : real.insertarDeAcceso(...args)),
    descartarDeMembresia: (...args) => (fallo.descartar
      ? Promise.reject(sqlError())
      : real.descartarDeMembresia(...args)),
    marcarAtendida: (...args) => (fallo.atender
      ? Promise.reject(sqlError())
      : real.marcarAtendida(...args)),
  };
});

const app = crearApp();
const NOW = new Date('2026-12-10T18:00:00Z');

describe('Notificaciones ante fallos y carreras', () => {
  let token;
  let idTipo;
  let serie = 0;

  const pedir = (metodo, ruta, cuerpo) => request(app)[metodo](ruta)
    .set('Authorization', `Bearer ${token}`)
    .send(cuerpo);
  const membresia = async (fin, estado = 'activa') => {
    serie += 1;
    const cliente = await insertarCliente({ nombre: `Fallo${serie}`, correo: `fallo-${serie}@prueba.com` });
    const r = await ejecutar(
      `INSERT INTO membresias (id_cliente, id_tipo_membresia, fecha_inicio, fecha_fin, estado, precio_acordado)
       VALUES (?, ?, '2026-11-10', ?, ?, 100)`,
      [cliente, idTipo, fin, estado]
    );
    return { id: r.insertId, cliente };
  };
  const avisos = () => consultar(
    `SELECT tipo, estado, id_membresia, id_usuario_atencion, fecha_atencion
     FROM notificaciones ORDER BY id_notificacion`
  );
  const unAviso = async () => {
    await membresia('2026-12-12');
    await reconcile(NOW);
    const [fila] = await consultar('SELECT id_notificacion AS id FROM notificaciones');
    return fila.id;
  };
  const auditorias = async () => (await consultar(
    "SELECT COUNT(*) AS n FROM auditoria WHERE accion = 'atender_notificacion'"
  ))[0].n;

  beforeAll(async () => {
    await vaciarTablas();
    const correo = 'admin-fallo@prueba.com';
    await insertarUsuario({ nombre: 'Admin fallos', correo, rol: 'administrador' });
    const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
    token = sesion.body.data.token;
    const tipo = await ejecutar(
      "INSERT INTO tipos_membresia (nombre, duracion, precio, estado) VALUES ('Mensual fallos', 30, 100, 'activo')"
    );
    idTipo = tipo.insertId;
  });

  beforeEach(async () => {
    for (const tabla of ['notificaciones', 'auditoria', 'accesos', 'pagos', 'membresias']) {
      await ejecutar(`DELETE FROM ${tabla}`);
    }
  });

  afterEach(() => {
    Object.assign(fallo, { insertarAcceso: null, descartar: false, atender: false });
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  afterAll(async () => {
    await cerrarPool();
  });

  it.each([
    ['por_vencer', '2026-12-12'],
    ['vencida', '2026-12-08'],
  ])('test_una_renovacion_en_curso_impide_el_aviso_%s', async (_caso, fin) => {
    const { id, cliente } = await membresia(fin);
    const renovacion = await obtenerPool().getConnection();
    await renovacion.beginTransaction();
    await renovacion.execute("UPDATE membresias SET estado = 'vencida' WHERE id_membresia = ?", [id]);
    await renovacion.execute(
      `INSERT INTO membresias (id_cliente, id_tipo_membresia, fecha_inicio, fecha_fin, estado, precio_acordado)
       VALUES (?, ?, '2026-12-13', '2027-01-12', 'activa', 100)`,
      [cliente, idTipo]
    );

    // La revisión encuentra el periodo antiguo y queda esperando el bloqueo.
    fallo.candidatas.length = 0;
    const revision = reconcile(NOW);
    await new Promise((resolver) => setTimeout(resolver, 400));
    await renovacion.commit();
    renovacion.release();
    await revision;

    expect(fallo.candidatas).toContain(id);
    expect(await avisos()).toEqual([]);
  });

  it('test_si_falla_el_descarte_la_renovacion_completa_se_revierte', async () => {
    const { id } = await membresia('2026-12-12');
    await reconcile(NOW);
    fallo.descartar = true;
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const r = await pedir('put', `/api/membresias/${id}/renovar`, {});

    expect(r.status).toBe(500);
    expect(await consultar('SELECT id_membresia, estado FROM membresias'))
      .toEqual([{ id_membresia: id, estado: 'activa' }]);
    expect(await avisos()).toEqual([expect.objectContaining({ estado: 'pendiente' })]);
  });

  it('test_un_fallo_al_alertar_no_altera_el_acceso_y_la_revision_lo_recupera', async () => {
    fallo.insertarAcceso = Object.assign(new Error('sin conexión'), { code: 'ECONNRESET' });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const r = await request(app).post('/api/acceso/intento')
      .send({ descriptor_facial: Array.from({ length: 128 }, () => 0.9) });

    expect(r.status).toBe(200);
    expect(r.body.data.resultado).toBe('rechazado');
    const antes = await consultar('SELECT * FROM accesos');
    expect(antes).toHaveLength(1);
    expect(await avisos()).toEqual([]);

    fallo.insertarAcceso = null;
    await reconcile(NOW);
    await reconcile(NOW);

    expect(await avisos()).toHaveLength(1);
    expect(await consultar('SELECT * FROM accesos')).toEqual(antes);
  });

  it('test_solo_la_clave_duplicada_se_considera_ya_satisfecha', async () => {
    fallo.insertarAcceso = Object.assign(new Error('duplicada'), { code: 'ER_DUP_ENTRY' });
    await expect(createAccessAlert(1, 'x')).resolves.toBe(false);

    fallo.insertarAcceso = Object.assign(new Error('otro fallo'), { code: 'ER_LOCK_DEADLOCK' });
    await expect(createAccessAlert(1, 'x')).rejects.toThrow('otro fallo');
  });

  it('test_si_falla_la_actualizacion_no_queda_atendida_ni_auditada_y_el_log_no_expone_sql', async () => {
    const id = await unAviso();
    fallo.atender = true;
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {});

    const r = await pedir('patch', `/api/notificaciones/${id}/atencion`);

    expect(r.status).toBe(500);
    expect(r.body.message).toBe('Error interno del servidor');
    expect(await avisos()).toEqual([expect.objectContaining({
      estado: 'pendiente', id_usuario_atencion: null, fecha_atencion: null,
    })]);
    expect(await auditorias()).toBe(0);
    const lineas = registro.mock.calls.flat().join('\n');
    expect(lineas).toContain('ER_PARSE_ERROR');
    expect(lineas).not.toMatch(/SQL syntax|UPDATE notificaciones/);
  });

  it('test_si_falla_la_confirmacion_se_revierten_el_cambio_y_la_auditoria', async () => {
    const id = await unAviso();
    const pool = obtenerPool();
    const obtener = pool.getConnection.bind(pool);
    vi.spyOn(pool, 'getConnection').mockImplementation(async () => {
      const conexion = await obtener();
      conexion.commit = async () => {
        delete conexion.commit;
        throw Object.assign(new Error('Lost connection during COMMIT'), { code: 'PROTOCOL_CONNECTION_LOST' });
      };
      return conexion;
    });
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const r = await pedir('patch', `/api/notificaciones/${id}/atencion`);
    vi.restoreAllMocks();

    expect(r.status).toBe(500);
    expect(await avisos()).toEqual([expect.objectContaining({ estado: 'pendiente' })]);
    expect(await auditorias()).toBe(0);
    // La conexión quedó utilizable: el siguiente intento sí se confirma.
    expect((await pedir('patch', `/api/notificaciones/${id}/atencion`)).status).toBe(200);
    expect(await auditorias()).toBe(1);
  });

  it('test_una_notificacion_no_aplicable_no_se_puede_atender', async () => {
    const id = await unAviso();
    await ejecutar("UPDATE notificaciones SET estado = 'no_aplicable'");

    expect((await pedir('patch', `/api/notificaciones/${id}/atencion`)).status).toBe(409);
    expect(await auditorias()).toBe(0);
  });

  it('test_las_rutas_de_notificaciones_exigen_sesion', async () => {
    expect((await request(app).get('/api/notificaciones')).status).toBe(401);
    expect((await request(app).patch('/api/notificaciones/1/atencion')).status).toBe(401);
  });

  it('test_las_notificaciones_y_la_auditoria_usan_un_motor_transaccional', async () => {
    const filas = await consultar(
      `SELECT table_name AS tabla, engine AS motor FROM information_schema.tables
       WHERE table_schema = DATABASE() AND table_name IN ('notificaciones', 'auditoria')`
    );

    expect(filas.map((f) => f.motor)).toEqual(['InnoDB', 'InnoDB']);
  });

  it('test_la_revision_se_repite_cada_dia_a_la_hora_configurada', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T18:00:00Z')); // 12:00 en la zona
    let ejecuciones = 0;
    const detener = startScheduler({
      run: async () => { ejecuciones += 1; return { created: 0 }; },
      log: { log: () => {}, error: () => {} },
    });
    await vi.advanceTimersByTimeAsync(18 * 3600 * 1000 - 1000);
    expect(ejecuciones).toBe(1);

    await vi.advanceTimersByTimeAsync(1000);
    expect(ejecuciones).toBe(2);
    await vi.advanceTimersByTimeAsync(24 * 3600 * 1000);
    expect(ejecuciones).toBe(3);

    detener();
    await vi.advanceTimersByTimeAsync(48 * 3600 * 1000);
    expect(ejecuciones).toBe(3);
  });
});
