// middlewares/privacyNotice.js
// El personal debe aceptar el aviso vigente antes de usar el sistema (US-S5-04).
// Solo actúa sobre sesiones válidas de personal; sin token o con token no válido
// deja que cada ruta responda como siempre. ES Modules.

import jwt from 'jsonwebtoken';
import { miAceptacion, PERSONAL } from '../services/privacidad.service.js';

/** Rutas que se usan antes de aceptar. */
const FREE = /^\/(auth|privacidad|health)(\/|$)/;

export async function requirePrivacyNotice(req, res, next) {
  if (FREE.test(req.path)) return next();
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next();
  let user;
  try {
    user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next();
  }
  if (!PERSONAL.includes(user.rol)) return next();
  try {
    const { requerida } = await miAceptacion(user);
    if (!requerida) return next();
    return res.status(403).json({
      ok: false,
      codigo: 'AVISO_PENDIENTE',
      message: 'Debes aceptar el aviso de privacidad para continuar',
    });
  } catch (error) {
    return next(error);
  }
}
