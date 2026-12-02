// components/ValorAnimado.jsx
// Cifra de un indicador que «cuenta» desde cero hasta su valor real al aparecer.
// Solo es presentación: el valor final es siempre el que llega por la API. Sin
// animación (pruebas, navegadores sin matchMedia o con reducción de movimiento)
// se muestra el valor final de inmediato.

import { useEffect, useState } from 'react';
import { animate } from 'motion';

const DURACION_MS = 1000;
const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

/** Interpreta '12' o '$1,250.00'; devuelve null si no es una cifra simple. */
function interpretar(texto) {
  if (/^\d+$/.test(texto)) return { numero: Number(texto), dinero: false };
  if (/^\$[\d,]+\.\d{2}$/.test(texto)) {
    return { numero: Number(texto.replace(/[$,]/g, '')), dinero: true };
  }
  return null;
}

function puedeAnimar() {
  const consulta = typeof window !== 'undefined' ? window.matchMedia : undefined;
  return typeof consulta === 'function' && !consulta('(prefers-reduced-motion: reduce)').matches;
}

export default function ValorAnimado({ valor }) {
  const texto = String(valor);
  const [visible, setVisible] = useState(texto);

  useEffect(() => {
    const dato = interpretar(texto);
    if (!dato || dato.numero === 0 || !puedeAnimar()) {
      setVisible(texto);
      return undefined;
    }
    // Motion calcula el avance con desaceleración; al terminar queda el valor real.
    const control = animate(0, dato.numero, {
      duration: DURACION_MS / 1000,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (actual) => setVisible(dato.dinero ? moneda.format(actual) : String(Math.round(actual))),
      onComplete: () => setVisible(texto),
    });
    return () => control.stop();
  }, [texto]);

  return <>{visible}</>;
}
