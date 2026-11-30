// routes/notificacion.routes.js
// Notificaciones (Sprint 4): administrador (todas) y recepción (solo de
// membresías, resuelto en el servicio). ES Modules.

import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { autorizar } from '../middlewares/authorize.js';
import { validar } from '../validators/validar.js';
import {
  reglasListarNotificaciones,
  reglasIdNotificacion,
} from '../validators/notificacion.validators.js';
import * as servicio from '../services/notificacion.service.js';
import { enviarOk, envolverControlador } from '../utils/response.js';

const router = Router();
router.use(autenticar);
router.use(autorizar('administrador', 'recepcionista'));

router.get('/', reglasListarNotificaciones, validar, envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.list(
    { tipo: req.query.tipo || null, estado: req.query.estado || null }, req.usuario
  ))));

router.patch('/:id/atencion', reglasIdNotificacion, validar, envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.attend(Number(req.params.id), req.usuario))));

export default router;
