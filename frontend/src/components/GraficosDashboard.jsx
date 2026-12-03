// components/GraficosDashboard.jsx
// Gráficos del dashboard administrativo: anillos concéntricos, barra segmentada
// y barras por entrenador. Son presentación: reciben cifras reales ya
// calculadas y no inventan datos. Los datos accesibles siguen en las tarjetas y
// tablas de la pantalla; estos gráficos son un apoyo visual.

import { porcentaje } from './PanelProgreso';

const RADIOS = [52, 42, 32, 22];

/** Anillos concéntricos con leyenda; cada anillo es una proporción real. */
export function AnillosIndicadores({ titulo, items }) {
  return (
    <section className="tarjeta panel-inicio panel-anillos" aria-label={titulo}>
      <header>
        <h2>{titulo}</h2>
      </header>
      <div className="anillos-cuerpo">
        <svg viewBox="0 0 120 120" className="anillos-svg" aria-hidden="true" focusable="false">
          {items.map((item, i) => (
            <g key={item.etiqueta}>
              <circle className="anillo-pista" cx="60" cy="60" r={RADIOS[i]} />
              <circle
                className={item.porcentaje === 0 ? 'anillo-progreso vacio' : 'anillo-progreso'}
                cx="60"
                cy="60"
                r={RADIOS[i]}
                pathLength="100"
                style={{ '--color': item.color, '--valor': item.porcentaje, animationDelay: `${0.25 + i * 0.12}s` }}
                transform="rotate(-90 60 60)"
              />
            </g>
          ))}
        </svg>
        <ul className="anillos-leyenda">
          {items.map((item) => (
            <li key={item.etiqueta}>
              <span className="leyenda-punto" style={{ background: item.color }} aria-hidden="true" />
              <span className="leyenda-texto">
                {item.etiqueta}
                <small>{item.detalle}</small>
              </span>
              <span className="leyenda-chip">{`${item.porcentaje}%`}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Barra horizontal dividida en segmentos con leyenda. */
export function BarraSegmentada({ etiqueta, segmentos }) {
  const total = segmentos.reduce((suma, s) => suma + s.valor, 0);
  return (
    <div className="segmentada" role="img" aria-label={etiqueta}>
      <div className="segmentada-barra" aria-hidden="true">
        {total > 0 && segmentos.map((s) => (
          s.valor > 0 && (
            <span
              key={s.etiqueta}
              style={{ flexGrow: s.valor, background: s.color }}
              title={`${s.etiqueta}: ${s.valor}`}
            />
          )
        ))}
      </div>
      <ul className="segmentada-leyenda" aria-hidden="true">
        {segmentos.map((s) => (
          <li key={s.etiqueta}>
            <span className="leyenda-punto" style={{ background: s.color }} />
            {`${s.etiqueta} `}
            <strong>{s.valor}</strong>
            {total > 0 && <small>{` · ${porcentaje(s.valor, total)}%`}</small>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Barras verticales con etiqueta emergente; para pocas categorías. */
export function BarrasCategorias({ titulo, items }) {
  const maximo = Math.max(1, ...items.map((i) => i.valor));
  const pico = items.length > 0 ? items.findIndex((i) => i.valor === Math.max(...items.map((x) => x.valor))) : -1;
  return (
    <figure className="barras-categorias" aria-hidden="true">
      <figcaption>{titulo}</figcaption>
      <ul>
        {items.map((item, i) => (
          <li key={item.clave} title={`${item.etiqueta}: ${item.valor}`} className={i === pico ? 'pico' : undefined}>
            <span className="barra-valor">{item.valor}</span>
            <span className="barra-columna">
              <span style={{ height: `${(item.valor / maximo) * 100}%` }} />
            </span>
            <span className="barra-etiqueta">{item.etiqueta}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
