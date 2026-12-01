// app.js
// Factoría de la aplicación Express. Aquí se montan las rutas de cada
// historia de usuario en su fase correspondiente.
// ES Modules.

import path from 'node:path';
import express from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import usuarioRoutes from './routes/usuario.routes.js';
import clienteRoutes from './routes/cliente.routes.js';
import membresiaRoutes from './routes/membresia.routes.js';
import rostroRoutes from './routes/rostro.routes.js';
import accesoRoutes from './routes/acceso.routes.js';
import accesoConsultaRoutes from './routes/accesoConsulta.routes.js';
import auditoriaRoutes from './routes/auditoria.routes.js';
import tipoMembresiaRoutes from './routes/tipoMembresia.routes.js';
import pagoRoutes from './routes/pago.routes.js';
import adeudoRoutes from './routes/adeudo.routes.js';
import entrenadorRoutes from './routes/entrenador.routes.js';
import asignacionRoutes from './routes/asignacion.routes.js';
import ejercicioRoutes from './routes/ejercicio.routes.js';
import rutinaRoutes from './routes/rutina.routes.js';
import objetivoRoutes from './routes/objetivo.routes.js';
import progresoRoutes from './routes/progreso.routes.js';
import miEntrenamientoRoutes from './routes/miEntrenamiento.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import notificacionRoutes from './routes/notificacion.routes.js';
import reporteRoutes from './routes/reporte.routes.js';
import { privacidadRoutes, consentimientoRoutes } from './routes/privacidad.routes.js';
import { requirePrivacyNotice } from './middlewares/privacyNotice.js';
import { securityHeaders, rateLimit } from './middlewares/security.js';

/**
 * @param {{ frontendDir?: string | null }} [opciones] Carpeta del frontend
 *   compilado; solo en producción el backend entrega también la aplicación.
 */
export function crearApp({ frontendDir = null, production = false, now = Date.now } = {}) {
  const app = express();

  // Protecciones web (Sprint 6).
  app.disable('x-powered-by');
  app.use(securityHeaders({ production }));
  if (production) {
    // Operaciones sensibles que no exigen sesión.
    app.post('/api/auth/login', rateLimit({ max: 20, now }));
    app.post('/api/acceso/intento', rateLimit({ max: 60, now }));
  }

  app.use(express.json());

  // Estado del servicio para el proveedor de alojamiento: sin sesión ni base.
  app.get('/api/health', (req, res) => {
    res.json({ ok: true, data: { status: 'up' } });
  });

  // Privacidad (Sprint 5): el personal acepta el aviso antes de continuar.
  app.use('/api', requirePrivacyNotice);
  app.use('/api/privacidad', privacidadRoutes);
  app.use('/api/clientes', consentimientoRoutes);

  // Rutas montadas por fase:
  //   Fase 3 (US1): /api/auth        → auth.routes.js
  //   Fase 4 (US2): /api/usuarios    → usuario.routes.js
  //   Fase 6 (US4): /api/clientes    → cliente.routes.js
  //   Sprint 2 US-S2-02: /api/membresias → membresia.routes.js
  app.use('/api/auth', authRoutes);
  app.use('/api/usuarios', usuarioRoutes);
  app.use('/api/clientes', clienteRoutes);
  // Rutas faciales bajo /api/clientes/:id/rostro (Sprint 2, US-S2-06).
  app.use('/api/clientes', rostroRoutes);
  app.use('/api/membresias', membresiaRoutes);
  // Tipos de membresía (Sprint 2, US-S2-01).
  app.use('/api/tipos-membresia', tipoMembresiaRoutes);
  // Pagos (Sprint 2, US-S2-04).
  app.use('/api/pagos', pagoRoutes);
  // Adeudos (Sprint 2, US-S2-05).
  app.use('/api/adeudos', adeudoRoutes);
  // Control de acceso (Sprint 2, US-S2-08). El POST /intento es el kiosco sin token.
  app.use('/api/acceso', accesoRoutes);
  // Consulta de registros de acceso (Sprint 2, US-S2-09).
  app.use('/api/accesos', accesoConsultaRoutes);
  // Auditoría (Sprint 2, FR-038): solo administrador.
  app.use('/api/auditoria', auditoriaRoutes);
  // Perfiles de entrenador (Sprint 3, US-S3-01).
  app.use('/api/entrenadores', entrenadorRoutes);
  // Asignaciones entrenador–cliente (Sprint 3, US-S3-02).
  app.use('/api/asignaciones', asignacionRoutes);
  // Catálogo de ejercicios (Sprint 3, US-S3-08).
  app.use('/api/ejercicios', ejercicioRoutes);
  // Rutinas de entrenamiento (Sprint 3, US-S3-03).
  app.use('/api/rutinas', rutinaRoutes);
  // Objetivos de entrenamiento (Sprint 3, US-S3-04).
  app.use('/api/objetivos', objetivoRoutes);
  // Progreso de los clientes (Sprint 3, US-S3-04).
  app.use('/api/progresos', progresoRoutes);
  // Rutina y progreso propios del cliente (Sprint 3, US-S3-05).
  app.use('/api/mi-entrenamiento', miEntrenamientoRoutes);
  // Notificaciones internas (Sprint 4, US-S4-01 a US-S4-04).
  app.use('/api/notificaciones', notificacionRoutes);
  // Reportes y exportación a Word (Sprint 4, US-S4-05 a US-S4-07).
  app.use('/api/reportes', reporteRoutes);
  // Dashboard administrativo (Sprint 3, US-S3-06).
  app.use('/api/dashboard', dashboardRoutes);

  if (frontendDir) {
    app.use(express.static(frontendDir));
    // Las rutas de la aplicación (sin extensión y fuera de /api) las resuelve
    // el enrutador del navegador a partir de index.html.
    app.get('*', (req, res, next) => {
      const esApi = req.path === '/api' || req.path.startsWith('/api/');
      if (esApi || path.extname(req.path) || !req.accepts('html')) return next();
      return res.sendFile(path.join(frontendDir, 'index.html'));
    });
  }

  // Respuesta para rutas desconocidas (antes del manejador de errores).
  app.use((req, res) => {
    res.status(404).json({ ok: false, message: 'Recurso no encontrado' });
  });

  // Manejo de errores centralizado: siempre al final de la cadena.
  app.use(errorHandler);

  return app;
}
