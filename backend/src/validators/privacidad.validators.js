// validators/privacidad.validators.js
// Reglas de validación de privacidad (Sprint 5). ES Modules.

import { body, param } from 'express-validator';

export const reglasIdCliente = [
  param('id').isInt({ gt: 0 }).withMessage('El identificador del cliente debe ser un número entero positivo'),
];

export const reglasVersion = [
  body('version').isString().notEmpty().withMessage('La versión del aviso es obligatoria'),
];

export const reglasRegistrarConsentimiento = [
  ...reglasIdCliente,
  body('tipo')
    .isIn(['datos_cliente', 'biometrico'])
    .withMessage('El tipo de consentimiento no es válido'),
  ...reglasVersion,
];
