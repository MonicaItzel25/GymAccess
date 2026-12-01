// Cambio de la contraseña propia (Sprint 6, FR-015), sobre gym_db_pruebas.

import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { obtenerPool } from '../../src/config/db.js';
import { vaciarTablas, insertarUsuario, cerrarPool } from '../helpers/baseDatos.js';

const app = crearApp();
let counter = 0;

/** Cada caso usa un correo propio: el bloqueo por intentos vive en memoria. */
async function createSession(rol = 'recepcionista') {
  counter += 1;
  const correo = `cambio${counter}@prueba.com`;
  const id = await insertarUsuario({ correo, rol });
  const login = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
  return { id, correo, token: login.body.data.token };
}

const change = (token, body) => request(app)
  .post('/api/auth/password').set('Authorization', `Bearer ${token}`).send(body);
const login = (correo, password) => request(app).post('/api/auth/login').send({ correo, password });
const auditRows = async () => (await obtenerPool().query(
  "SELECT id_usuario, resultado, descripcion FROM auditoria WHERE accion = 'cambiar_contrasena'"
))[0];

describe('Cambio de contraseña propia', () => {
  beforeEach(async () => {
    await vaciarTablas();
  });

  afterAll(async () => {
    await cerrarPool();
  });

  it.each(['administrador', 'recepcionista', 'entrenador', 'cliente'])(
    'test_el_rol_%s_cambia_su_contrasena',
    async (rol) => {
      const session = await createSession(rol);

      const response = await change(session.token, { current_password: 'Prueba1234', new_password: 'Nueva1234' });

      expect(response.status).toBe(200);
      expect((await login(session.correo, 'Nueva1234')).status).toBe(200);
      expect((await login(session.correo, 'Prueba1234')).status).toBe(401);
    }
  );

  it('test_audita_el_cambio_sin_guardar_contrasenas', async () => {
    const session = await createSession();

    await change(session.token, { current_password: 'Prueba1234', new_password: 'Nueva1234' });

    const rows = await auditRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id_usuario: session.id, resultado: 'exitoso' });
    expect(rows[0].descripcion).not.toMatch(/Prueba1234|Nueva1234|\$2b\$/);
  });

  it('test_solo_cambia_la_cuenta_de_la_sesion', async () => {
    const session = await createSession();
    const other = await createSession();

    await change(session.token, {
      current_password: 'Prueba1234', new_password: 'Nueva1234', id_usuario: other.id,
    });

    expect((await login(other.correo, 'Prueba1234')).status).toBe(200);
  });

  it('test_rechaza_la_contrasena_actual_incorrecta_sin_cerrar_la_sesion', async () => {
    const session = await createSession();

    const response = await change(session.token, { current_password: 'Mala12345', new_password: 'Nueva1234' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('La contraseña actual no es correcta');
    expect((await login(session.correo, 'Prueba1234')).status).toBe(200);
    expect((await auditRows())[0].resultado).toBe('rechazado');
  });

  it('test_bloquea_tras_cinco_intentos_con_la_contrasena_actual_incorrecta', async () => {
    const session = await createSession();
    for (let i = 0; i < 5; i += 1) {
      await change(session.token, { current_password: 'Mala12345', new_password: 'Nueva1234' });
    }

    const response = await change(session.token, { current_password: 'Prueba1234', new_password: 'Nueva1234' });

    expect(response.status).toBe(409);
  });

  it.each([
    ['sin la actual', { new_password: 'Nueva1234' }],
    ['actual que no es texto', { current_password: 12345678, new_password: 'Nueva1234' }],
    ['nueva corta', { current_password: 'Prueba1234', new_password: 'Ab1' }],
    ['nueva sin mayúscula', { current_password: 'Prueba1234', new_password: 'nueva1234' }],
    ['nueva sin número', { current_password: 'Prueba1234', new_password: 'NuevaClave' }],
    ['nueva demasiado larga', { current_password: 'Prueba1234', new_password: `A1${'a'.repeat(71)}` }],
    ['nueva igual a la actual', { current_password: 'Prueba1234', new_password: 'Prueba1234' }],
  ])('test_rechaza_datos_invalidos: %s', async (_name, body) => {
    const session = await createSession();

    const response = await change(session.token, body);

    expect(response.status).toBe(400);
    expect((await login(session.correo, 'Prueba1234')).status).toBe(200);
  });

  it('test_exige_sesion', async () => {
    const response = await request(app).post('/api/auth/password')
      .send({ current_password: 'Prueba1234', new_password: 'Nueva1234' });

    expect(response.status).toBe(401);
  });

  it('test_una_cuenta_inactiva_no_puede_cambiarla', async () => {
    const session = await createSession();
    await obtenerPool().execute("UPDATE usuarios SET estado = 'inactivo' WHERE id_usuario = ?", [session.id]);

    const response = await change(session.token, { current_password: 'Prueba1234', new_password: 'Nueva1234' });

    expect(response.status).toBe(400);
  });
});
