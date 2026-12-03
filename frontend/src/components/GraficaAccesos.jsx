// components/GraficaAccesos.jsx
// Gráfica de área suavizada con los accesos de los últimos meses. Solo
// presentación: recibe los conteos ya calculados con datos reales.
// Las coordenadas del SVG son porcentajes (viewBox 0 0 100 100) para que los
// puntos HTML superpuestos queden exactamente sobre la línea.

/** Curva suave (Catmull-Rom a Bézier) que pasa por todos los puntos. */
function curvaSuave(puntos) {
  if (puntos.length < 2) return '';
  let ruta = `M ${puntos[0].x} ${puntos[0].y}`;
  for (let i = 0; i < puntos.length - 1; i += 1) {
    const p0 = puntos[i - 1] ?? puntos[i];
    const p1 = puntos[i];
    const p2 = puntos[i + 1];
    const p3 = puntos[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    ruta += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return ruta;
}

export default function GraficaAccesos({ months }) {
  const highest = Math.max(...months.map((m) => m.count));
  // Escala entera y par, para que la línea media también sea un número entero.
  const top = Math.max(2, highest + (highest % 2));
  const paso = 100 / months.length;
  const puntos = months.map((m, i) => ({
    ...m,
    x: paso * (i + 0.5),
    y: 100 - (m.count / top) * 100,
  }));
  const linea = curvaSuave(puntos);
  const area = `${linea} L ${puntos[puntos.length - 1].x} 100 L ${puntos[0].x} 100 Z`;
  const picoIndice = highest > 0 ? months.findIndex((m) => m.count === highest) : -1;

  return (
    <figure className="grafica-accesos">
      <div className="grafica-cuerpo">
        <div className="grafica-escala" aria-hidden="true">
          <span>{top}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <div className="grafica-lienzo">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="relleno-accesos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f05a24" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#f05a24" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line className="grafica-guia" x1="0" y1="0" x2="100" y2="0" />
            <line className="grafica-guia" x1="0" y1="50" x2="100" y2="50" />
            <path className="grafica-area" d={area} fill="url(#relleno-accesos)" />
            <path className="grafica-linea" d={linea} pathLength="1" />
          </svg>
          <ul className="grafica-puntos" aria-label="Accesos por mes">
            {puntos.map((p, i) => (
              <li
                key={p.key}
                title={`${p.name}: ${p.count} accesos`}
                className={i === picoIndice ? 'pico' : undefined}
                style={{ left: `${p.x}%` }}
              >
                <span className="grafica-punto" style={{ top: `${p.y}%` }} aria-hidden="true">
                  <b>{p.count}</b>
                </span>
                <span className="grafica-mes" aria-hidden="true">{p.label}</span>
                <span className="solo-lectores">{`${p.name}: ${p.count} accesos`}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption>Accesos registrados por mes</figcaption>
    </figure>
  );
}
