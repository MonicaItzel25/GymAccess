// database/init-produccion.mjs
// Prepara la base de datos de producción en la nube: aplica las migraciones y
// crea el primer administrador con una contraseña propia.
//
// Solo admite un servidor remoto con TLS; nunca la base local. Las semillas del
// repositorio (con credenciales públicas y datos de ejemplo) se registran como
// aplicadas SIN ejecutarse.
//
// Uso (desde backend/), con las variables en backend/.env.production:
//   npm run init:produccion

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mysql from '../backend/node_modules/mysql2/promise.js';
import bcrypt from '../backend/node_modules/bcrypt/bcrypt.js';
import { buildSslOptions } from '../backend/src/config/runtime.js';

const databaseDir = fileURLToPath(new URL('./', import.meta.url));
// Las migraciones contienen `USE gym_db;`: la base remota debe llamarse así.
const DATABASE_NAME = 'gym_db';
const REQUIRED = [
  'DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_SSL',
  'ADMIN_EMAIL', 'ADMIN_PASSWORD',
];
const LOCAL_HOST = /^(localhost|127\.|0\.0\.0\.0|::1$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i;
// Contraseñas que aparecen en el repositorio público.
const PUBLISHED_PASSWORDS = ['GymAdmin2026', 'Prueba1234'];

/** Lista de problemas de la configuración; vacía si se puede continuar. */
export function validateEnvironment(env) {
  const problems = REQUIRED.filter((name) => !env[name]).map((name) => `Falta la variable ${name}.`);
  if (env.DB_HOST && LOCAL_HOST.test(env.DB_HOST)) {
    problems.push('DB_HOST apunta a un servidor local o privado; usa la base en la nube.');
  }
  if (env.DB_NAME && env.DB_NAME !== DATABASE_NAME) {
    problems.push(`DB_NAME debe ser ${DATABASE_NAME}.`);
  }
  if (env.DB_SSL && env.DB_SSL !== 'true') {
    problems.push('DB_SSL debe ser true.');
  }
  if (env.ADMIN_EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.ADMIN_EMAIL)) {
    problems.push('ADMIN_EMAIL no es un correo válido.');
  }
  const password = env.ADMIN_PASSWORD;
  if (password) {
    const strong = password.length >= 10 && /[a-z]/.test(password)
      && /[A-Z]/.test(password) && /\d/.test(password);
    if (!strong) {
      problems.push('ADMIN_PASSWORD necesita al menos 10 caracteres, con mayúscula, minúscula y número.');
    }
    if (PUBLISHED_PASSWORDS.includes(password)) {
      problems.push('ADMIN_PASSWORD está publicada en el repositorio; elige otra.');
    }
  }
  return problems;
}

function listScripts(folder) {
  const dir = path.join(databaseDir, folder);
  return fs
    .readdirSync(dir)
    .filter((file) => file.toLowerCase().endsWith('.sql'))
    .sort()
    .map((file) => path.join(dir, file));
}

/** Aplica lo pendiente sobre una conexión con `multipleStatements`. */
export async function runSetup(connection, env, log = () => {}) {
  const problems = validateEnvironment(env);
  if (problems.length > 0) throw new Error(problems.join('\n'));

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS ${DATABASE_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await connection.query(`USE ${DATABASE_NAME}`);
  await connection.query(`
    CREATE TABLE IF NOT EXISTS migraciones (
      id_migracion    INT AUTO_INCREMENT PRIMARY KEY,
      nombre          VARCHAR(255) NOT NULL,
      fecha_ejecucion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_migraciones_nombre (nombre)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  const [rows] = await connection.query('SELECT nombre FROM migraciones');
  const done = new Set(rows.map((row) => row.nombre));
  const register = (name) => connection.query('INSERT INTO migraciones (nombre) VALUES (?)', [name]);

  let applied = 0;
  for (const file of listScripts('migrations')) {
    const name = path.basename(file);
    if (done.has(name)) {
      log(`= Omitida (ya aplicada): ${name}`);
      continue;
    }
    try {
      await connection.query(fs.readFileSync(file, 'utf8'));
    } catch (error) {
      throw new Error(`Falló la migración ${name}: ${error.message}`);
    }
    await register(name);
    log(`+ Aplicada: ${name}`);
    applied += 1;
  }

  for (const file of listScripts('seeds')) {
    const name = path.basename(file);
    if (!done.has(name)) await register(name);
  }

  const [admins] = await connection.query(
    "SELECT id_usuario FROM usuarios WHERE rol = 'administrador' LIMIT 1"
  );
  if (admins.length > 0) {
    log('= Ya existe un administrador; no se modificó.');
    return { applied, adminCreated: false };
  }
  const hash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
  await connection.query(
    "INSERT INTO usuarios (nombre, correo, password, rol, estado) VALUES (?, ?, ?, 'administrador', 'activo')",
    ['Administrador', env.ADMIN_EMAIL.trim().toLowerCase(), hash]
  );
  log('+ Administrador creado.');
  return { applied, adminCreated: true };
}

async function main() {
  const problems = validateEnvironment(process.env);
  if (problems.length > 0) throw new Error(problems.join('\n'));

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: buildSslOptions(process.env),
    multipleStatements: true,
    charset: 'utf8mb4',
  });
  console.log('Conectado a la base de datos en la nube con TLS.');
  try {
    const { applied } = await runSetup(connection, process.env, (line) => console.log(line));
    console.log(`Listo. Migraciones aplicadas en esta ejecución: ${applied}.`);
  } finally {
    await connection.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error('No se pudo preparar la base de producción:');
    console.error(error.message);
    process.exitCode = 1;
  });
}
