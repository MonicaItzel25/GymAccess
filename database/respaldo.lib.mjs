// database/respaldo.lib.mjs
// Respaldo lógico (estructura y filas) y restauración verificada (Sprint 6,
// FR-007 y FR-008). El archivo contiene datos sensibles.

import fs from 'node:fs';
import path from 'node:path';

export const RESTORE_DATABASE = 'gym_db_restauracion';
export const BACKUP_NAME = /^gymaccess-produccion-(\d{4})(\d{2})(\d{2})-\d{6}\.json$/;
const RETENTION_DAYS = 30;

const quote = (name) => `\`${String(name).replaceAll('`', '``')}\``;
const pad = (n) => String(n).padStart(2, '0');

export function backupFileName(date = new Date()) {
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
  return `gymaccess-produccion-${day}-${time}.json`;
}

/** Lee todas las tablas en una transacción de solo lectura. La conexión debe
 *  usar `dateStrings: true`. */
export async function dumpDatabase(connection, database) {
  await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
  await connection.beginTransaction();
  try {
    const [tables] = await connection.query(
      `SELECT table_name AS name FROM information_schema.tables
       WHERE table_schema = ? AND table_type = 'BASE TABLE' ORDER BY table_name`,
      [database]
    );
    const dump = { fecha: new Date().toISOString(), base: database, tablas: {} };
    for (const { name } of tables) {
      const full = `${quote(database)}.${quote(name)}`;
      const [[create]] = await connection.query(`SHOW CREATE TABLE ${full}`);
      const [rows] = await connection.query(`SELECT * FROM ${full}`);
      dump.tablas[name] = { estructura: create['Create Table'], filas: rows };
    }
    return dump;
  } finally {
    await connection.rollback();
  }
}

/** Borra solo respaldos con el nombre propio y más antiguos que la conservación. */
export function pruneBackups(folder, now = new Date()) {
  const limit = new Date(now.getFullYear(), now.getMonth(), now.getDate() - RETENTION_DAYS);
  const removed = [];
  for (const file of fs.readdirSync(folder)) {
    const match = file.match(BACKUP_NAME);
    if (match && new Date(+match[1], +match[2] - 1, +match[3]) < limit) {
      fs.unlinkSync(path.join(folder, file));
      removed.push(file);
    }
  }
  return removed;
}

const toColumn = (value) => (value !== null && typeof value === 'object' && !Buffer.isBuffer(value)
  ? JSON.stringify(value)
  : value);

/** Texto comparable de las filas, sin depender de su orden. */
function fingerprint(rows, columns) {
  return rows.map((row) => JSON.stringify(columns.map((c) => toColumn(row[c])))).sort().join('\n');
}

/** Restaura en una base nueva, compara cada tabla y la elimina. Nunca usa una
 *  base existente. */
export async function verifyRestore(connection, dump) {
  const [existing] = await connection.query(
    'SELECT schema_name FROM information_schema.schemata WHERE schema_name = ?', [RESTORE_DATABASE]
  );
  if (existing.length > 0) {
    throw new Error(`La base ${RESTORE_DATABASE} ya existe; no se modifica`);
  }
  await connection.query(`CREATE DATABASE ${quote(RESTORE_DATABASE)}`);
  try {
    await connection.query(`USE ${quote(RESTORE_DATABASE)}`);
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    const report = [];
    for (const [name, table] of Object.entries(dump.tablas)) {
      await connection.query(table.estructura);
      // Las columnas generadas las calcula la base.
      const [definition] = await connection.query(
        `SELECT column_name AS name, extra AS extra FROM information_schema.columns
         WHERE table_schema = ? AND table_name = ? ORDER BY ordinal_position`,
        [RESTORE_DATABASE, name]
      );
      const columns = definition
        .filter((c) => !/\b(STORED|VIRTUAL) GENERATED\b/i.test(c.extra))
        .map((c) => c.name);
      if (table.filas.length > 0) {
        await connection.query(
          `INSERT INTO ${quote(name)} (${columns.map(quote).join(', ')}) VALUES ?`,
          [table.filas.map((row) => columns.map((c) => toColumn(row[c])))]
        );
      }
      const [restored] = await connection.query(`SELECT * FROM ${quote(name)}`);
      report.push({
        tabla: name,
        esperadas: table.filas.length,
        restauradas: restored.length,
        iguales: fingerprint(restored, columns) === fingerprint(table.filas, columns),
      });
    }
    return report;
  } finally {
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    await connection.query(`DROP DATABASE ${quote(RESTORE_DATABASE)}`);
  }
}
