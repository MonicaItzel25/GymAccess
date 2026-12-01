// config/environment.js
// Variables críticas comprobadas antes de arrancar (Sprint 6, FR-002).
// Los mensajes nombran la variable, nunca su valor. ES Modules.

const PRODUCTION_REQUIRED = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'];
const MIN_SECRET_LENGTH = 32;
// Valores de los archivos de ejemplo del repositorio.
const EXAMPLE_VALUE = /^(cambia|genera_aqui|tu_)/i;

/** Producción: base con TLS o backend que entrega la aplicación compilada. */
export function isProduction(env) {
  return env.DB_SSL === 'true' || env.SERVE_FRONTEND === 'true';
}

export function checkEnvironment(env) {
  const production = isProduction(env);
  const required = production ? PRODUCTION_REQUIRED : ['JWT_SECRET'];
  const problems = required.filter((name) => !env[name]).map((name) => `Falta la variable ${name}`);
  if (production && env.JWT_SECRET
    && (env.JWT_SECRET.length < MIN_SECRET_LENGTH || EXAMPLE_VALUE.test(env.JWT_SECRET))) {
    problems.push(`JWT_SECRET debe ser un valor propio de al menos ${MIN_SECRET_LENGTH} caracteres`);
  }
  if (problems.length > 0) {
    throw new Error(`Configuración incompleta. ${problems.join('. ')}.`);
  }
}
