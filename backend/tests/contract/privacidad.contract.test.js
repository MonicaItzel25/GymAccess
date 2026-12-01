// Pruebas de contrato de privacidad (Sprint 5): aviso público, consentimientos,
// registro y uso del rostro, revocación, permisos y aceptación del personal.

import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { consultar, ejecutar } from '../../src/config/db.js';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

const app = crearApp();
const descriptor = Array.from({ length: 128 }, (_, i) => (i % 7) / 10);

describe('Privacidad y datos biométricos', () => {
  const tokens = {};
  const ids = {};
  let version;
  let serie = 0;

  const pedir = (metodo, ruta, rol, cuerpo) => {
    const peticion = request(app)[metodo](ruta);
    if (rol) peticion.set('Authorization', `Bearer ${tokens[rol]}`);
    return peticion.send(cuerpo);
  };
  const entrar = async (correo) =>
    (await request(app).post('/api/auth/login').send({ correo, password: 'Prueba1234' })).body.data.token;
  const nuevoSinConsentimiento = () => {
    serie += 1;
    return insertarCliente({ correo: `priv-${serie}@prueba.com`, consentimientos: [] });
  };
  const consentir = (id, tipo, rol = 'recepcion') =>
    pedir('post', `/api/clientes/${id}/consentimientos`, rol, { tipo, version });
  const rostros = async (id) =>
    (await consultar('SELECT COUNT(*) AS n FROM rostros WHERE id_cliente = ?', [id]))[0].n;
  const intento = () => pedir('post', '/api/acceso/intento', null, { descriptor_facial: descriptor });

  beforeAll(async () => {
    await vaciarTablas();
    for (const [clave, rol] of [
      ['admin', 'administrador'], ['recepcion', 'recepcionista'],
      ['entrenador', 'entrenador'], ['cliente', 'cliente'],
    ]) {
      const correo = `${clave}-priv@prueba.com`;
      ids[clave] = await insertarUsuario({ nombre: `Cuenta ${clave}`, correo, rol });
      tokens[clave] = await entrar(correo);
    }
    version = (await pedir('get', '/api/privacidad/aviso', null)).body.data?.version;
  });

  beforeEach(async () => {
    await ejecutar('DELETE FROM notificaciones');
    await ejecutar('DELETE FROM accesos');
    await ejecutar('DELETE FROM rostros');
  });

  afterAll(async () => {
    await cerrarPool();
  });

  it('test_el_aviso_se_consulta_sin_sesion_con_version_y_fecha', async () => {
    const r = await pedir('get', '/api/privacidad/aviso', null);

    expect(r.status).toBe(200);
    expect(r.body.data).toMatchObject({ version: 'v2', fecha: '2026-12-01' });
    expect(r.body.data.texto).toContain('Gimnasio Vida Fitness');
  });

  it.each([
    ['sin_consentimiento', undefined],
    ['con_una_version_distinta', { version: 'v0' }],
  ])('test_rechaza_el_alta_de_un_cliente_%s', async (_caso, consentimiento) => {
    const r = await pedir('post', '/api/clientes', 'recepcion', {
      nombre: 'Sin', apellido: 'Permiso', correo: 'sin-permiso@prueba.com', consentimiento,
    });

    expect(r.status).toBe(400);
    const [{ n }] = await consultar("SELECT COUNT(*) AS n FROM clientes WHERE correo = 'sin-permiso@prueba.com'");
    expect(n).toBe(0);
  });

  it('test_el_aviso_vigente_informa_menores_conservacion_y_plazo_de_respuesta', async () => {
    const r = await request(app).get('/api/privacidad/aviso');

    for (const esperado of [
      '## Menores de edad', 'un año después de su baja', '20 días hábiles',
      'Domicilio y medio de contacto: por definir.',
    ]) expect(r.body.data.texto).toContain(esperado);
  });

  it('test_el_alta_guarda_cliente_y_consentimiento_con_responsable', async () => {
    const r = await pedir('post', '/api/clientes', 'recepcion', {
      nombre: 'Ana', apellido: 'Acepta', correo: 'acepta@prueba.com', consentimiento: { version },
    });

    expect(r.status).toBe(201);
    const filas = await consultar('SELECT * FROM consentimientos WHERE id_cliente = ?', [r.body.data.id_cliente]);
    expect(filas).toHaveLength(1);
    expect(filas[0]).toMatchObject({
      tipo: 'datos_cliente', version_aviso: version, id_usuario_registro: ids.recepcion,
    });
    expect(filas[0].fecha_aceptacion).toBeTruthy();
  });

  it('test_no_registra_el_rostro_sin_consentimiento_biometrico', async () => {
    const id = await nuevoSinConsentimiento();
    await consentir(id, 'datos_cliente');

    const r = await pedir('post', `/api/clientes/${id}/rostro`, 'recepcion', { descriptor_facial: descriptor });

    expect(r.status).toBe(409);
    expect(await rostros(id)).toBe(0);
  });

  it('test_con_consentimiento_biometrico_registra_el_rostro_sin_devolver_el_descriptor', async () => {
    const id = await nuevoSinConsentimiento();
    expect((await consentir(id, 'biometrico')).status).toBe(201);

    const r = await pedir('post', `/api/clientes/${id}/rostro`, 'recepcion', { descriptor_facial: descriptor });

    expect(r.status).toBeLessThan(300);
    expect(JSON.stringify(r.body)).not.toContain('descriptor');
    expect(await rostros(id)).toBe(1);
  });

  it('test_un_rostro_guardado_sin_consentimiento_no_identifica', async () => {
    const id = await nuevoSinConsentimiento();
    await ejecutar(
      "INSERT INTO rostros (id_cliente, descriptor_facial, estado) VALUES (?, ?, 'activo')",
      [id, JSON.stringify(descriptor)]
    );

    const antes = await intento();
    await consentir(id, 'biometrico');
    const despues = await intento();

    expect(antes.body.data.cliente).toBeFalsy();
    expect(despues.body.data.cliente).toMatchObject({ id_cliente: id });
  });

  it('test_no_duplica_un_consentimiento_vigente', async () => {
    const id = await nuevoSinConsentimiento();
    await consentir(id, 'biometrico');

    expect((await consentir(id, 'biometrico')).status).toBe(409);
  });

  it.each([
    ['tipo_desconocido', { tipo: 'personal' }, 400],
    ['version_distinta', { version: 'v0' }, 400],
  ])('test_rechaza_registrar_con_%s', async (_caso, cambio, estado) => {
    const id = await nuevoSinConsentimiento();

    const r = await pedir('post', `/api/clientes/${id}/consentimientos`, 'admin', {
      tipo: 'biometrico', version, ...cambio,
    });

    expect(r.status).toBe(estado);
  });

  it('test_responde_404_al_registrar_para_un_cliente_inexistente', async () => {
    expect((await consentir(999999, 'biometrico', 'admin')).status).toBe(404);
  });

  it('test_el_estado_indica_que_consentimientos_estan_vigentes', async () => {
    const id = await nuevoSinConsentimiento();
    await consentir(id, 'datos_cliente');

    const r = await pedir('get', `/api/clientes/${id}/consentimientos/estado`, 'recepcion');

    expect(r.body.data).toEqual({ datos_cliente: true, biometrico: false });
  });

  it('test_revocar_elimina_el_rostro_conserva_el_historial_y_audita', async () => {
    const id = await nuevoSinConsentimiento();
    await consentir(id, 'biometrico');
    await pedir('post', `/api/clientes/${id}/rostro`, 'recepcion', { descriptor_facial: descriptor });
    await intento();

    const r = await pedir('post', `/api/clientes/${id}/consentimientos/biometrico/revocacion`, 'admin');

    expect(r.status).toBe(200);
    expect(await rostros(id)).toBe(0);
    const [{ n }] = await consultar('SELECT COUNT(*) AS n FROM accesos WHERE id_cliente = ?', [id]);
    expect(n).toBe(1);
    expect((await intento()).body.data.cliente).toBeFalsy();
    const historial = (await pedir('get', `/api/clientes/${id}/consentimientos`, 'admin')).body.data;
    expect(historial[0]).toMatchObject({ tipo: 'biometrico', registrado_por: 'Cuenta recepcion', revocado_por: 'Cuenta admin' });
    expect(historial[0].fecha_revocacion).toBeTruthy();
    const auditoria = await consultar(
      "SELECT descripcion FROM auditoria WHERE accion = 'revocar_consentimiento_biometrico'"
    );
    expect(auditoria.length).toBeGreaterThan(0);
    expect((await consentir(id, 'biometrico')).status).toBe(201);
  });

  it('test_revocar_sin_consentimiento_vigente_responde_409', async () => {
    const id = await nuevoSinConsentimiento();

    const r = await pedir('post', `/api/clientes/${id}/consentimientos/biometrico/revocacion`, 'admin');

    expect(r.status).toBe(409);
  });

  it.each(['recepcion', 'entrenador', 'cliente'])('test_solo_el_administrador_revoca_y_consulta_historial_no_%s', async (rol) => {
    const id = await nuevoSinConsentimiento();
    await consentir(id, 'biometrico', 'admin');

    const revocar = await pedir('post', `/api/clientes/${id}/consentimientos/biometrico/revocacion`, rol);
    const historial = await pedir('get', `/api/clientes/${id}/consentimientos`, rol);

    expect(revocar.status).toBe(403);
    expect(historial.status).toBe(403);
  });

  it.each(['entrenador', 'cliente'])('test_el_rol_%s_no_registra_consentimientos', async (rol) => {
    const id = await nuevoSinConsentimiento();

    expect((await consentir(id, 'biometrico', rol)).status).toBe(403);
  });

  it.each([
    ['administrador', '/api/usuarios'],
    ['recepcionista', '/api/clientes'],
    ['entrenador', '/api/clientes'],
  ])('test_el_%s_debe_aceptar_el_aviso_antes_de_usar_el_sistema', async (rol, ruta) => {
    const correo = `nuevo-${rol}@prueba.com`;
    await insertarUsuario({ nombre: `Nuevo ${rol}`, correo, rol, aceptaAviso: false });
    tokens.nuevo = await entrar(correo);

    const antes = await pedir('get', ruta, 'nuevo');
    const estado = await pedir('get', '/api/privacidad/mi-aceptacion', 'nuevo');
    const mala = await pedir('post', '/api/privacidad/mi-aceptacion', 'nuevo', { version: 'v0' });
    const aceptar = await pedir('post', '/api/privacidad/mi-aceptacion', 'nuevo', { version });
    const despues = await pedir('get', ruta, 'nuevo');

    expect(antes.status).toBe(403);
    expect(antes.body.codigo).toBe('AVISO_PENDIENTE');
    expect(estado.body.data).toEqual({ requerida: true, version });
    expect(mala.status).toBe(400);
    expect(aceptar.status).toBe(201);
    expect(despues.status).toBe(200);
  });

  it('test_una_aceptacion_de_una_version_anterior_no_basta', async () => {
    const correo = 'version-anterior@prueba.com';
    const id = await insertarUsuario({ nombre: 'Antiguo', correo, rol: 'recepcionista', aceptaAviso: false });
    await ejecutar(
      "INSERT INTO consentimientos (tipo, id_usuario_titular, version_aviso) VALUES ('personal', ?, 'v0')", [id]
    );
    tokens.antiguo = await entrar(correo);

    expect((await pedir('get', '/api/clientes', 'antiguo')).status).toBe(403);
  });

  it('test_el_cliente_no_necesita_la_aceptacion_del_personal', async () => {
    const estado = await pedir('get', '/api/privacidad/mi-aceptacion', 'cliente');

    expect(estado.body.data.requerida).toBe(false);
  });
});
