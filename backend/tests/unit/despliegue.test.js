// Pruebas de la configuración de despliegue (Sprint 6): conexión cifrada,
// puerto, entrega del frontend e inicialización de la base de producción. No
// abren conexiones a ninguna base de datos.

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import bcrypt from 'bcrypt';
import { crearApp } from '../../src/app.js';
import {
  buildSslOptions,
  resolveTimeZone,
  resolvePort,
  resolveFrontendDir,
} from '../../src/config/runtime.js';
import { validateEnvironment, runSetup } from '../../../database/init-produccion.mjs';

describe('Conexión y puerto en producción', () => {
  it('test_sin_DB_SSL_la_conexion_local_no_usa_tls', () => {
    expect(buildSslOptions({})).toBeUndefined();
    expect(buildSslOptions({ DB_SSL: 'false' })).toBeUndefined();
  });

  it('test_con_DB_SSL_exige_tls_moderno_y_verifica_el_certificado', () => {
    expect(buildSslOptions({ DB_SSL: 'true' })).toEqual({
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true,
    });
  });

  it('test_acepta_una_zona_horaria_con_formato_de_desfase', () => {
    expect(resolveTimeZone({})).toBeNull();
    expect(resolveTimeZone({ DB_TIME_ZONE: '-06:00' })).toBe('-06:00');
  });

  it('test_rechaza_una_zona_horaria_con_otro_formato', () => {
    expect(() => resolveTimeZone({ DB_TIME_ZONE: "-06:00'; DROP TABLE x" })).toThrow('DB_TIME_ZONE');
  });

  it.each([
    [{ PORT: '10000', PUERTO: '3001' }, 10000],
    [{ PUERTO: '3101' }, 3101],
    [{}, 3001],
  ])('test_resuelve_el_puerto_%j', (env, puerto) => {
    expect(resolvePort(env)).toBe(puerto);
  });
});

describe('Entrega del frontend desde el backend', () => {
  let carpeta;

  beforeAll(() => {
    carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'gym-dist-'));
    fs.writeFileSync(path.join(carpeta, 'index.html'), '<!doctype html><div id="root">app</div>');
    fs.mkdirSync(path.join(carpeta, 'modelos'));
    fs.writeFileSync(path.join(carpeta, 'modelos', 'pesos.json'), '{"ok":true}');
  });

  afterAll(() => {
    fs.rmSync(carpeta, { recursive: true, force: true });
  });

  it('test_el_estado_del_servicio_responde_sin_sesion', async () => {
    const r = await request(crearApp()).get('/api/health');

    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true, data: { status: 'up' } });
  });

  it('test_sin_carpeta_compilada_no_se_sirve_el_frontend', async () => {
    const r = await request(crearApp()).get('/');

    expect(r.status).toBe(404);
    expect(r.body.message).toBe('Recurso no encontrado');
  });

  it.each(['/', '/mi-rutina', '/dashboard'])(
    'test_entrega_la_aplicacion_en_la_ruta_%s',
    async (ruta) => {
      const r = await request(crearApp({ frontendDir: carpeta })).get(ruta).set('Accept', 'text/html');

      expect(r.status).toBe(200);
      expect(r.text).toContain('<div id="root">');
    }
  );

  it('test_entrega_los_archivos_estaticos', async () => {
    const r = await request(crearApp({ frontendDir: carpeta })).get('/modelos/pesos.json');

    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true });
  });

  it.each(['/api', '/api/ruta-inexistente', '/modelos/falta.bin', '/assets/falta.js'])(
    'test_responde_404_en_%s_sin_devolver_la_aplicacion',
    async (ruta) => {
      const r = await request(crearApp({ frontendDir: carpeta })).get(ruta).set('Accept', 'text/html');

      expect(r.status).toBe(404);
      expect(r.body.message).toBe('Recurso no encontrado');
    }
  );

  it('test_un_envio_a_una_ruta_de_la_aplicacion_responde_404', async () => {
    const r = await request(crearApp({ frontendDir: carpeta })).post('/mi-rutina');

    expect(r.status).toBe(404);
  });

  it('test_solo_busca_la_carpeta_compilada_si_se_pide', () => {
    expect(resolveFrontendDir({}, carpeta)).toBeNull();
    expect(resolveFrontendDir({ SERVE_FRONTEND: 'true' }, carpeta)).toBe(carpeta);
  });

  it('test_se_detiene_si_falta_la_compilacion', () => {
    expect(() => resolveFrontendDir({ SERVE_FRONTEND: 'true' }, path.join(carpeta, 'no-existe')))
      .toThrow('npm run build');
  });
});

const PRODUCCION = {
  DB_HOST: 'gateway.ejemplo.tidbcloud.com',
  DB_PORT: '4000',
  DB_USER: 'usuario',
  DB_PASSWORD: 'clave-de-ejemplo',
  DB_NAME: 'gym_db',
  DB_SSL: 'true',
  ADMIN_EMAIL: 'admin@ejemplo.mx',
  ADMIN_PASSWORD: 'ClaveSegura2026',
};

describe('Guardia de la base de producción', () => {
  it('test_acepta_una_configuracion_completa_y_remota', () => {
    expect(validateEnvironment(PRODUCCION)).toEqual([]);
  });

  it.each(['127.0.0.1', 'localhost', '::1', '0.0.0.0', '192.168.1.20', '10.0.0.5', '172.20.0.2'])(
    'test_rechaza_el_servidor_local_o_privado_%s',
    (host) => {
      expect(validateEnvironment({ ...PRODUCCION, DB_HOST: host }).join()).toContain('local');
    }
  );

  it.each([
    'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_SSL', 'ADMIN_EMAIL', 'ADMIN_PASSWORD',
  ])('test_exige_la_variable_%s', (variable) => {
    expect(validateEnvironment({ ...PRODUCCION, [variable]: '' }).length).toBeGreaterThan(0);
  });

  it.each([
    ['otra_base', { DB_NAME: 'otra' }],
    ['sin_tls', { DB_SSL: 'false' }],
    ['correo_invalido', { ADMIN_EMAIL: 'admin' }],
    ['contrasena_corta', { ADMIN_PASSWORD: 'Ab1' }],
    ['contrasena_sin_mayuscula', { ADMIN_PASSWORD: 'clavesegura2026' }],
    ['contrasena_publicada', { ADMIN_PASSWORD: 'GymAdmin2026' }],
    ['contrasena_de_pruebas', { ADMIN_PASSWORD: 'Prueba1234' }],
  ])('test_rechaza_%s', (_caso, cambio) => {
    expect(validateEnvironment({ ...PRODUCCION, ...cambio }).length).toBeGreaterThan(0);
  });
});

/** Conexión simulada que anota las sentencias recibidas. */
function conexionSimulada({ aplicadas = [], administradores = [] } = {}) {
  const sentencias = [];
  return {
    sentencias,
    async query(sql, parametros = []) {
      sentencias.push({ sql, parametros });
      if (/SELECT nombre FROM migraciones/.test(sql)) return [aplicadas.map((nombre) => ({ nombre }))];
      if (/SELECT id_usuario FROM usuarios/.test(sql)) return [administradores];
      return [[]];
    },
  };
}

const registradas = (conexion) =>
  conexion.sentencias.filter((s) => /INSERT INTO migraciones/.test(s.sql)).map((s) => s.parametros[0]);
const altaDeUsuario = (conexion) =>
  conexion.sentencias.find((s) => /INSERT INTO usuarios/.test(s.sql));

describe('Inicialización de la base de producción', () => {
  it('test_aplica_las_migraciones_en_orden_y_registra_las_semillas_sin_ejecutarlas', async () => {
    const conexion = conexionSimulada();

    await runSetup(conexion, PRODUCCION);

    const nombres = registradas(conexion);
    expect(nombres.slice(0, 7).map((n) => n.slice(0, 3))).toEqual(['001', '002', '003', '004', '005', '006', '007']);
    expect(nombres).toContain('001_usuario_admin.sql');
    expect(nombres).toContain('002_tipos_membresia_ejemplo.sql');
    const todo = conexion.sentencias.map((s) => s.sql).join('\n');
    expect(todo).not.toContain('admin@gimnasio.local');
  });

  it('test_crea_el_administrador_con_la_contrasena_cifrada', async () => {
    const conexion = conexionSimulada();

    await runSetup(conexion, PRODUCCION);

    const { parametros } = altaDeUsuario(conexion);
    expect(parametros[1]).toBe('admin@ejemplo.mx');
    expect(parametros).not.toContain('ClaveSegura2026');
    expect(await bcrypt.compare('ClaveSegura2026', parametros[2])).toBe(true);
  });

  it('test_repetir_no_vuelve_a_aplicar_ni_cambia_el_administrador', async () => {
    const primera = conexionSimulada();
    await runSetup(primera, PRODUCCION);
    const segunda = conexionSimulada({ aplicadas: registradas(primera), administradores: [{ id_usuario: 1 }] });

    const resumen = await runSetup(segunda, PRODUCCION);

    expect(registradas(segunda)).toEqual([]);
    expect(altaDeUsuario(segunda)).toBeUndefined();
    expect(resumen).toEqual({ applied: 0, adminCreated: false });
  });

  it('test_la_contrasena_rechazada_es_la_de_la_semilla_publicada', async () => {
    const semilla = fs.readFileSync(
      new URL('../../../database/seeds/001_usuario_admin.sql', import.meta.url), 'utf8'
    );
    const hash = semilla.match(/\$2[aby]\$\d\d\$[A-Za-z0-9./]{53}/)[0];

    expect(await bcrypt.compare('GymAdmin2026', hash)).toBe(true);
    expect(validateEnvironment({ ...PRODUCCION, ADMIN_PASSWORD: 'GymAdmin2026' }).join())
      .toContain('publicada');
  });

  it('test_no_ejecuta_nada_con_una_configuracion_no_permitida', async () => {
    const conexion = conexionSimulada();

    await expect(runSetup(conexion, { ...PRODUCCION, DB_HOST: '127.0.0.1' })).rejects.toThrow('local');
    expect(conexion.sentencias).toEqual([]);
  });
});
