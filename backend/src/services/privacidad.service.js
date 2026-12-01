// services/privacidad.service.js
// Consentimientos y revocación biométrica (Sprint 5). La autorización por rol
// se resuelve en las rutas; aquí, las reglas. Nunca se registran descriptores en
// auditoría ni en respuestas. ES Modules.

import * as modelo from '../models/consentimiento.model.js';
import * as clienteModelo from '../models/cliente.model.js';
import * as rostroModelo from '../models/rostro.model.js';
import * as auditoriaModelo from '../models/auditoria.model.js';
import { getNotice } from './aviso.service.js';
import { obtenerPool } from '../config/db.js';
import { ErrorServicio } from '../utils/errorServicio.js';

export const PERSONAL = ['administrador', 'recepcionista', 'entrenador'];

/** Exige que se acepte exactamente la versión vigente. */
export function exigirVersionVigente(version) {
  if (version !== getNotice().version) {
    throw new ErrorServicio('Debes aceptar la versión vigente del aviso de privacidad', 400);
  }
}

/** Ejecuta `operar` en una transacción: o se guarda todo o nada. */
async function enTransaccion(operar) {
  const conexion = await obtenerPool().getConnection();
  try {
    await conexion.beginTransaction();
    const resultado = await operar(conexion);
    await conexion.commit();
    return resultado;
  } catch (error) {
    await conexion.rollback().catch(() => {});
    throw error;
  } finally {
    conexion.release();
  }
}

async function exigirCliente(idCliente) {
  if (!(await clienteModelo.obtenerPorId(idCliente))) {
    throw new ErrorServicio('Cliente no encontrado', 404);
  }
}

export async function estadoCliente(idCliente) {
  await exigirCliente(idCliente);
  const vigentes = await modelo.tiposVigentes(idCliente);
  return {
    datos_cliente: vigentes.includes('datos_cliente'),
    biometrico: vigentes.includes('biometrico'),
  };
}

export async function tieneBiometrico(idCliente) {
  return (await modelo.tiposVigentes(idCliente)).includes('biometrico');
}

export async function registrarDeCliente(idCliente, { tipo, version }, idUsuario) {
  await exigirCliente(idCliente);
  exigirVersionVigente(version);
  if ((await modelo.tiposVigentes(idCliente)).includes(tipo)) {
    throw new ErrorServicio('El cliente ya tiene ese consentimiento vigente', 409);
  }
  try {
    // El consentimiento no se guarda sin su registro de auditoría (SC-004).
    await enTransaccion(async (conexion) => {
      await modelo.insertar({ tipo, idCliente, version, idUsuarioRegistro: idUsuario }, conexion);
      await auditoriaModelo.crear({
        idUsuario,
        accion: 'registrar_consentimiento',
        modulo: 'privacidad',
        resultado: 'exitoso',
        descripcion: `Consentimiento ${tipo} (${version}) del cliente #${idCliente}`,
      }, conexion);
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ErrorServicio('El cliente ya tiene ese consentimiento vigente', 409);
    }
    throw error;
  }
  return estadoCliente(idCliente);
}

export async function historial(idCliente) {
  await exigirCliente(idCliente);
  return modelo.listarPorCliente(idCliente);
}

/** Revoca, elimina el descriptor y audita: todo o nada (FR-008, FR-009). */
export async function revocarBiometrico(idCliente, idUsuario) {
  await exigirCliente(idCliente);
  return enTransaccion(async (conexion) => {
    const revocados = await modelo.revocarBiometricos(idCliente, idUsuario, conexion);
    if (revocados === 0) {
      throw new ErrorServicio('El cliente no tiene un consentimiento biométrico vigente', 409);
    }
    const eliminado = await rostroModelo.eliminar(idCliente, conexion);
    await auditoriaModelo.crear({
      idUsuario,
      accion: 'revocar_consentimiento_biometrico',
      modulo: 'privacidad',
      resultado: 'exitoso',
      descripcion: `Cliente #${idCliente}: consentimiento revocado${eliminado ? ' y rostro eliminado' : ''}`,
    }, conexion);
    return { rostro_eliminado: eliminado };
  });
}

export async function miAceptacion(usuario) {
  const { version } = getNotice();
  const requerida = PERSONAL.includes(usuario.rol)
    && !(await modelo.personalAcepto(usuario.id_usuario, version));
  return { requerida, version };
}

export async function aceptarComoPersonal(usuario, version) {
  exigirVersionVigente(version);
  const estado = await miAceptacion(usuario);
  if (estado.requerida) {
    try {
      await enTransaccion(async (conexion) => {
        await modelo.insertar({
          tipo: 'personal', idUsuarioTitular: usuario.id_usuario, version,
          idUsuarioRegistro: usuario.id_usuario,
        }, conexion);
        await auditoriaModelo.crear({
          idUsuario: usuario.id_usuario,
          accion: 'aceptar_aviso',
          modulo: 'privacidad',
          resultado: 'exitoso',
          descripcion: `Aviso de privacidad ${version} aceptado por el usuario #${usuario.id_usuario}`,
        }, conexion);
      });
    } catch (error) {
      // Otra solicitud simultánea ya registró la aceptación.
      if (error.code !== 'ER_DUP_ENTRY') throw error;
    }
  }
  return { requerida: false, version };
}
