// validators/reporte.validators.js
// Filtros de reportes (Sprint 4): periodo obligatorio e inclusivo y valores de
// los catálogos existentes. Los filtros vacíos se omiten. ES Modules.

import { query } from 'express-validator';
import { METODOS_PAGO } from '../utils/catalogos.js';

const date = (name) =>
  query(name)
    .notEmpty()
    .withMessage('Las fechas inicial y final son obligatorias')
    .bail()
    .isString()
    .bail()
    .matches(/^[1-9]\d{3}-\d{2}-\d{2}$/)
    .withMessage('El periodo de fechas es inválido')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('El periodo de fechas es inválido');

const period = [
  date('desde'),
  date('hasta'),
  query('hasta')
    .custom((hasta, { req }) => String(req.query.desde) <= String(hasta))
    .withMessage('La fecha inicial no puede ser posterior a la final'),
];

const id = (name) =>
  query(name)
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage(`El filtro ${name} debe ser un número entero positivo`);

const oneOf = (name, values) =>
  query(name)
    .optional({ values: 'falsy' })
    .isString()
    .bail()
    .isIn(values)
    .withMessage(`El filtro ${name} debe ser uno de: ${values.join(', ')}`);

export const RULES = {
  pagos: [
    ...period, id('cliente'), id('membresia'), oneOf('metodo_pago', METODOS_PAGO),
    oneOf('estado', ['pagado', 'pendiente', 'cancelado']),
  ],
  adeudos: [
    query(['desde', 'hasta'])
      .not()
      .exists()
      .withMessage('El reporte de adeudos muestra el saldo actual y no admite periodo'),
  ],
  clientes: [
    ...period,
    query('buscar')
      .optional({ values: 'falsy' })
      .isString()
      .bail()
      .isLength({ max: 100 })
      .withMessage('La búsqueda admite hasta 100 caracteres'),
    oneOf('estado', ['activo', 'inactivo']),
  ],
  membresias: [
    ...period, id('tipo'), oneOf('estado', ['activa', 'vencida', 'suspendida', 'cancelada']),
  ],
  accesos: [...period, id('cliente'), oneOf('resultado', ['autorizado', 'rechazado'])],
};
