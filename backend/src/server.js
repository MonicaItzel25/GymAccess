// server.js
// Punto de entrada del servidor. Carga las variables de entorno y escucha
// en el puerto configurado. ES Modules.

import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { crearApp } from './app.js';
import { resolvePort, resolveFrontendDir } from './config/runtime.js';
import { startScheduler } from './services/notificacion.service.js';
import { checkEnvironment, isProduction } from './config/environment.js';

// Sin las variables críticas no se arranca.
checkEnvironment(process.env);

const distDir = fileURLToPath(new URL('../../frontend/dist', import.meta.url));
const puerto = resolvePort(process.env);
const app = crearApp({
  frontendDir: resolveFrontendDir(process.env, distDir),
  production: isProduction(process.env),
});

app.listen(puerto, () => {
  console.log(`Servidor del gimnasio escuchando en el puerto ${puerto}`);
  // Revisa las notificaciones al arrancar y cada día (D-02, D-11).
  startScheduler();
});
