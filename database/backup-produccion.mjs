// database/backup-produccion.mjs
// Crea un respaldo de la base de producción fuera del repositorio y borra los
// respaldos propios de más de 30 días. Solo lectura sobre la base.
//
// Uso (desde backend/): npm run respaldo
// Carpeta: BACKUP_DIR o <carpeta personal>/gymAccess-respaldos

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from '../backend/node_modules/mysql2/promise.js';
import { buildSslOptions } from '../backend/src/config/runtime.js';
import { backupFileName, dumpDatabase, pruneBackups } from './respaldo.lib.mjs';

const env = process.env;
const repository = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const folder = path.resolve(env.BACKUP_DIR || path.join(os.homedir(), 'gymAccess-respaldos'));

async function main() {
  if (env.DB_SSL !== 'true' || !env.DB_HOST || /^(localhost|127\.)/i.test(env.DB_HOST)) {
    throw new Error('El respaldo es de la base en la nube: revisa backend/.env.production.');
  }
  if (folder === repository || folder.startsWith(repository + path.sep)) {
    throw new Error('La carpeta de respaldos no puede estar dentro del repositorio.');
  }
  const connection = await mysql.createConnection({
    host: env.DB_HOST,
    port: Number(env.DB_PORT),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    ssl: buildSslOptions(env),
    dateStrings: true,
  });
  try {
    const dump = await dumpDatabase(connection, env.DB_NAME);
    fs.mkdirSync(folder, { recursive: true });
    const file = path.join(folder, backupFileName());
    fs.writeFileSync(file, JSON.stringify(dump), { flag: 'wx', mode: 0o600 });
    const rows = Object.values(dump.tablas).reduce((total, t) => total + t.filas.length, 0);
    console.log(`Respaldo creado: ${file}`);
    console.log(`Tablas: ${Object.keys(dump.tablas).length} | filas: ${rows}`);
    console.log(`Respaldos antiguos eliminados: ${pruneBackups(folder).length}`);
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(`No se pudo crear el respaldo: ${error.message}`);
  process.exitCode = 1;
});
