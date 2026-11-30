// config/runtime.js
// Ajustes que dependen del entorno de ejecución (Sprint 6, despliegue). En
// local, sin estas variables, todo se comporta como antes. ES Modules.

import fs from 'node:fs';
import path from 'node:path';

/** TLS para bases en la nube (`DB_SSL=true`); en local no se usa. */
export function buildSslOptions(env) {
  return env.DB_SSL === 'true'
    ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    : undefined;
}

/** Zona de las sesiones de la base como desfase (`-06:00`), o null. */
export function resolveTimeZone(env) {
  const value = env.DB_TIME_ZONE;
  if (!value) return null;
  if (!/^[+-]\d{2}:\d{2}$/.test(value)) {
    throw new Error('DB_TIME_ZONE debe tener el formato +HH:MM o -HH:MM');
  }
  return value;
}

/** El proveedor de alojamiento asigna `PORT`; en local se usa `PUERTO`. */
export function resolvePort(env) {
  return Number(env.PORT || env.PUERTO || 3001);
}

/** Carpeta del frontend compilado cuando `SERVE_FRONTEND=true`, o null. */
export function resolveFrontendDir(env, distDir) {
  if (env.SERVE_FRONTEND !== 'true') return null;
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    throw new Error('Falta el frontend compilado: ejecuta «npm run build» en frontend/');
  }
  return distDir;
}
