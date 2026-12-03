// components/EstadoBadge.jsx
// Insignia de estado de las tablas: el texto es el estado tal como llega del
// servidor y el color refuerza su significado (el punto y el texto garantizan
// que no dependa solo del color).

const TONOS = {
  ok: ['activo', 'activa', 'vigente', 'autorizado', 'autorizada', 'pagado', 'pagada', 'alcanzado', 'alcanzada', 'exitoso', 'atendida', 'atendido'],
  aviso: ['pendiente', 'suspendida', 'suspendido', 'por vencer', 'en espera'],
  error: ['vencida', 'vencido', 'cancelada', 'cancelado', 'rechazado', 'rechazada', 'fallido', 'bloqueado'],
};

/** Tono visual de un estado; lo desconocido o inactivo es neutro. */
export function tonoDe(valor) {
  const clave = String(valor ?? '').trim().toLowerCase();
  const encontrado = Object.entries(TONOS).find(([, lista]) => lista.includes(clave));
  return encontrado ? encontrado[0] : 'neutro';
}

export default function EstadoBadge({ valor }) {
  const texto = valor === null || valor === undefined || valor === '' ? '—' : String(valor);
  return <span className={`insignia insignia-${tonoDe(texto)}`}>{texto}</span>;
}
