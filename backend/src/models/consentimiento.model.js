// models/consentimiento.model.js
// Acceso a datos de `consentimientos` (Sprint 5). Las filas no se borran: la
// revocación se anota en ellas. Consultas parametrizadas. ES Modules.

import { consultar, obtenerPool } from '../config/db.js';

export async function insertar(
  { tipo, idCliente = null, idUsuarioTitular = null, version, idUsuarioRegistro },
  conexion = null
) {
  const [resultado] = await (conexion || obtenerPool()).execute(
    `INSERT INTO consentimientos
       (tipo, id_cliente, id_usuario_titular, version_aviso, id_usuario_registro)
     VALUES (?, ?, ?, ?, ?)`,
    [tipo, idCliente, idUsuarioTitular, version, idUsuarioRegistro]
  );
  return resultado.insertId;
}

/** Tipos de consentimiento vigentes de un cliente. */
export async function tiposVigentes(idCliente) {
  const filas = await consultar(
    `SELECT DISTINCT tipo FROM consentimientos
     WHERE id_cliente = ? AND fecha_revocacion IS NULL`,
    [idCliente]
  );
  return filas.map((fila) => fila.tipo);
}

export async function personalAcepto(idUsuario, version) {
  const filas = await consultar(
    `SELECT id_consentimiento FROM consentimientos
     WHERE tipo = 'personal' AND id_usuario_titular = ? AND version_aviso = ?
       AND fecha_revocacion IS NULL`,
    [idUsuario, version]
  );
  return filas.length > 0;
}

export async function listarPorCliente(idCliente) {
  return consultar(
    `SELECT c.id_consentimiento, c.tipo, c.version_aviso, c.fecha_aceptacion,
            c.fecha_revocacion, a.nombre AS registrado_por, b.nombre AS revocado_por
     FROM consentimientos c
     LEFT JOIN usuarios a ON a.id_usuario = c.id_usuario_registro
     LEFT JOIN usuarios b ON b.id_usuario = c.id_usuario_revocacion
     WHERE c.id_cliente = ?
     ORDER BY c.fecha_aceptacion DESC, c.id_consentimiento DESC`,
    [idCliente]
  );
}

/** Bloquea el consentimiento biométrico vigente hasta cerrar la transacción;
 *  devuelve false si no lo hay. Una revocación simultánea espera o se adelanta. */
export async function bloquearBiometrico(idCliente, conexion) {
  const [filas] = await conexion.query(
    `SELECT id_consentimiento FROM consentimientos
     WHERE id_cliente = ? AND tipo = 'biometrico' AND fecha_revocacion IS NULL
     FOR UPDATE`,
    [idCliente]
  );
  return filas.length > 0;
}

/** Marca como revocados los biométricos vigentes; devuelve cuántos eran. */
export async function revocarBiometricos(idCliente, idUsuario, conexion) {
  const [resultado] = await conexion.execute(
    `UPDATE consentimientos
     SET fecha_revocacion = CURRENT_TIMESTAMP, id_usuario_revocacion = ?
     WHERE id_cliente = ? AND tipo = 'biometrico' AND fecha_revocacion IS NULL`,
    [idUsuario, idCliente]
  );
  return resultado.affectedRows;
}
