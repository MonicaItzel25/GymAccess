// components/ValorAnimado.jsx
// Cifra de un indicador que «cuenta» desde cero hasta su valor real al aparecer.
// Solo es presentación: el valor final es siempre el que llega por la API. Sin
// animación (pruebas, navegadores sin matchMedia o con reducción de movimiento)
// se muestra el valor final de inmediato.

import { useEffect, useState } from 'react';

const DURACION_MS = 900;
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
    let cuadro = 0;
    let inicio = null;
    const pintar = (ahora) => {
      if (inicio === null) inicio = ahora;
      const avance = Math.min(1, (ahora - inicio) / DURACION_MS);
      const suave = 1 - (1 - avance) ** 4; // desaceleración al llegar
      const actual = dato.numero * suave;
      if (avance >= 1) setVisible(texto);
      else setVisible(dato.dinero ? moneda.format(actual) : String(Math.round(actual)));
      if (avance < 1) cuadro = requestAnimationFrame(pintar);
    };
    cuadro = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(cuadro);
  }, [texto]);

  return <>{visible}</>;
}
