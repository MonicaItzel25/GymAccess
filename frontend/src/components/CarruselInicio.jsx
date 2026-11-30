// components/CarruselInicio.jsx
// Anuncios animados de la pantalla de inicio. Avanza solo, se detiene al pasar
// el puntero o enfocar, se puede pausar y no avanza si el sistema pide reducir
// el movimiento. La diapositiva facial es una demostración, nunca un resultado
// real (FR-028).

import { useEffect, useState } from 'react';

export const SLIDES = [
  {
    image: '/img/inicio/rutinas.svg',
    title: 'Rutinas a tu medida',
    text: 'Tu entrenador arma tu plan y lo ajusta contigo.',
  },
  {
    image: '/img/inicio/entrenadores.svg',
    title: 'Entrenadores que te acompañan',
    text: 'Registra tus objetivos y sigue tu progreso.',
  },
  {
    image: '/img/inicio/acceso.svg',
    title: 'Acceso con reconocimiento facial',
    text: 'Entra sin contacto, con tu consentimiento.',
    note: 'Demostración visual — no es una verificación real',
  },
  {
    image: '/img/inicio/membresias.svg',
    title: 'Tu membresía siempre a la vista',
    text: 'Consulta tu vigencia, tus pagos y tus accesos.',
  },
];

export const INTERVAL_MS = 5000;

const prefersReducedMotion = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export default function CarruselInicio() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (paused || hovering) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % SLIDES.length), INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [active, paused, hovering]);

  return (
    <div
      className="carrusel"
      role="region"
      aria-roledescription="carrusel"
      aria-label="Anuncios del gimnasio"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      <div className="carrusel-escena">
        {SLIDES.map((slide, index) => (
          <figure
            key={slide.title}
            className={`diapositiva${index === active ? ' activa' : ''}`}
            aria-hidden={index !== active}
          >
            <img src={slide.image} alt="" />
            <figcaption>
              <strong>{slide.title}</strong>
              <span>{slide.text}</span>
              {slide.note && <small className="demo-etiqueta">{slide.note}</small>}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="carrusel-controles">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            className={`punto${index === active ? ' activo' : ''}`}
            aria-label={`Ver anuncio: ${slide.title}`}
            aria-current={index === active}
            onClick={() => setActive(index)}
          />
        ))}
        <button type="button" className="pausa" onClick={() => setPaused((value) => !value)}>
          {paused ? 'Reanudar' : 'Pausar'}
        </button>
      </div>
    </div>
  );
}
