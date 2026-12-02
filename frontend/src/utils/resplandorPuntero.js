// utils/resplandorPuntero.js
// Efecto visual: las tarjetas de vidrio reciben un halo de luz que sigue al
// cursor. Solo publica dos variables CSS (--mx, --my) en la tarjeta bajo el
// puntero; el dibujo lo hace el CSS. No se activa con pantallas táctiles ni
// cuando la persona pide reducir el movimiento.

const SELECTOR = '.tarjeta, .indicador, .panel-inicio';

/** Activa el efecto una sola vez; devuelve la función que lo desactiva. */
export function activarResplandorPuntero(documento = document) {
  const ventana = documento.defaultView;
  const consulta = (texto) => ventana?.matchMedia?.(texto)?.matches ?? false;
  if (consulta('(prefers-reduced-motion: reduce)') || !consulta('(hover: hover)')) {
    return () => {};
  }

  let cuadro = 0;
  const alMover = (evento) => {
    const objetivo = evento.target instanceof Element ? evento.target.closest(SELECTOR) : null;
    if (!objetivo) return;
    // Un cálculo por fotograma, aunque el puntero emita más eventos.
    ventana.cancelAnimationFrame(cuadro);
    cuadro = ventana.requestAnimationFrame(() => {
      const caja = objetivo.getBoundingClientRect();
      objetivo.style.setProperty('--mx', `${evento.clientX - caja.left}px`);
      objetivo.style.setProperty('--my', `${evento.clientY - caja.top}px`);
    });
  };

  documento.addEventListener('pointermove', alMover, { passive: true });
  return () => {
    documento.removeEventListener('pointermove', alMover);
    ventana.cancelAnimationFrame(cuadro);
  };
}
