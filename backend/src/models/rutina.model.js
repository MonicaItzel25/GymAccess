// models/rutina.model.js
// Acceso a datos de `rutinas` y sus versiones (Sprint 3, US-S3-03, FR-015). La
// versión actual es la de número mayor; las versiones no se modifican ni se
// borran. `ejercicio_rutina` quedó como copia heredada (migración 008).
// Consultas siempre parametrizadas. La unicidad de la rutina activa por cliente
// la garantiza el índice UNIQUE (id_cliente, esta_activa) de la migración 007
// (research R-03): la activación ocurre en transacción con bloqueo FOR UPDATE
// de la fila activa del cliente. Sin borrados físicos (FR-017). ES Modules.

import { consultar, ejecutar, obtenerPool } from '../config/db.js';

const COLUMNAS_LISTADO = `
  r.id_rutina, r.id_cliente, r.id_entrenador, r.nombre, r.estado,
  r.fecha_creacion, r.fecha_actualizacion, r.fecha_activacion,
  c.nombre AS cliente_nombre, c.apellido AS cliente_apellido
`;

const JOINS = `
  FROM rutinas r
  JOIN clientes c ON c.id_cliente = r.id_cliente
`;

/** Lista las rutinas de los clientes con asignación vigente del entrenador.
 *  Incluye las creadas por otro entrenador (FR-017, Clarification Q1);
 *  `idCliente` filtra dentro de ese conjunto. */
export async function listar({ idEntrenador, idCliente = null }) {
  const parametros = [idEntrenador];
  let filtroCliente = '';
  if (idCliente) {
    filtroCliente = ' AND r.id_cliente = ?';
    parametros.push(idCliente);
  }
  return consultar(
    `SELECT ${COLUMNAS_LISTADO} ${JOINS}
     WHERE r.id_cliente IN (
       SELECT id_cliente FROM asignaciones_entrenador
       WHERE id_entrenador = ? AND estado = 'vigente'
     )${filtroCliente}
     ORDER BY COALESCE(r.fecha_activacion, r.fecha_creacion) DESC, r.id_rutina DESC`,
    parametros
  );
}

/** Composición guardada en una versión, en su orden. Con una conexión de
 *  transacción hace una lectura actual y bloqueante. */
async function listarEjerciciosDeVersion(idRutina, numero, conexion = null) {
  const sql = `SELECT id_version_ejercicio AS id_rutina_ejercicio, id_ejercicio, orden,
            series, repeticiones, peso_recomendado, descanso_segundos, instrucciones,
            nombre_ejercicio AS nombre, descripcion_ejercicio AS descripcion, grupo_muscular
     FROM rutina_version_ejercicios
     WHERE id_rutina = ? AND numero_version = ?
     ORDER BY orden, id_version_ejercicio${conexion ? ' FOR UPDATE' : ''}`;
  if (!conexion) return consultar(sql, [idRutina, numero]);
  const [filas] = await conexion.query(sql, [idRutina, numero]);
  return filas;
}

/** Devuelve la rutina con la composición de su versión actual, o null. */
export async function obtenerPorId(id) {
  const filas = await consultar(
    `SELECT ${COLUMNAS_LISTADO},
            (SELECT MAX(v.numero_version) FROM rutina_versiones v
              WHERE v.id_rutina = r.id_rutina) AS version_actual
     ${JOINS} WHERE r.id_rutina = ?`,
    [id]
  );
  const rutina = filas[0] || null;
  if (!rutina) return null;

  const ejercicios = await listarEjerciciosDeVersion(id, rutina.version_actual);
  return { ...rutina, ejercicios };
}

const COLUMNAS_VERSION = 'numero_version, nombre, id_entrenador, origen, fecha_version';

/** Versiones de la rutina, de la más reciente a la más antigua. */
export async function listarVersiones(idRutina) {
  return consultar(
    `SELECT ${COLUMNAS_VERSION} FROM rutina_versiones
     WHERE id_rutina = ? ORDER BY numero_version DESC`,
    [idRutina]
  );
}

/** Una versión con su composición, o null. */
export async function obtenerVersion(idRutina, numero) {
  const filas = await consultar(
    `SELECT ${COLUMNAS_VERSION} FROM rutina_versiones
     WHERE id_rutina = ? AND numero_version = ?`,
    [idRutina, numero]
  );
  if (!filas[0]) return null;
  return { ...filas[0], ejercicios: await listarEjerciciosDeVersion(idRutina, numero) };
}

/** Bloquea la rutina y devuelve su versión actual con la composición, para que
 *  dos ediciones simultáneas no calculen el mismo número. */
export async function bloquearVersionActual(idRutina, conexion) {
  await conexion.query('SELECT id_rutina FROM rutinas WHERE id_rutina = ? FOR UPDATE', [idRutina]);
  const [filas] = await conexion.query(
    `SELECT ${COLUMNAS_VERSION} FROM rutina_versiones
     WHERE id_rutina = ? ORDER BY numero_version DESC LIMIT 1 FOR UPDATE`,
    [idRutina]
  );
  if (!filas[0]) return null;
  const ejercicios = await listarEjerciciosDeVersion(idRutina, filas[0].numero_version, conexion);
  return { ...filas[0], ejercicios };
}

/** Inserta una versión inmutable y copia en ella los datos del catálogo. */
export async function crearVersion(
  { idRutina, numero, nombre, idEntrenador, origen, ejercicios },
  conexion
) {
  await conexion.execute(
    `INSERT INTO rutina_versiones
       (id_rutina, numero_version, nombre, id_entrenador, origen)
     VALUES (?, ?, ?, ?, ?)`,
    [idRutina, numero, nombre, idEntrenador, origen]
  );
  for (const fila of ejercicios) {
    await conexion.execute(
      `INSERT INTO rutina_version_ejercicios
         (id_rutina, numero_version, id_ejercicio, orden, nombre_ejercicio,
          descripcion_ejercicio, grupo_muscular, series, repeticiones,
          peso_recomendado, descanso_segundos, instrucciones)
       SELECT ?, ?, id_ejercicio, ?, nombre, descripcion, grupo_muscular, ?, ?, ?, ?, ?
       FROM ejercicios WHERE id_ejercicio = ?`,
      [
        idRutina,
        numero,
        fila.orden,
        fila.series,
        fila.repeticiones,
        fila.peso_recomendado,
        fila.descanso_segundos,
        fila.instrucciones,
        fila.id_ejercicio,
      ]
    );
  }
}

/** Indica si el entrenador tiene una asignación vigente con el cliente
 *  (FR-014, RN-005; también aplica a rutinas creadas por otro, Q1). */
export async function existeAsignacionVigente(idEntrenador, idCliente) {
  const filas = await consultar(
    `SELECT id_asignacion FROM asignaciones_entrenador
     WHERE id_entrenador = ? AND id_cliente = ? AND estado = 'vigente'`,
    [idEntrenador, idCliente]
  );
  return filas.length > 0;
}

/** Inserta la rutina (estado por defecto 'inactiva') y devuelve su id.
 *  Acepta una conexión de transacción; sin ella usa el pool. */
export async function crear({ idCliente, idEntrenador, nombre }, conexion = null) {
  const destino = conexion || obtenerPool();
  const [resultado] = await destino.execute(
    `INSERT INTO rutinas (id_cliente, id_entrenador, nombre)
     VALUES (?, ?, ?)`,
    [idCliente, idEntrenador, nombre]
  );
  return resultado.insertId;
}

/** Actualiza el nombre y marca `fecha_actualizacion` (FR-015 «fechas»). */
export async function actualizar(id, { nombre }, conexion = null) {
  const destino = conexion || obtenerPool();
  const [resultado] = await destino.execute(
    `UPDATE rutinas
     SET nombre = ?, fecha_actualizacion = CURRENT_TIMESTAMP
     WHERE id_rutina = ?`,
    [nombre, id]
  );
  return resultado.affectedRows > 0;
}

/**
 * Bloquea (FOR UPDATE) la rutina activa del cliente dentro de una
 * transacción, para impedir activaciones concurrentes de una segunda
 * (data-model §4.1, patrón de asignacion.model.bloquearVigentePorCliente).
 */
export async function bloquearActivaPorCliente(idCliente, conexion) {
  const [filas] = await conexion.query(
    `SELECT id_rutina FROM rutinas
     WHERE id_cliente = ? AND estado = 'activa'
     FOR UPDATE`,
    [idCliente]
  );
  return filas[0] || null;
}

/** Cambia el estado de la rutina; al activar marca `fecha_activacion`.
 *  Acepta conexión de transacción. */
export async function cambiarEstado(id, estado, conexion = null) {
  const destino = conexion || obtenerPool();
  const [resultado] = await destino.execute(
    `UPDATE rutinas
     SET estado = ?,
         fecha_activacion = IF(? = 'activa', CURRENT_TIMESTAMP, fecha_activacion),
         fecha_actualizacion = CURRENT_TIMESTAMP
     WHERE id_rutina = ?`,
    [estado, estado, id]
  );
  return resultado.affectedRows > 0;
}

/** Inicia una transacción sobre el pool (patrón asignacion.model.js). */
export async function iniciarTransaccion() {
  const conexion = await obtenerPool().getConnection();
  await conexion.beginTransaction();
  return conexion;
}

/** Confirma la transacción. */
export async function confirmarTransaccion(conexion) {
  await conexion.commit();
  conexion.release();
}

/** Revierte la transacción. */
export async function revertirTransaccion(conexion) {
  await conexion.rollback();
  conexion.release();
}

/** Devuelve la rutina `activa` del cliente con sus ejercicios, o null
 *  (US-S3-05; hay como máximo una por cliente, Clarification Q5). */
export async function obtenerActivaPorCliente(idCliente) {
  const filas = await consultar(
    `SELECT id_rutina FROM rutinas WHERE id_cliente = ? AND estado = 'activa'`,
    [idCliente]
  );
  return filas[0] ? obtenerPorId(filas[0].id_rutina) : null;
}
