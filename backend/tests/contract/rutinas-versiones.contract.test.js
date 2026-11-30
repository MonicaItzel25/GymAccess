// Pruebas de contrato del historial de versiones de rutinas (FR-015): cuándo se
// crea una versión, inmutabilidad, permisos y copia de las rutinas existentes.

import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar, obtenerPool } from '../../src/config/db.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

const app = crearApp();

describe('Historial de versiones de rutinas', () => {
  const tokens = {};
  const ids = {};
  let idCliente;
  let idRutina;
  let idEntrenador;

  const pedir = (metodo, ruta, rol, cuerpo) =>
    request(app)[metodo](ruta).set('Authorization', `Bearer ${tokens[rol]}`).send(cuerpo);
  const fila = (clave, extra = {}) => ({ id_ejercicio: ids[clave], series: 3, repeticiones: 10, ...extra });
  const versiones = () => pedir('get', `/api/rutinas/${idRutina}/versiones`, 'entrenador');
  const version = (numero) => pedir('get', `/api/rutinas/${idRutina}/versiones/${numero}`, 'entrenador');
  const editar = (cuerpo) => pedir('put', `/api/rutinas/${idRutina}`, 'entrenador', cuerpo);
  const original = () => [fila('sentadilla', { peso_recomendado: 20, instrucciones: 'Despacio' }), fila('plancha')];

  beforeAll(async () => {
    await vaciarTablas();
    const cuentas = {};
    for (const [clave, rol] of [
      ['admin', 'administrador'], ['recepcion', 'recepcionista'], ['entrenador', 'entrenador'],
      ['otro', 'entrenador'], ['cliente', 'cliente'],
    ]) {
      const correo = `${clave}-ver@prueba.com`;
      cuentas[clave] = await insertarUsuario({ nombre: `Cuenta ${clave}`, correo, rol });
      const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
      tokens[clave] = sesion.body.data.token;
    }
    idCliente = await insertarCliente({ correo: 'cliente-ver@prueba.com' });
    const perfil = await pedir('post', '/api/entrenadores', 'admin', { id_usuario: cuentas.entrenador });
    idEntrenador = perfil.body.data.id_entrenador;
    await pedir('post', '/api/entrenadores', 'admin', { id_usuario: cuentas.otro });
    await pedir('post', '/api/asignaciones', 'admin', { id_cliente: idCliente, id_entrenador: idEntrenador });
    for (const clave of ['sentadilla', 'plancha', 'remo']) {
      const r = await pedir('post', '/api/ejercicios', 'admin', { nombre: `Ejercicio ${clave}`, descripcion: clave });
      ids[clave] = r.body.data.id_ejercicio;
    }
  });

  beforeEach(async () => {
    const r = await pedir('post', '/api/rutinas', 'entrenador', {
      id_cliente: idCliente, nombre: 'Fuerza', ejercicios: original(),
    });
    expect(r.status).toBe(201);
    idRutina = r.body.data.id_rutina;
  });

  afterAll(async () => {
    await cerrarPool();
  });

  it('test_el_alta_crea_la_version_uno', async () => {
    const r = await versiones();

    expect(r.status).toBe(200);
    expect(r.body.data).toEqual([
      expect.objectContaining({ numero_version: 1, nombre: 'Fuerza', origen: 'creacion', id_entrenador: idEntrenador }),
    ]);
    expect((await pedir('get', `/api/rutinas/${idRutina}`, 'entrenador')).body.data.version_actual).toBe(1);
  });

  it('test_editar_conserva_los_parametros_anteriores_en_la_version_previa', async () => {
    const r = await editar({ ejercicios: [fila('sentadilla', { series: 5, peso_recomendado: 30 })] });

    expect(r.status).toBe(200);
    expect(r.body.data.version_actual).toBe(2);
    expect(r.body.data.ejercicios).toHaveLength(1);
    const anterior = (await version(1)).body.data;
    expect(anterior.ejercicios).toHaveLength(2);
    expect(anterior.ejercicios[0]).toMatchObject({ series: 3, instrucciones: 'Despacio' });
    expect(Number(anterior.ejercicios[0].peso_recomendado)).toBe(20);
    expect((await versiones()).body.data.map((v) => v.numero_version)).toEqual([2, 1]);
  });

  it('test_cambiar_solo_el_nombre_crea_una_version_con_la_misma_composicion', async () => {
    const r = await editar({ nombre: 'Fuerza B' });

    expect(r.body.data.version_actual).toBe(2);
    expect(r.body.data.ejercicios).toHaveLength(2);
    expect((await version(1)).body.data.nombre).toBe('Fuerza');
    expect((await version(2)).body.data.nombre).toBe('Fuerza B');
  });

  it('test_guardar_sin_cambios_no_crea_version', async () => {
    const r = await editar({ nombre: 'Fuerza', ejercicios: original() });

    expect(r.status).toBe(200);
    expect(r.body.data.version_actual).toBe(1);
    expect((await versiones()).body.data).toHaveLength(1);
  });

  it('test_cambiar_el_estado_no_crea_version', async () => {
    await pedir('patch', `/api/rutinas/${idRutina}/estado`, 'entrenador', { estado: 'activa' });
    await pedir('patch', `/api/rutinas/${idRutina}/estado`, 'entrenador', { estado: 'inactiva' });

    expect((await versiones()).body.data).toHaveLength(1);
  });

  it('test_un_cambio_en_el_catalogo_no_altera_el_historial', async () => {
    await pedir('put', `/api/ejercicios/${ids.plancha}`, 'admin', { nombre: 'Plancha lateral' });
    try {
      expect((await version(1)).body.data.ejercicios[1].nombre).toBe('Ejercicio plancha');
      expect((await versiones()).body.data).toHaveLength(1);
    } finally {
      await pedir('put', `/api/ejercicios/${ids.plancha}`, 'admin', { nombre: 'Ejercicio plancha' });
    }
  });

  it('test_el_cliente_ve_solo_la_version_actual_de_su_rutina_activa', async () => {
    await editar({ ejercicios: [fila('remo')] });
    await pedir('patch', `/api/rutinas/${idRutina}/estado`, 'entrenador', { estado: 'activa' });

    const r = await pedir('get', '/api/mi-entrenamiento/rutina', 'cliente');

    expect(r.body.data.version_actual).toBe(2);
    expect(r.body.data.ejercicios.map((e) => e.nombre)).toEqual(['Ejercicio remo']);
  });

  it.each(['admin', 'recepcion', 'cliente'])('test_deniega_el_historial_al_rol_%s', async (rol) => {
    expect((await pedir('get', `/api/rutinas/${idRutina}/versiones`, rol)).status).toBe(403);
    expect((await pedir('get', `/api/rutinas/${idRutina}/versiones/1`, rol)).status).toBe(403);
  });

  it('test_deniega_el_historial_a_un_entrenador_sin_asignacion', async () => {
    expect((await pedir('get', `/api/rutinas/${idRutina}/versiones`, 'otro')).status).toBe(403);
    expect((await pedir('get', `/api/rutinas/${idRutina}/versiones/1`, 'otro')).status).toBe(403);
  });

  it('test_responde_404_y_400_ante_identificadores_no_validos', async () => {
    expect((await version(9)).status).toBe(404);
    expect((await pedir('get', '/api/rutinas/999999/versiones', 'entrenador')).status).toBe(404);
    expect((await version(0)).status).toBe(400);
    expect((await pedir('get', '/api/rutinas/abc/versiones', 'entrenador')).status).toBe(400);
  });

  it.each(['put', 'delete', 'patch'])('test_no_existe_la_operacion_%s_sobre_una_version', async (metodo) => {
    const r = await pedir(metodo, `/api/rutinas/${idRutina}/versiones/1`, 'entrenador', {});

    expect(r.status).toBe(404);
  });

  it('test_la_migracion_copia_como_version_uno_las_rutinas_existentes_sin_duplicar', async () => {
    // Rutina «heredada»: solo en las tablas anteriores a la 008.
    const alta = await ejecutar(
      'INSERT INTO rutinas (id_cliente, id_entrenador, nombre) VALUES (?, ?, ?)',
      [idCliente, idEntrenador, 'Heredada']
    );
    await ejecutar(
      `INSERT INTO ejercicio_rutina (id_rutina, id_ejercicio, orden, series, repeticiones, peso_recomendado)
       VALUES (?, ?, 1, 4, 8, 12.5), (?, ?, 2, 2, 20, NULL)`,
      [alta.insertId, ids.sentadilla, alta.insertId, ids.plancha]
    );
    const sql = fs.readFileSync(
      new URL('../../../database/migrations/008_versionar_rutinas.sql', import.meta.url), 'utf8'
    );
    const inserciones = sql.match(/^INSERT INTO [\s\S]*?;/gm);
    expect(inserciones).toHaveLength(2);

    const conexion = await obtenerPool().getConnection();
    try {
      for (let vuelta = 0; vuelta < 2; vuelta += 1) {
        for (const sentencia of inserciones) await conexion.query(sentencia);
      }
    } finally {
      conexion.release();
    }

    const [{ total }] = await consultar(
      'SELECT COUNT(*) AS total FROM rutina_versiones WHERE id_rutina = ?', [alta.insertId]
    );
    expect(total).toBe(1);
    idRutina = alta.insertId;
    const copia = (await version(1)).body.data;
    expect(copia.origen).toBe('migracion');
    expect(copia.ejercicios.map((e) => [e.orden, e.series, e.repeticiones])).toEqual([[1, 4, 8], [2, 2, 20]]);
  });
});
