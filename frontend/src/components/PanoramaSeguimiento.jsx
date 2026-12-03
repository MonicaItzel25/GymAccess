// components/PanoramaSeguimiento.jsx
// Panorama visual del seguimiento de un cliente (pantalla de objetivos y
// progreso del entrenador): órbita de objetivos, píldoras, barras de los valores
// registrados y línea de tiempo del progreso. Solo presenta objetivos y
// registros reales; es seguimiento deportivo, nunca diagnóstico médico.

import ValorAnimado from './ValorAnimado';
import { porcentaje } from './PanelProgreso';
import CuerpoZonas from './CuerpoZonas';

const MAX_ORBITA = 10;
const MAX_PILDORAS = 6;
const MAX_BARRAS = 8;
const MAX_NODOS = 7;
const ORDEN_ESTADO = { activo: 0, alcanzado: 1, cerrado: 2 };
const COLOR_ESTADO = { activo: '#f05a24', alcanzado: '#34d399', cerrado: '#64748b' };
const DIA_MS = 86400000;

const dia = (texto) => String(texto ?? '').slice(0, 10);

/** Días desde hoy hasta una fecha 'YYYY-MM-DD' (negativo si ya pasó). */
function diasHasta(fecha, hoy) {
  const [a, m, d] = dia(fecha).split('-').map(Number);
  if (!a || !m || !d) return null;
  const [ha, hm, hd] = dia(hoy).split('-').map(Number);
  return Math.round((Date.UTC(a, m - 1, d) - Date.UTC(ha, hm - 1, hd)) / DIA_MS);
}

function textoPlazo(objetivo, hoy) {
  if (objetivo.estado === 'alcanzado') return 'Alcanzado';
  if (objetivo.estado === 'cerrado') return 'Cerrado';
  const dias = diasHasta(objetivo.fecha_objetivo, hoy);
  if (dias === null) return 'Sin fecha';
  if (dias === 0) return 'Vence hoy';
  if (dias > 0) return `En ${dias} ${dias === 1 ? 'día' : 'días'}`;
  return `Venció hace ${-dias} ${dias === -1 ? 'día' : 'días'}`;
}

/** Posición de cada objetivo en la órbita (porcentajes de un lienzo de 240). */
function nodosOrbita(objetivos) {
  return objetivos.slice(0, MAX_ORBITA).map((objetivo, i, lista) => {
    const angulo = (-90 + (360 / lista.length) * i) * (Math.PI / 180);
    return {
      objetivo,
      x: 120 + 86 * Math.cos(angulo),
      y: 120 + 86 * Math.sin(angulo),
    };
  });
}

export default function PanoramaSeguimiento({ objetivos, progresos, hoy, rutina = null }) {
  const ordenados = [...objetivos].sort((a, b) =>
    (ORDEN_ESTADO[a.estado] ?? 3) - (ORDEN_ESTADO[b.estado] ?? 3)
    || dia(a.fecha_objetivo).localeCompare(dia(b.fecha_objetivo)));
  const activos = objetivos.filter((o) => o.estado === 'activo').length;
  const alcanzados = objetivos.filter((o) => o.estado === 'alcanzado').length;
  const cumplimiento = porcentaje(alcanzados, objetivos.length);

  const cronologico = [...progresos].sort((a, b) => dia(a.fecha).localeCompare(dia(b.fecha)));
  const conValor = cronologico.filter((p) => p.valor_numerico !== null && p.valor_numerico !== undefined
    && p.valor_numerico !== '' && Number.isFinite(Number(p.valor_numerico)));
  // Los valores de objetivos distintos no son comparables (kg, km…): las barras
  // muestran un solo objetivo, el que tiene más registros numéricos.
  const objetivoBarras = ordenados
    .map((o) => ({ o, n: conValor.filter((p) => p.id_objetivo === o.id_objetivo).length }))
    .filter(({ n }) => n > 0)
    .sort((a, b) => b.n - a.n)[0]?.o ?? null;
  const barras = objetivoBarras
    ? conValor.filter((p) => p.id_objetivo === objetivoBarras.id_objetivo).slice(-MAX_BARRAS)
    : [];
  const maximo = Math.max(1, ...barras.map((p) => Number(p.valor_numerico)));
  const picoId = barras.length > 0
    ? barras.reduce((mejor, p) => (Number(p.valor_numerico) > Number(mejor.valor_numerico) ? p : mejor)).id_progreso
    : null;
  const nodos = cronologico.slice(-MAX_NODOS);
  const ultimo = cronologico[cronologico.length - 1];
  const orbita = nodosOrbita(ordenados);

  return (
    <section className="tarjeta panorama" aria-label="Panorama de seguimiento">
      <header className="panorama-cabecera">
        <h2>Panorama de seguimiento</h2>
        <p>Objetivos y registros de progreso del cliente.</p>
      </header>

      <div className="panorama-cuerpo">
        <figure className="panorama-orbita">
          <div className="orbita-lienzo">
          <svg viewBox="0 0 240 240" aria-hidden="true" focusable="false">
            <defs>
              <radialGradient id="panorama-nucleo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff8a5c" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#f05a24" stopOpacity="0.15" />
              </radialGradient>
            </defs>
            <circle className="orbita-anillo" cx="120" cy="120" r="108" />
            <circle className="orbita-anillo orbita-guia" cx="120" cy="120" r="86" />
            <circle className="orbita-anillo" cx="120" cy="120" r="46" />
            <g className="orbita-giro">
              {orbita.map(({ objetivo, x, y }, i) => (
                <g key={objetivo.id_objetivo} className={`orbita-nodo estado-${objetivo.estado}`} style={{ '--i': i }}>
                  <line x1="120" y1="120" x2={x} y2={y} className="orbita-radio" />
                  <circle cx={x} cy={y} r="13" className="orbita-aura" style={{ fill: COLOR_ESTADO[objetivo.estado] ?? '#64748b' }} />
                  <circle cx={x} cy={y} r="6.5" style={{ fill: COLOR_ESTADO[objetivo.estado] ?? '#64748b' }}>
                    <title>{`${objetivo.meta}: ${objetivo.estado}`}</title>
                  </circle>
                </g>
              ))}
            </g>
            <circle cx="120" cy="120" r="40" fill="url(#panorama-nucleo)" className="orbita-nucleo" />
          </svg>
          <div className="orbita-centro">
            <strong><ValorAnimado valor={String(cumplimiento)} />%</strong>
            <span>cumplido</span>
          </div>
          </div>
          <figcaption>
            {objetivos.length === 0
              ? 'Aún no hay objetivos que orbiten.'
              : `${alcanzados} de ${objetivos.length} objetivos alcanzados`}
          </figcaption>
        </figure>

        <CuerpoZonas rutina={rutina} />

        <div className="panorama-derecha">
          <h3>Objetivos</h3>
          {ordenados.length === 0 ? (
            <p className="panel-vacio">Aún no hay objetivos para mostrar.</p>
          ) : (
            <ul className="panorama-pildoras" aria-label="Objetivos del cliente">
              {ordenados.slice(0, MAX_PILDORAS).map((objetivo, i) => (
                <li key={objetivo.id_objetivo} className={`pildora estado-${objetivo.estado}`} style={{ '--i': i }}>
                  <span className="pildora-meta">{objetivo.meta}</span>
                  <span className="pildora-plazo">{textoPlazo(objetivo, hoy)}</span>
                </li>
              ))}
              {ordenados.length > MAX_PILDORAS && (
                <li className="pildora-mas">{`y ${ordenados.length - MAX_PILDORAS} más`}</li>
              )}
            </ul>
          )}
          <dl className="panorama-metricas">
            <div><dt>Activos</dt><dd>{activos}</dd></div>
            <div><dt>Alcanzados</dt><dd>{alcanzados}</dd></div>
            <div><dt>Registros</dt><dd>{progresos.length}</dd></div>
            <div><dt>Último</dt><dd>{ultimo ? dia(ultimo.fecha).slice(5) : '—'}</dd></div>
          </dl>
        </div>
      </div>

      <div className="panorama-inferior">
        <div className="panorama-barras">
          <h3>Valores registrados</h3>
          {objetivoBarras && (
            <p className="barras-objetivo">
              {objetivoBarras.meta}{objetivoBarras.unidad ? ` (${objetivoBarras.unidad})` : ''}
            </p>
          )}
          {barras.length === 0 ? (
            <p className="panel-vacio">Aún no hay valores numéricos registrados.</p>
          ) : (
            <ul aria-label="Valores numéricos del progreso">
              {barras.map((p, i) => (
                <li
                  key={p.id_progreso}
                  className={p.id_progreso === picoId ? 'pico' : undefined}
                  title={`${dia(p.fecha)}: ${p.valor_numerico}`}
                  style={{ '--i': i }}
                >
                  <span className="barra-numero">{Number(p.valor_numerico)}</span>
                  <span className="barra-pista"><span style={{ height: `${(Number(p.valor_numerico) / maximo) * 100}%` }} /></span>
                  <span className="barra-fecha">{dia(p.fecha).slice(5)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panorama-tiempo">
          <h3>Línea de tiempo</h3>
          {nodos.length === 0 ? (
            <p className="panel-vacio">Aún no hay registros en la línea de tiempo.</p>
          ) : (
            <ol aria-label="Línea de tiempo del progreso" style={{ '--n': nodos.length }}>
              {nodos.map((p, i) => (
                <li key={p.id_progreso} className={i === nodos.length - 1 ? 'actual' : undefined} style={{ '--i': i }}>
                  <span className="nodo" aria-hidden="true" />
                  <span className="nodo-fecha">{dia(p.fecha).slice(5)}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
