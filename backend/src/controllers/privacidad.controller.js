// controllers/privacidad.controller.js
// Endpoints de privacidad (Sprint 5). ES Modules.

import * as servicio from '../services/privacidad.service.js';
import { getNotice } from '../services/aviso.service.js';
import { enviarOk, envolverControlador } from '../utils/response.js';

export const aviso = envolverControlador(async (req, res) => enviarOk(res, getNotice()));

export const miAceptacion = envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.miAceptacion(req.usuario)));

export const aceptar = envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.aceptarComoPersonal(req.usuario, req.body.version), 201));

export const estado = envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.estadoCliente(Number(req.params.id))));

export const registrar = envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.registrarDeCliente(
    Number(req.params.id), req.body, req.usuario.id_usuario
  ), 201));

export const historial = envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.historial(Number(req.params.id))));

export const revocar = envolverControlador(async (req, res) =>
  enviarOk(res, await servicio.revocarBiometrico(Number(req.params.id), req.usuario.id_usuario)));
