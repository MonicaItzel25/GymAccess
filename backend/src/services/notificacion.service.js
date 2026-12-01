// services/notificacion.service.js
// Notificaciones internas (Sprint 4): avisos de membresías a tres días y
// vencidas, alertas de accesos rechazados y su atención. La revisión es
// repetible y recupera lo omitido (D-11). ES Modules.

import * as modelo from '../models/notificacion.model.js';
import * as auditoriaModelo from '../models/auditoria.model.js';
import { obtenerPool } from '../config/db.js';
import { ErrorServicio } from '../utils/errorServicio.js';

/** Zona y hora de la revisión diaria (D-01, D-02); un valor no válido detiene
 *  el arranque. */
export function readSchedule(env = process.env) {
  const timeZone = env.NOTIFICATIONS_TIME_ZONE || 'America/Mexico_City';
  const hour = Number(env.NOTIFICATIONS_HOUR || 6);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
    throw new Error('NOTIFICATIONS_HOUR debe ser un entero entre 0 y 23');
  }
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone });
  } catch {
    throw new Error('NOTIFICATIONS_TIME_ZONE no es una zona horaria válida');
  }
  return { timeZone, hour };
}

export const { timeZone: TIME_ZONE, hour: RUN_HOUR } = readSchedule();
const WARNING_DAYS = 3;
export const MEMBERSHIP_TYPES = ['membresia_por_vencer', 'membresia_vencida'];
export const ALL_TYPES = [...MEMBERSHIP_TYPES, 'acceso_rechazado'];

/** Fecha 'YYYY-MM-DD' en la zona del gimnasio. */
export function todayInZone(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
}

function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Milisegundos hasta la siguiente hora de revisión en la zona. */
export function msUntilNextRun(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: TIME_ZONE, hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(now).map((part) => [part.type, Number(part.value)])
  );
  const elapsed = parts.hour * 3600 + parts.minute * 60 + parts.second;
  const remaining = (RUN_HOUR * 3600 - elapsed + 86400) % 86400;
  return (remaining || 86400) * 1000;
}

const DESCRIPTIONS = {
  membresia_por_vencer: (row) =>
    `La membresía de ${row.nombre} ${row.apellido} vence el ${row.fecha_fin}`,
  membresia_vencida: (row) =>
    `La membresía de ${row.nombre} ${row.apellido} venció el ${row.fecha_fin}`,
};

async function createForMembership(tipo, idMembresia, dates) {
  const connection = await obtenerPool().getConnection();
  try {
    // Tras obtener el bloqueo se debe ver lo confirmado por una renovación
    // simultánea, también en TiDB (solo afecta a esta transacción).
    await connection.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    await connection.beginTransaction();
    const row = await modelo.bloquearElegible(tipo, idMembresia, dates, connection);
    if (row) {
      await modelo.insertarDeMembresia({
        tipo,
        descripcion: DESCRIPTIONS[tipo](row).slice(0, 255),
        idMembresia,
        fechaVencimiento: row.fecha_fin,
      }, connection);
    }
    await connection.commit();
    return Boolean(row);
  } catch (error) {
    await connection.rollback().catch(() => {});
    // Otra revisión ya lo creó.
    if (error.code === 'ER_DUP_ENTRY') return false;
    throw error;
  } finally {
    connection.release();
  }
}

/** Alerta de un acceso rechazado; repetirla no duplica. */
export async function createAccessAlert(idAcceso, reason) {
  try {
    await modelo.insertarDeAcceso(
      idAcceso, `Acceso rechazado: ${reason || 'sin motivo registrado'}`.slice(0, 255)
    );
    return true;
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return false;
    throw error;
  }
}

/** Genera todo lo pendiente a la fecha indicada. */
export async function reconcile(now = new Date()) {
  const today = todayInZone(now);
  await modelo.descartarSustituidos();
  let created = 0;
  for (const [tipo, dates] of [
    ['membresia_por_vencer', [today, addDays(today, WARNING_DAYS)]],
    ['membresia_vencida', [today]],
  ]) {
    for (const { id_membresia: id } of await modelo.candidatas(tipo, dates)) {
      if (await createForMembership(tipo, id, dates)) created += 1;
    }
  }
  for (const access of await modelo.accesosSinAlerta()) {
    if (await createAccessAlert(access.id_acceso, access.motivo_rechazo)) created += 1;
  }
  return { created };
}

const allowedTypes = (rol) => (rol === 'administrador' ? ALL_TYPES : MEMBERSHIP_TYPES);

export async function list({ tipo = null, estado = null }, usuario) {
  const allowed = allowedTypes(usuario.rol);
  if (tipo && !allowed.includes(tipo)) {
    throw new ErrorServicio('No tienes permisos para consultar ese tipo de notificación', 403);
  }
  return modelo.listar({ tipos: tipo ? [tipo] : allowed, estado });
}

/** Cambio y auditoría en la misma transacción: ambos o ninguno (H-22). */
export async function attend(id, usuario) {
  const connection = await obtenerPool().getConnection();
  try {
    await connection.beginTransaction();
    const row = await modelo.bloquear(id, connection);
    if (!row) throw new ErrorServicio('Notificación no encontrada', 404);
    if (!allowedTypes(usuario.rol).includes(row.tipo)) {
      throw new ErrorServicio('No tienes permisos para atender esta notificación', 403);
    }
    if (row.estado !== 'pendiente' || !(await modelo.marcarAtendida(id, usuario.id_usuario, connection))) {
      throw new ErrorServicio('La notificación ya no está pendiente', 409);
    }
    await auditoriaModelo.crear({
      idUsuario: usuario.id_usuario,
      accion: 'atender_notificacion',
      modulo: 'notificaciones',
      resultado: 'exitoso',
      descripcion: `Notificación #${id} atendida`,
    }, connection);
    await connection.commit();
  } catch (error) {
    await connection.rollback().catch(() => {});
    if (error instanceof ErrorServicio) throw error;
    // El mensaje original puede incluir SQL: solo se registra su código.
    console.error(
      `${new Date().toISOString()} | ATENCION | notificación #${id} | ${error.code || error.name}`
    );
    throw new ErrorServicio('No se pudo atender la notificación', 500);
  } finally {
    connection.release();
  }
  return modelo.obtener(id);
}

/** Revisa al arrancar y cada día a la hora configurada. Devuelve cómo detener. */
export function startScheduler({ run = reconcile, log = console } = {}) {
  let timer = null;
  let stopped = false;
  const execute = async () => {
    try {
      const { created } = await run();
      log.log(`Notificaciones revisadas: ${created} nueva(s)`);
    } catch (error) {
      log.error(`No se pudieron revisar las notificaciones: ${error.message}`);
    }
    if (!stopped) {
      timer = setTimeout(execute, msUntilNextRun());
      timer.unref?.();
    }
  };
  execute();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
