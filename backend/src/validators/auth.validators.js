// validators/auth.validators.js
// Reglas de validación del inicio de sesión (FR-001, spec Sprint 1). ES Modules.

import { body } from 'express-validator';

export const reglasLogin = [
  body('correo')
    .trim()
    .notEmpty()
    .withMessage('El correo es obligatorio')
    .isEmail()
    .withMessage('El correo no tiene un formato válido'),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria'),
];

// Misma política que al crear usuarios; bcrypt ignora lo que pase de 72 bytes.
export const passwordChangeRules = [
  body('current_password')
    .isString()
    .withMessage('La contraseña actual es obligatoria')
    .bail()
    .notEmpty()
    .withMessage('La contraseña actual es obligatoria'),
  body('new_password')
    .isString()
    .withMessage('La contraseña nueva es obligatoria')
    .bail()
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(/[A-Z]/)
    .withMessage('La contraseña debe incluir al menos una letra mayúscula')
    .matches(/\d/)
    .withMessage('La contraseña debe incluir al menos un número')
    .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
    .withMessage('La contraseña es demasiado larga (máximo 72 caracteres)'),
];
