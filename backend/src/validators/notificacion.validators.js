// validators/notificacion.validators.js
// Filtros y parámetros de notificaciones (Sprint 4). ES Modules.

import { param, query } from 'express-validator';

export const reglasListarNotificaciones = [
  query('tipo')
    .optional({ values: 'falsy' })
    .isIn(['membresia_por_vencer', 'membresia_vencida', 'acceso_rechazado'])
    .withMessage('El tipo de notificación no es válido'),
  query('estado')
    .optional({ values: 'falsy' })
    .isIn(['pendiente', 'atendida', 'no_aplicable'])
    .withMessage('El estado de la notificación no es válido'),
];

export const reglasIdNotificacion = [
  param('id')
    .isInt({ gt: 0 })
    .withMessage('El identificador de la notificación debe ser un número entero positivo'),
];
