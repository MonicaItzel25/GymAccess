// utils/inicio.js
// Utilidades comunes de las pantallas de inicio (administrador, recepción y
// entrenador): formatos y conteos calculados con datos reales.

export const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

const MONTHS = 6;

/** 'YYYY-MM-DD' en la fecha local del navegador. */
export function isoDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function longDate(date) {
  const text = date.toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Accesos de los últimos meses, del más antiguo al actual. */
export function monthlyAccesses(rows, now) {
  return Array.from({ length: MONTHS }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - index), 1);
    const key = isoDay(month).slice(0, 7);
    return {
      key,
      label: month.toLocaleDateString('es-MX', { month: 'short' }).replace('.', ''),
      name: month.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }),
      count: rows.filter((row) => String(row.fecha).startsWith(key)).length,
    };
  });
}
