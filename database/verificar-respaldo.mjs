// database/verificar-respaldo.mjs
// Restaura un respaldo en una base local nueva (gym_db_restauracion), compara
// cada tabla y la elimina. Solo admite un servidor local.
//
// Uso (desde backend/): npm run respaldo:verificar -- <archivo>

import fs from 'node:fs';
import mysql from '../backend/node_modules/mysql2/promise.js';
import { verifyRestore } from './respaldo.lib.mjs';

const env = process.env;

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error('Indica el archivo de respaldo.');
  if (!['127.0.0.1', 'localhost'].includes(env.DB_HOST)) {
    throw new Error('La restauración de prueba solo se hace en un servidor local.');
  }
  const dump = JSON.parse(fs.readFileSync(file, 'utf8'));
  const connection = await mysql.createConnection({
    host: env.DB_HOST,
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    dateStrings: true,
    charset: 'utf8mb4',
  });
  try {
    const report = await verifyRestore(connection, dump);
    console.table(report);
    const correct = report.every((t) => t.iguales && t.esperadas === t.restauradas);
    console.log(correct ? 'Restauración verificada.' : 'La restauración NO coincide.');
    if (!correct) process.exitCode = 1;
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error(`No se pudo verificar el respaldo: ${error.message}`);
  process.exitCode = 1;
});
