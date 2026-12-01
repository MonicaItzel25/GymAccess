// models/reporte.model.js
// Consultas de solo lectura de los reportes (Sprint 4). Las fechas se devuelven
// como texto; los rangos incluyen ambos días completos en la zona de la sesión
// de la base de datos. ES Modules.

import { consultar } from '../config/db.js';

/** Une las condiciones con valor presente. */
function where(conditions) {
  const used = conditions.filter(([, value]) => value !== null && value !== undefined && value !== '');
  return {
    sql: used.length > 0 ? `WHERE ${used.map(([sql]) => sql).join(' AND ')}` : '',
    values: used.flatMap(([, value]) => value),
  };
}

/** Rango inclusivo sobre una columna DATETIME. */
const fromDay = (column, value) => [`${column} >= ?`, value];
const toDay = (column, value) => [`${column} < DATE_ADD(?, INTERVAL 1 DAY)`, value];

const FULL_NAME = "CONCAT(c.nombre, ' ', c.apellido)";

export async function pagos(f) {
  const filter = where([
    fromDay('p.fecha_pago', f.desde),
    toDay('p.fecha_pago', f.hasta),
    ['p.id_cliente = ?', f.cliente],
    ['p.id_membresia = ?', f.membresia],
    ['p.metodo_pago = ?', f.metodo_pago],
    ['p.estado = ?', f.estado],
  ]);
  return consultar(
    `SELECT p.id_pago, DATE_FORMAT(p.fecha_pago, '%Y-%m-%d %H:%i') AS fecha_pago,
            ${FULL_NAME} AS cliente, p.id_membresia, p.monto, p.metodo_pago, p.estado
     FROM pagos p JOIN clientes c ON c.id_cliente = p.id_cliente
     ${filter.sql} ORDER BY p.fecha_pago, p.id_pago`,
    filter.values
  );
}

/** Saldo actual: precio acordado menos pagos `pagado`; solo con adeudo. */
export async function adeudos() {
  return consultar(
    `SELECT m.id_membresia, ${FULL_NAME} AS cliente, t.nombre AS tipo, m.estado,
            DATE_FORMAT(m.fecha_fin, '%Y-%m-%d') AS fecha_fin,
            m.precio_acordado, COALESCE(p.total, 0) AS total_pagado,
            m.precio_acordado - COALESCE(p.total, 0) AS adeudo
     FROM membresias m
     JOIN clientes c ON c.id_cliente = m.id_cliente
     JOIN tipos_membresia t ON t.id_tipo_membresia = m.id_tipo_membresia
     LEFT JOIN (
       SELECT id_membresia, SUM(monto) AS total FROM pagos
       WHERE estado = 'pagado' GROUP BY id_membresia
     ) p ON p.id_membresia = m.id_membresia
     WHERE m.precio_acordado > COALESCE(p.total, 0)
     ORDER BY c.apellido, c.nombre, m.id_membresia`
  );
}

export async function clientes(f) {
  const pattern = f.buscar ? `%${f.buscar}%` : null;
  const filter = where([
    fromDay('c.fecha_registro', f.desde),
    toDay('c.fecha_registro', f.hasta),
    [`(c.nombre LIKE ? OR c.apellido LIKE ?)`, pattern && [pattern, pattern]],
    ['c.estado = ?', f.estado],
  ]);
  return consultar(
    `SELECT c.id_cliente, ${FULL_NAME} AS cliente,
            DATE_FORMAT(c.fecha_registro, '%Y-%m-%d') AS fecha_registro, c.estado
     FROM clientes c ${filter.sql} ORDER BY c.apellido, c.nombre, c.id_cliente`,
    filter.values
  );
}

export async function membresias(f) {
  const filter = where([
    ['m.fecha_inicio >= ?', f.desde],
    ['m.fecha_inicio <= ?', f.hasta],
    ['m.id_tipo_membresia = ?', f.tipo],
    ['m.estado = ?', f.estado],
  ]);
  return consultar(
    `SELECT m.id_membresia, ${FULL_NAME} AS cliente, t.nombre AS tipo,
            DATE_FORMAT(m.fecha_inicio, '%Y-%m-%d') AS fecha_inicio,
            DATE_FORMAT(m.fecha_fin, '%Y-%m-%d') AS fecha_fin, m.estado
     FROM membresias m
     JOIN clientes c ON c.id_cliente = m.id_cliente
     JOIN tipos_membresia t ON t.id_tipo_membresia = m.id_tipo_membresia
     ${filter.sql} ORDER BY m.fecha_inicio, m.id_membresia`,
    filter.values
  );
}

export async function accesos(f) {
  const filter = where([
    ['a.fecha >= ?', f.desde],
    ['a.fecha <= ?', f.hasta],
    ['a.id_cliente = ?', f.cliente],
    ['a.resultado = ?', f.resultado],
  ]);
  return consultar(
    `SELECT a.id_acceso, DATE_FORMAT(a.fecha, '%Y-%m-%d') AS fecha, a.hora,
            ${FULL_NAME} AS cliente, a.resultado, a.motivo_rechazo, a.origen
     FROM accesos a LEFT JOIN clientes c ON c.id_cliente = a.id_cliente
     ${filter.sql} ORDER BY a.fecha, a.hora, a.id_acceso`,
    filter.values
  );
}
