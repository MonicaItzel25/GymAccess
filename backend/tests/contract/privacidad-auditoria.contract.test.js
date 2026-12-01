// Pruebas de que ningún consentimiento se guarda sin su auditoría
// (Sprint 5, FR-012 y SC-004).

import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar } from '../../src/config/db.js';
import { getNotice } from '../../src/services/aviso.service.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

// Permite simular que falla la escritura de auditoría.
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
const { version } = getNotice();

describe('Consentimientos y auditoría', () => {
  let token;
  let idAdmin;

  const pedir = (metodo, ruta, cuerpo) => request(app)[metodo](ruta)
    .set('Authorization', `Bearer ${token}`)
    .send(cuerpo);
  const total = async (sql, valores = []) => (await consultar(sql, valores))[0].n;
  const auditorias = (accion) => total('SELECT COUNT(*) AS n FROM auditoria WHERE accion = ?', [accion]);

  beforeAll(async () => {
    await vaciarTablas();
    const correo = 'admin-consent@prueba.com';
    idAdmin = await insertarUsuario({ nombre: 'Admin consentimientos', correo, rol: 'administrador' });
    const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
    token = sesion.body.data.token;
  });

  beforeEach(async () => {
    fallo.auditoria = false;
    await ejecutar('DELETE FROM auditoria');
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    await cerrarPool();
  });

  it('test_sin_auditoria_no_se_guarda_el_consentimiento_del_cliente', async () => {
    const id = await insertarCliente({ nombre: 'Sin', apellido: 'Registro', correo: 'sin-registro@prueba.com' });
    await ejecutar('DELETE FROM consentimientos WHERE id_cliente = ?', [id]);
    const registrar = () => pedir('post', `/api/clientes/${id}/consentimientos`, { tipo: 'biometrico', version });
    const guardados = () => total('SELECT COUNT(*) AS n FROM consentimientos WHERE id_cliente = ?', [id]);

    fallo.auditoria = true;
    expect((await registrar()).status).toBe(500);
    expect(await guardados()).toBe(0);

    fallo.auditoria = false;
    expect((await registrar()).status).toBe(201);
    expect(await guardados()).toBe(1);
    expect(await auditorias('registrar_consentimiento')).toBe(1);
  });

  it('test_sin_auditoria_no_se_da_de_alta_el_cliente', async () => {
    const alta = () => pedir('post', '/api/clientes', {
      nombre: 'Alta', apellido: 'Auditada', correo: 'alta-auditada@prueba.com',
      consentimiento: { version },
    });
    const clientes = () => total(
      "SELECT COUNT(*) AS n FROM clientes WHERE correo = 'alta-auditada@prueba.com'"
    );

    fallo.auditoria = true;
    expect((await alta()).status).toBe(500);
    expect(await clientes()).toBe(0);

    fallo.auditoria = false;
    expect((await alta()).status).toBe(201);
    expect(await auditorias('registrar_consentimiento')).toBe(1);
  });

  it('test_sin_auditoria_no_queda_aceptado_el_aviso_del_personal', async () => {
    await ejecutar('DELETE FROM consentimientos WHERE id_usuario_titular = ?', [idAdmin]);
    const aceptar = () => pedir('post', '/api/privacidad/mi-aceptacion', { version });

    fallo.auditoria = true;
    expect((await aceptar()).status).toBe(500);
    expect((await pedir('get', '/api/privacidad/mi-aceptacion')).body.data.requerida).toBe(true);

    fallo.auditoria = false;
    expect((await aceptar()).status).toBe(201);
    expect((await pedir('get', '/api/privacidad/mi-aceptacion')).body.data.requerida).toBe(false);
    expect(await auditorias('aceptar_aviso')).toBe(1);
  });
});
