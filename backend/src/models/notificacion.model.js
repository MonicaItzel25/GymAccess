// models/notificacion.model.js
// Acceso a datos de `notificaciones` (Sprint 4). No se borran: cambian de
// estado. Las claves únicas hacen idempotente la generación. ES Modules.

import { consultar, ejecutar } from '../config/db.js';

// Un periodo está sustituido si el cliente tiene otro posterior no cancelado.
const SUPERSEDED = `EXISTS (
  SELECT 1 FROM membresias n
  WHERE n.id_cliente = m.id_cliente AND n.id_membresia > m.id_membresia
    AND n.estado <> 'cancelada'
)`;

const ELIGIBLE = {
  membresia_por_vencer: `m.estado = 'activa' AND m.fecha_fin BETWEEN ? AND ?`,
  membresia_vencida: `m.estado IN ('activa','vencida') AND m.fecha_fin < ?`,
};

/** Membresías elegibles que aún no tienen ese aviso. */
export async function candidatas(tipo, fechas) {
  return consultar(
    `SELECT m.id_membresia FROM membresias m
     WHERE ${ELIGIBLE[tipo]} AND NOT ${SUPERSEDED}
       AND NOT EXISTS (
         SELECT 1 FROM notificaciones x
         WHERE x.tipo = ? AND x.id_membresia = m.id_membresia
           AND x.fecha_vencimiento = m.fecha_fin
       )
     ORDER BY m.id_membresia`,
    [...fechas, tipo]
  );
}

/** Bloquea la membresía y, si sigue siendo elegible, devuelve sus datos. */
export async function bloquearElegible(tipo, idMembresia, fechas, conexion) {
  await conexion.query(
    'SELECT id_membresia FROM membresias WHERE id_membresia = ? FOR UPDATE', [idMembresia]
  );
  const [filas] = await conexion.query(
    `SELECT m.id_membresia, DATE_FORMAT(m.fecha_fin, '%Y-%m-%d') AS fecha_fin,
            c.nombre, c.apellido
     FROM membresias m JOIN clientes c ON c.id_cliente = m.id_cliente
     WHERE m.id_membresia = ? AND ${ELIGIBLE[tipo]} AND NOT ${SUPERSEDED}
     FOR UPDATE`,
    [idMembresia, ...fechas]
  );
  return filas[0] || null;
}

export async function insertarDeMembresia({ tipo, descripcion, idMembresia, fechaVencimiento }, conexion) {
  await conexion.execute(
    `INSERT INTO notificaciones (tipo, descripcion, id_membresia, fecha_vencimiento)
     VALUES (?, ?, ?, ?)`,
    [tipo, descripcion, idMembresia, fechaVencimiento]
  );
}

export async function accesosSinAlerta() {
  return consultar(
    `SELECT a.id_acceso, a.motivo_rechazo FROM accesos a
     LEFT JOIN notificaciones x ON x.id_acceso = a.id_acceso
     WHERE a.resultado = 'rechazado' AND x.id_notificacion IS NULL
     ORDER BY a.id_acceso`
  );
}

export async function insertarDeAcceso(idAcceso, descripcion) {
  await ejecutar(
    `INSERT INTO notificaciones (tipo, descripcion, id_acceso)
     VALUES ('acceso_rechazado', ?, ?)`,
    [descripcion, idAcceso]
  );
}

/** Los avisos pendientes de periodos sustituidos dejan de aplicar. */
export async function descartarSustituidos() {
  await ejecutar(
    `UPDATE notificaciones SET estado = 'no_aplicable'
     WHERE estado = 'pendiente' AND id_membresia IN (
       SELECT id_membresia FROM (
         SELECT m.id_membresia FROM membresias m WHERE ${SUPERSEDED}
       ) AS sustituidas
     )`
  );
}

/** Dentro de la transacción de renovación o reasignación. */
export async function descartarDeMembresia(idMembresia, conexion) {
  await conexion.execute(
    `UPDATE notificaciones SET estado = 'no_aplicable'
     WHERE id_membresia = ? AND estado = 'pendiente'`,
    [idMembresia]
  );
}

const PROYECCION = `
  SELECT x.id_notificacion, x.tipo, x.descripcion, x.fecha_generacion, x.estado,
         x.id_membresia, DATE_FORMAT(x.fecha_vencimiento, '%Y-%m-%d') AS fecha_vencimiento,
         x.id_acceso, a.motivo_rechazo,
         DATE_FORMAT(a.fecha, '%Y-%m-%d') AS acceso_fecha, a.hora AS acceso_hora,
         c.nombre AS cliente_nombre, c.apellido AS cliente_apellido,
         x.id_usuario_atencion, u.nombre AS atendida_por, x.fecha_atencion
  FROM notificaciones x
  LEFT JOIN membresias m ON m.id_membresia = x.id_membresia
  LEFT JOIN accesos a ON a.id_acceso = x.id_acceso
  LEFT JOIN clientes c ON c.id_cliente = COALESCE(m.id_cliente, a.id_cliente)
  LEFT JOIN usuarios u ON u.id_usuario = x.id_usuario_atencion`;

export async function listar({ tipos, estado = null }) {
  const parametros = [tipos];
  let filtro = '';
  if (estado) {
    filtro = ' AND x.estado = ?';
    parametros.push(estado);
  }
  return consultar(
    `${PROYECCION} WHERE x.tipo IN (?)${filtro}
     ORDER BY x.fecha_generacion DESC, x.id_notificacion DESC`,
    parametros
  );
}

export async function obtener(id) {
  const filas = await consultar(`${PROYECCION} WHERE x.id_notificacion = ?`, [id]);
  return filas[0] || null;
}

export async function bloquear(id, conexion) {
  const [filas] = await conexion.query(
    'SELECT id_notificacion, tipo, estado FROM notificaciones WHERE id_notificacion = ? FOR UPDATE',
    [id]
  );
  return filas[0] || null;
}

export async function marcarAtendida(id, idUsuario, conexion) {
  const [resultado] = await conexion.execute(
    `UPDATE notificaciones
     SET estado = 'atendida', id_usuario_atencion = ?, fecha_atencion = CURRENT_TIMESTAMP
     WHERE id_notificacion = ? AND estado = 'pendiente'`,
    [idUsuario, id]
  );
  return resultado.affectedRows === 1;
}
