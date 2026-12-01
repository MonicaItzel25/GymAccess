// El registro facial no puede dejar un descriptor sin consentimiento ni sin
// auditoría (Sprint 5, FR-009, FR-012 y SC-003).

import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar, obtenerPool } from '../../src/config/db.js';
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
const descriptor = Array.from({ length: 128 }, (_, i) => (i % 5) / 10);

describe('Registro facial y consentimiento', () => {
  let token;
  let idAdmin;
  let serie = 0;

  const registrar = (idCliente) => request(app)
    .post(`/api/clientes/${idCliente}/rostro`)
    .set('Authorization', `Bearer ${token}`)
    .send({ descriptor_facial: descriptor });
  const total = async (sql, valores = []) => (await consultar(sql, valores))[0].n;
  const rostros = (id) => total('SELECT COUNT(*) AS n FROM rostros WHERE id_cliente = ?', [id]);
  async function clienteConConsentimiento() {
    serie += 1;
    const id = await insertarCliente({
      nombre: 'Rostro', apellido: `Prueba${serie}`, correo: `rostro-rev-${serie}@prueba.com`,
    });
    await ejecutar('DELETE FROM consentimientos WHERE id_cliente = ?', [id]);
    await ejecutar(
      `INSERT INTO consentimientos (tipo, id_cliente, version_aviso, id_usuario_registro)
       VALUES ('biometrico', ?, 'v1', ?)`,
      [id, idAdmin]
    );
    return id;
  }

  beforeAll(async () => {
    await vaciarTablas();
    const correo = 'admin-rostro-rev@prueba.com';
    idAdmin = await insertarUsuario({ nombre: 'Admin rostro', correo, rol: 'administrador' });
    const sesion = await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' });
    token = sesion.body.data.token;
  });

  beforeEach(async () => {
    fallo.auditoria = false;
    await ejecutar('DELETE FROM auditoria');
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    await cerrarPool();
  });

  it('test_una_revocacion_en_curso_impide_guardar_el_rostro', async () => {
    const id = await clienteConConsentimiento();
    const revocacion = await obtenerPool().getConnection();
    await revocacion.beginTransaction();
    await revocacion.execute(
      `UPDATE consentimientos SET fecha_revocacion = CURRENT_TIMESTAMP
       WHERE id_cliente = ? AND tipo = 'biometrico' AND fecha_revocacion IS NULL`,
      [id]
    );
    await revocacion.execute('DELETE FROM rostros WHERE id_cliente = ?', [id]);

    // El registro llega antes de que la revocación se confirme.
    const respuesta = registrar(id).then((r) => r);
    await new Promise((resolver) => setTimeout(resolver, 500));
    await revocacion.commit();
    revocacion.release();

    expect((await respuesta).status).toBe(409);
    expect(await rostros(id)).toBe(0);
  });

  it('test_sin_auditoria_no_se_guarda_el_rostro', async () => {
    const id = await clienteConConsentimiento();
    const registro = vi.spyOn(console, 'error').mockImplementation(() => {});

    fallo.auditoria = true;
    expect((await registrar(id)).status).toBe(500);
    expect(await rostros(id)).toBe(0);

    fallo.auditoria = false;
    expect((await registrar(id)).status).toBeLessThan(300);
    expect(await rostros(id)).toBe(1);
    expect(await total("SELECT COUNT(*) AS n FROM auditoria WHERE accion = 'registrar_rostro'")).toBe(1);
    registro.mockRestore();
  });
});
