// utils/matchRostro.js
// Comparación de descriptores faciales. La distancia euclidiana es matemática
// pura (vector de 128 números): el servidor no necesita librerías de
// reconocimiento; la detección se hace en el navegador. ES Modules.

/** Umbral de coincidencia: menor = más estricto (research §5). */
export function obtenerUmbral() {
  const valor = Number(process.env.FACE_MATCH_THRESHOLD);
  return Number.isFinite(valor) && valor > 0 ? valor : 0.5;
}

/** Distancia euclidiana entre dos descriptores del mismo tamaño. */
export function distancia(a, b) {
  if (a.length !== b.length) {
    throw new Error('Los descriptores faciales tienen distinto tamaño');
  }
  let suma = 0;
  for (let i = 0; i < a.length; i += 1) {
    suma += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(suma);
}

/** Indica si dos descriptores coinciden dentro del umbral. */
export function coinciden(a, b, umbral = obtenerUmbral()) {
  return distancia(a, b) <= umbral;
}
