// Respaldo y restauración (Sprint 6, FR-007 a FR-009), sobre gym_db_pruebas y
// una base local temporal.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import mysql from 'mysql2/promise';
import {
  dumpDatabase, verifyRestore, pruneBackups, backupFileName, RESTORE_DATABASE,
} from '../../../database/respaldo.lib.mjs';
import { appUserName } from '../../../database/crear-usuario-app.mjs';
import { vaciarTablas, insertarUsuario, insertarCliente, cerrarPool } from '../helpers/baseDatos.js';

describe('Respaldos', () => {
  let connection;
  const exists = async (name) => (await connection.query(
    'SELECT schema_name FROM information_schema.schemata WHERE schema_name = ?', [name]
  ))[0].length > 0;

  beforeAll(async () => {
    await vaciarTablas();
    await insertarUsuario({ nombre: 'Respaldo', correo: 'respaldo@prueba.com', rol: 'administrador' });
    await insertarCliente({ nombre: 'Copia', apellido: 'Segura', correo: 'copia@prueba.com' });
    connection = await mysql.createConnection({
      host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER, password: process.env.DB_PASSWORD, dateStrings: true,
    });
  });

  afterAll(async () => {
    await connection.end();
    await cerrarPool();
  });

  it('test_un_respaldo_restaurado_coincide_y_la_base_temporal_se_elimina', async () => {
    const dump = JSON.parse(JSON.stringify(await dumpDatabase(connection, process.env.DB_NAME)));

    const report = await verifyRestore(connection, dump);

    expect(report.length).toBe(Object.keys(dump.tablas).length);
    expect(report.filter((t) => !t.iguales || t.esperadas !== t.restauradas)).toEqual([]);
    expect(report.find((t) => t.tabla === 'clientes').restauradas).toBe(1);
    expect(report.find((t) => t.tabla === 'consentimientos').restauradas).toBeGreaterThan(0);
    expect(await exists(RESTORE_DATABASE)).toBe(false);
  });

  it('test_no_restaura_sobre_una_base_existente', async () => {
    await connection.query(`CREATE DATABASE ${RESTORE_DATABASE}`);
    try {
      await expect(verifyRestore(connection, { tablas: {} })).rejects.toThrow('ya existe');
      expect(await exists(RESTORE_DATABASE)).toBe(true);
    } finally {
      await connection.query(`DROP DATABASE ${RESTORE_DATABASE}`);
    }
  });

  it('test_la_conservacion_borra_solo_respaldos_propios_antiguos', () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'respaldos-'));
    const now = new Date(2026, 11, 31);
    const old = backupFileName(new Date(2026, 10, 1));
    const recent = backupFileName(new Date(2026, 11, 20));
    for (const file of [old, recent, 'otro-archivo.json', 'tidb-produccion-antes-010.json']) {
      fs.writeFileSync(path.join(folder, file), '{}');
    }

    expect(pruneBackups(folder, now)).toEqual([old]);
    expect(fs.readdirSync(folder).sort()).toEqual(
      [recent, 'otro-archivo.json', 'tidb-produccion-antes-010.json'].sort()
    );
    fs.rmSync(folder, { recursive: true, force: true });
  });

  it('test_el_usuario_de_la_aplicacion_conserva_el_prefijo_del_proveedor', () => {
    expect(appUserName('abc123.root')).toBe('abc123.gym_app');
    expect(appUserName('root')).toBe('gym_app');
  });
});
