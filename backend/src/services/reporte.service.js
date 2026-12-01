// services/reporte.service.js
// Reportes financieros y operativos (Sprint 4). Una sola definición por
// reporte alimenta la pantalla y el documento Word. Solo lectura. ES Modules.

import * as modelo from '../models/reporte.model.js';

const PAYMENT_STATES = ['pagado', 'pendiente', 'cancelado'];

const column = (clave, titulo, formato = 'texto', vacio = '—') => ({ clave, titulo, formato, vacio });

const LABELS = {
  cliente: 'Cliente', membresia: 'Membresía', metodo_pago: 'Método de pago',
  estado: 'Estado', buscar: 'Búsqueda', tipo: 'Tipo de membresía', resultado: 'Resultado',
};

export const REPORTS = {
  pagos: {
    titulo: 'Reporte de pagos',
    consultar: modelo.pagos,
    filtros: ['cliente', 'membresia', 'metodo_pago', 'estado'],
    columnas: [
      column('fecha_pago', 'Fecha'), column('cliente', 'Cliente'),
      column('id_membresia', 'Membresía'), column('metodo_pago', 'Método'),
      column('estado', 'Estado'), column('monto', 'Monto', 'dinero'),
    ],
    dinero: ['monto'],
  },
  adeudos: {
    titulo: 'Reporte de adeudos actuales',
    consultar: modelo.adeudos,
    sinPeriodo: true,
    filtros: [],
    columnas: [
      column('cliente', 'Cliente'), column('tipo', 'Membresía'), column('estado', 'Estado'),
      column('fecha_fin', 'Vence'), column('precio_acordado', 'Precio', 'dinero'),
      column('total_pagado', 'Pagado', 'dinero'), column('adeudo', 'Adeudo', 'dinero'),
    ],
    dinero: ['precio_acordado', 'total_pagado', 'adeudo'],
  },
  clientes: {
    titulo: 'Reporte de clientes',
    consultar: modelo.clientes,
    filtros: ['buscar', 'estado'],
    estados: ['activo', 'inactivo'],
    columnas: [
      column('cliente', 'Cliente'), column('fecha_registro', 'Registro'),
      column('estado', 'Estado actual'),
    ],
  },
  membresias: {
    titulo: 'Reporte de membresías',
    consultar: modelo.membresias,
    filtros: ['tipo', 'estado'],
    estados: ['activa', 'vencida', 'suspendida', 'cancelada'],
    columnas: [
      column('cliente', 'Cliente'), column('tipo', 'Membresía'),
      column('fecha_inicio', 'Inicio'), column('fecha_fin', 'Fin'),
      column('estado', 'Estado actual'),
    ],
  },
  accesos: {
    titulo: 'Reporte de accesos',
    consultar: modelo.accesos,
    filtros: ['cliente', 'resultado'],
    estados: ['autorizado', 'rechazado'],
    estadoDe: 'resultado',
    columnas: [
      column('fecha', 'Fecha'), column('hora', 'Hora'),
      column('cliente', 'Cliente', 'texto', 'No identificado'),
      column('resultado', 'Resultado'), column('motivo_rechazo', 'Motivo'),
      column('origen', 'Origen'),
    ],
  },
};

/** Suma importes en centavos para no acumular error decimal. */
const sum = (rows, key) => rows.reduce((total, row) => total + Math.round(row[key] * 100), 0) / 100;

/** Consulta un reporte con los filtros ya validados. */
export async function build(kind, query = {}) {
  const report = REPORTS[kind];
  const applied = Object.fromEntries(
    report.filtros.filter((name) => query[name]).map((name) => [name, query[name]])
  );
  const periodo = report.sinPeriodo ? null : { desde: query.desde, hasta: query.hasta };
  const rows = await report.consultar({ ...applied, ...periodo });
  for (const row of rows) {
    for (const key of report.dinero ?? []) row[key] = Number(row[key]);
  }

  const result = {
    tipo: kind,
    titulo: report.titulo,
    columnas: report.columnas,
    resultados: rows,
    filtros: applied,
    etiquetas_filtros: Object.entries(applied).map(([name, value]) => `${LABELS[name]}: ${value}`),
    conteos: { total: rows.length },
  };
  if (periodo) result.periodo = periodo;
  if (report.estados) {
    const key = report.estadoDe ?? 'estado';
    result.conteos[`por_${key}`] = Object.fromEntries(
      report.estados.map((value) => [value, rows.filter((row) => row[key] === value).length])
    );
  }
  // Importes separados por estado; nunca un total combinado.
  if (kind === 'pagos') {
    result.totales_por_estado = Object.fromEntries(
      PAYMENT_STATES.map((state) => [state, sum(rows.filter((r) => r.estado === state), 'monto')])
    );
  }
  return result;
}
