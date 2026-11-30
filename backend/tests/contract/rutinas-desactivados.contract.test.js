// Pruebas de contrato: edición de rutinas que conservan ejercicios desactivados
// (RN-008, FR-017). Se conservan los que la rutina ya tiene; no se agregan.

import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar } from '../../src/config/db.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

const app = crearApp();

describe('Rutinas con ejercicios desactivados', () => {
  const tokens = {};
  const ids = {};
  let idCliente;
  let idRutina;

  const pedir = (metodo, ruta, rol, cuerpo) =>
    request(app)[metodo](ruta).set('Authorization', `Bearer ${tokens[rol]}`).send(cuerpo);
  const fila = (clave, extra = {}) => ({ id_ejercicio: ids[clave], series: 3, repeticiones: 10, ...extra });
  const guardadas = async () => {
    const filas = await consultar(
      `SELECT id_ejercicio, series FROM rutina_version_ejercicios
       WHERE id_rutina = ? AND numero_version =
         (SELECT MAX(numero_version) FROM rutina_versiones WHERE id_rutina = ?)
       ORDER BY orden`,
      [idRutina, idRutina]
    );
    return filas.map((f) => [f.id_ejercicio, f.series]);
  };

  beforeAll(async () => {
    await vaciarTablas();
    const cuentas = {};
    for (const [clave, rol] of [['admin', 'administrador'], ['entrenador', 'entrenador']]) {
      const correo = `${clave}-desact@prueba.com`;
      cuentas[clave] = await insertarUsuario({ nombre: `Cuenta ${clave}`, correo, rol });
      const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
      tokens[clave] = sesion.body.data.token;
    }
    idCliente = await insertarCliente({ correo: 'cliente-desact@prueba.com' });
    const perfil = await pedir('post', '/api/entrenadores', 'admin', { id_usuario: cuentas.entrenador });
    await pedir('post', '/api/asignaciones', 'admin', {
      id_cliente: idCliente, id_entrenador: perfil.body.data.id_entrenador,
    });
    for (const clave of ['activo', 'conservado', 'ajeno']) {
      const r = await pedir('post', '/api/ejercicios', 'admin', { nombre: `Ejercicio ${clave}`, descripcion: clave });
      ids[clave] = r.body.data.id_ejercicio;
    }
  });

  // Cada caso parte de una rutina nueva que ya contiene el ejercicio que
  // después se desactiva; `ajeno` está desactivado y fuera de la rutina.
  beforeEach(async () => {
    for (const clave of ['conservado', 'ajeno']) {
      await pedir('put', `/api/ejercicios/${ids[clave]}/estado`, 'admin', { estado: 'activo' });
    }
    const r = await pedir('post', '/api/rutinas', 'entrenador', {
      id_cliente: idCliente, nombre: 'Original', ejercicios: [fila('activo'), fila('conservado')],
    });
    expect(r.status).toBe(201);
    idRutina = r.body.data.id_rutina;
    for (const clave of ['conservado', 'ajeno']) {
      await pedir('put', `/api/ejercicios/${ids[clave]}/estado`, 'admin', { estado: 'inactivo' });
    }
  });

  afterAll(async () => {
    await cerrarPool();
  });

  const editar = (ejercicios) =>
    pedir('put', `/api/rutinas/${idRutina}`, 'entrenador', { nombre: 'Ajustada', ejercicios });

  it('test_conserva_el_ejercicio_desactivado_y_permite_cambiar_sus_parametros', async () => {
    const r = await editar([fila('activo'), fila('conservado', { series: 5 })]);

    expect(r.status).toBe(200);
    expect(r.body.data.nombre).toBe('Ajustada');
    expect(await guardadas()).toEqual([[ids.activo, 3], [ids.conservado, 5]]);
  });

  it('test_permite_quitar_el_ejercicio_desactivado', async () => {
    expect((await editar([fila('activo')])).status).toBe(200);
    expect(await guardadas()).toEqual([[ids.activo, 3]]);
  });

  it('test_una_vez_quitado_no_puede_volver_a_agregarse', async () => {
    await editar([fila('activo')]);

    const r = await editar([fila('activo'), fila('conservado')]);

    expect(r.status).toBe(400);
    expect(r.body.message).toContain('desactivado');
    expect(await guardadas()).toEqual([[ids.activo, 3]]);
  });

  it.each([
    ['agregar_otro_ejercicio_desactivado', () => [fila('activo'), fila('conservado'), fila('ajeno')]],
    ['repetir_el_ejercicio_conservado', () => [fila('conservado'), fila('conservado')]],
  ])('test_rechaza_%s_sin_modificar_la_rutina', async (_caso, filas) => {
    const r = await editar(filas());

    expect(r.status).toBe(400);
    expect(r.body.message).toContain('desactivado');
    expect(await guardadas()).toEqual([[ids.activo, 3], [ids.conservado, 3]]);
  });

  it('test_el_alta_sigue_rechazando_ejercicios_desactivados', async () => {
    const r = await pedir('post', '/api/rutinas', 'entrenador', {
      id_cliente: idCliente, nombre: 'Nueva', ejercicios: [fila('conservado')],
    });

    expect(r.status).toBe(400);
    expect(r.body.message).toContain('rutinas nuevas');
  });
});
