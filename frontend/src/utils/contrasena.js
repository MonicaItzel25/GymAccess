// utils/contrasena.js
// Política de contraseña del sistema (8 o más caracteres, una mayúscula y un
// número) y generador de contraseñas temporales. La validación real la hace el
// servidor; esta copia solo adelanta el aviso en pantalla.

/** Devuelve el mensaje del primer incumplimiento, o '' si la contraseña es válida. */
export function validarContrasena(texto) {
  if (!texto) return 'La contraseña es obligatoria';
  if (texto.length < 8) return 'La contraseña debe tener al menos 8 caracteres';
  if (!/[A-Z]/.test(texto)) return 'La contraseña debe incluir al menos una letra mayúscula';
  if (!/\d/.test(texto)) return 'La contraseña debe incluir al menos un número';
  return '';
}

const MAYUSCULAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const MINUSCULAS = 'abcdefghijkmnpqrstuvwxyz';
const DIGITOS = '23456789';

function aleatorioSeguro(limite) {
  const valores = new Uint32Array(1);
  const tope = Math.floor(0x100000000 / limite) * limite;
  do {
    globalThis.crypto.getRandomValues(valores);
  } while (valores[0] >= tope);
  return valores[0] % limite;
}

/** Contraseña temporal de 12 caracteres con mayúscula, minúscula y número. */
export function generarContrasena(aleatorio = aleatorioSeguro) {
  const toma = (conjunto) => conjunto[aleatorio(conjunto.length)];
  const todos = MAYUSCULAS + MINUSCULAS + DIGITOS;
  const caracteres = [toma(MAYUSCULAS), toma(MINUSCULAS), toma(DIGITOS)];
  while (caracteres.length < 12) caracteres.push(toma(todos));
  for (let i = caracteres.length - 1; i > 0; i -= 1) {
    const j = aleatorio(i + 1);
    [caracteres[i], caracteres[j]] = [caracteres[j], caracteres[i]];
  }
  return caracteres.join('');
}
