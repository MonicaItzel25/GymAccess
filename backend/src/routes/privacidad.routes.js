// routes/privacidad.routes.js
// Aviso público, aceptación del personal y consentimientos de clientes
// (Sprint 5, matriz de permisos de la especificación). ES Modules.

import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { autorizar } from '../middlewares/authorize.js';
import { validar } from '../validators/validar.js';
import {
  reglasIdCliente,
  reglasVersion,
  reglasRegistrarConsentimiento,
} from '../validators/privacidad.validators.js';
import {
  aviso, miAceptacion, aceptar, estado, registrar, historial, revocar,
} from '../controllers/privacidad.controller.js';

export const privacidadRoutes = Router();
privacidadRoutes.get('/aviso', aviso);
privacidadRoutes.get('/mi-aceptacion', autenticar, miAceptacion);
privacidadRoutes.post(
  '/mi-aceptacion',
  autenticar,
  autorizar('administrador', 'recepcionista', 'entrenador'),
  reglasVersion,
  validar,
  aceptar
);

/** Se monta bajo `/api/clientes`. */
export const consentimientoRoutes = Router();
const personal = [autenticar, autorizar('administrador', 'recepcionista')];
const soloAdmin = [autenticar, autorizar('administrador')];
consentimientoRoutes.get('/:id/consentimientos/estado', personal, reglasIdCliente, validar, estado);
consentimientoRoutes.post('/:id/consentimientos', personal, reglasRegistrarConsentimiento, validar, registrar);
consentimientoRoutes.get('/:id/consentimientos', soloAdmin, reglasIdCliente, validar, historial);
consentimientoRoutes.post(
  '/:id/consentimientos/biometrico/revocacion', soloAdmin, reglasIdCliente, validar, revocar
);
