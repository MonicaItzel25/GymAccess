// database/crear-usuario-app.mjs
// Crea en la base de producción el usuario de la aplicación con permisos mínimos
// (Sprint 6, FR-009) y comprueba que no pueda cambiar la estructura.
// MODIFICA PRODUCCIÓN: ejecutar solo con autorización y respaldo previo.
//
// Uso (desde backend/): añade APP_DB_PASSWORD a .env.production y ejecuta
// npm run usuario:app

import { pathToFileURL } from 'node:url';
import mysql from '../backend/node_modules/mysql2/promise.js';
import { buildSslOptions } from '../backend/src/config/runtime.js';

/** En TiDB Cloud el usuario lleva el mismo prefijo que el administrador. */
export function appUserName(adminUser) {
  const dot = String(adminUser).indexOf('.');
  return dot > 0 ? `${String(adminUser).slice(0, dot)}.gym_app` : 'gym_app';
}

async function main(env) {
  const password = env.APP_DB_PASSWORD || '';
  if (env.DB_SSL !== 'true') throw new Error('Revisa backend/.env.production (DB_SSL=true).');
  if (password.length < 16 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)
    || !/\d/.test(password)) {
    throw new Error('APP_DB_PASSWORD necesita 16 caracteres o más, con mayúscula, minúscula y número.');
  }
  const user = appUserName(env.DB_USER);
  const base = { host: env.DB_HOST, port: Number(env.DB_PORT), ssl: buildSslOptions(env) };
  const database = env.DB_NAME.replaceAll('`', '');

  const admin = await mysql.createConnection({ ...base, user: env.DB_USER, password: env.DB_PASSWORD });
  try {
    await admin.query("CREATE USER IF NOT EXISTS ?@'%' IDENTIFIED BY ?", [user, password]);
    await admin.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE ON \`${database}\`.* TO ?@'%'`, [user]
    );
  } finally {
    await admin.end();
  }

  const app = await mysql.createConnection({ ...base, user, password, database });
  try {
    await app.query('SELECT 1 FROM usuarios LIMIT 1');
    let blocked = false;
    try {
      await app.query('CREATE TABLE comprobacion_permisos (id INT)');
    } catch (error) {
      blocked = /denied/i.test(error.message);
    }
    if (!blocked) throw new Error('El usuario puede cambiar la estructura: revisa sus permisos.');
    console.log(`Usuario listo: ${user}. Lee y escribe datos; no puede cambiar la estructura.`);
  } finally {
    await app.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.env).catch((error) => {
    console.error(`No se pudo crear el usuario: ${error.message}`);
    process.exitCode = 1;
  });
}
