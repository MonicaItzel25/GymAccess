// database/cuentas-demo.lib.mjs
// Datos ficticios de demostración: 10 clientes, 7 entrenadores y 2
// recepcionistas, con correos @gmail.com y contraseñas generadas al azar.
// Las contraseñas cumplen la política del sistema (8 o más caracteres, una
// mayúscula y un número). Funciones puras: no tocan la base de datos.

import { randomInt } from 'node:crypto';

export const CLIENTES = [
  ['Valeria', 'Montoya'], ['Diego', 'Ibarra'], ['Camila', 'Rojas'], ['Mateo', 'Salinas'],
  ['Renata', 'Cabrera'], ['Santiago', 'Vargas'], ['Ximena', 'Paredes'], ['Emilio', 'Navarro'],
  ['Regina', 'Fuentes'], ['Andrés', 'Quintero'],
];

export const ENTRENADORES = [
  ['Carlos', 'Mendoza', 'Musculación'], ['Laura', 'Gutiérrez', 'Funcional'],
  ['Mario', 'Esquivel', 'Crossfit'], ['Sofía', 'Lara', 'Yoga y movilidad'],
  ['Héctor', 'Ochoa', 'Pérdida de peso'], ['Daniela', 'Villaseñor', 'Cardio'],
  ['Iván', 'Carrillo', 'Rehabilitación'],
];

export const RECEPCIONISTAS = [['Paola', 'Zamora'], ['Ricardo', 'Beltrán']];

/** Quita tildes y signos para formar el correo. */
export function limpiar(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
}

/** Correo ficticio: nombre.apellido.demo@gmail.com. */
export function correoDe(nombre, apellido) {
  return `${limpiar(nombre)}.${limpiar(apellido)}.demo@gmail.com`;
}

const MAYUSCULAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const MINUSCULAS = 'abcdefghijkmnpqrstuvwxyz';
const DIGITOS = '23456789';

/** Contraseña de 12 caracteres con mayúscula, minúscula y número. */
export function generarPassword(aleatorio = randomInt) {
  const todos = MAYUSCULAS + MINUSCULAS + DIGITOS;
  const toma = (conjunto) => conjunto[aleatorio(conjunto.length)];
  const caracteres = [toma(MAYUSCULAS), toma(MINUSCULAS), toma(DIGITOS)];
  while (caracteres.length < 12) caracteres.push(toma(todos));
  for (let i = caracteres.length - 1; i > 0; i -= 1) {
    const j = aleatorio(i + 1);
    [caracteres[i], caracteres[j]] = [caracteres[j], caracteres[i]];
  }
  return caracteres.join('');
}

/** Lista completa de cuentas por crear, con su contraseña en claro. */
export function armarCuentas(aleatorio = randomInt) {
  const cuenta = (rol, nombre, apellido, extra = {}) => ({
    rol,
    nombre,
    apellido,
    correo: correoDe(nombre, apellido),
    password: generarPassword(aleatorio),
    ...extra,
  });
  return [
    ...RECEPCIONISTAS.map(([n, a]) => cuenta('recepcionista', n, a)),
    ...ENTRENADORES.map(([n, a, especialidad]) => cuenta('entrenador', n, a, { especialidad })),
    ...CLIENTES.map(([n, a]) => cuenta('cliente', n, a)),
  ];
}
