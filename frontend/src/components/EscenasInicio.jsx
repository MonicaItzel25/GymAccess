// components/EscenasInicio.jsx
// Escenas animadas del carrusel de la pantalla de inicio de sesión, inspiradas en
// ilustraciones tecnológicas: cuerpo holográfico con paneles de datos, corredor
// de polígonos y partículas, y rostro de malla con escáner. Son decoración: no
// muestran cifras reales ni resultados de verificación (FR-028). El color del
// trazo sale de la variable CSS --holo para poder cambiarlo en un solo lugar.

import { BASE, FORMAS } from './CuerpoZonas';

/** Número pseudoaleatorio estable (mismas partículas en cada render). */
function semilla(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Cuadrilátero que cubre el segmento a-b con grosores wa y wb. */
function segmento([ax, ay], [bx, by], wa, wb) {
  const dx = bx - ax;
  const dy = by - ay;
  const largo = Math.hypot(dx, dy) || 1;
  const nx = -dy / largo;
  const ny = dx / largo;
  return [
    [ax + nx * wa, ay + ny * wa], [bx + nx * wb, by + ny * wb],
    [bx - nx * wb, by - ny * wb], [ax - nx * wa, ay - ny * wa],
  ].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
}

function Definiciones({ id }) {
  return (
    <defs>
      <linearGradient id={`${id}-haz`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffd2bf" stopOpacity="0" />
        <stop offset="0.5" stopColor="#ffd2bf" stopOpacity="0.85" />
        <stop offset="1" stopColor="#ffd2bf" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff7a3d" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ff7a3d" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-halo`}>
        <stop offset="0" stopColor="#f05a24" stopOpacity="0.55" />
        <stop offset="1" stopColor="#f05a24" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/* ---------------------------------------------------------------- Holograma */

const BARRAS = [34, 52, 28, 60, 44, 66, 40];

export function EscenaHolograma() {
  return (
    <svg className="escena" viewBox="0 0 640 360" aria-hidden="true" focusable="false">
      <Definiciones id="esc-h" />
      <clipPath id="esc-h-cuerpo">{BASE}</clipPath>

      <ellipse cx="440" cy="300" rx="190" ry="44" fill="url(#esc-h-halo)" className="esc-latir" />

      {/* Plataforma con anillos que se expanden. */}
      <g className="esc-plataforma">
        <ellipse cx="440" cy="312" rx="98" ry="17" className="esc-trazo" />
        <ellipse cx="440" cy="312" rx="64" ry="11" className="esc-trazo esc-tenue" />
        <ellipse cx="440" cy="312" rx="98" ry="17" className="esc-onda" />
        <ellipse cx="440" cy="312" rx="98" ry="17" className="esc-onda esc-retraso" />
      </g>

      {/* Líneas de datos hacia el cuerpo. */}
      <g className="esc-enlaces">
        <path d="M 226 84 C 300 84 340 96 408 100" />
        <path d="M 226 198 C 300 200 350 190 410 188" />
        <path d="M 354 146 C 380 140 396 128 414 122" />
        <circle cx="408" cy="100" r="3.5" /><circle cx="410" cy="188" r="3.5" /><circle cx="414" cy="122" r="3.5" />
      </g>

      {/* Cuerpo holográfico. */}
      <g className="esc-flotar-suave">
        <g transform="translate(376 44) scale(0.64)">
        <g className="esc-cuerpo">{BASE}</g>
        <g className="esc-zona" style={{ '--d': '0s' }}>{FORMAS.pecho}</g>
        <g className="esc-zona" style={{ '--d': '0.5s' }}>{FORMAS.hombros}</g>
        <g className="esc-zona" style={{ '--d': '1s' }}>{FORMAS.abdomen}</g>
        <g className="esc-zona" style={{ '--d': '1.5s' }}>{FORMAS.cuadriceps}</g>
        <g clipPath="url(#esc-h-cuerpo)">
          <rect className="esc-barrido-cuerpo" x="0" y="0" width="200" height="46" fill="url(#esc-h-haz)" />
        </g>
        </g>
      </g>

      {/* Panel 1: línea que se dibuja. */}
      <g className="esc-flotar">
        <rect className="esc-panel" x="36" y="36" width="190" height="96" rx="12" />
        <path className="esc-area" d="M 52 112 L 52 96 C 78 88 92 70 118 76 C 144 82 156 58 176 62 C 192 66 200 54 210 52 L 210 112 Z" fill="url(#esc-h-area)" />
        <path className="esc-linea-datos" pathLength="1" d="M 52 96 C 78 88 92 70 118 76 C 144 82 156 58 176 62 C 192 66 200 54 210 52" />
        <rect className="esc-cabecera" x="52" y="46" width="54" height="5" rx="2.5" />
      </g>

      {/* Panel 2: barras que suben y bajan. */}
      <g className="esc-flotar esc-retraso-2">
        <rect className="esc-panel" x="36" y="150" width="190" height="96" rx="12" />
        <rect className="esc-cabecera" x="52" y="160" width="40" height="5" rx="2.5" />
        {BARRAS.map((alto, i) => (
          <rect
            key={alto + i}
            className="esc-barra"
            x={54 + i * 23}
            y={236 - alto}
            width="14"
            height={alto}
            rx="4"
            style={{ '--d': `${i * 0.22}s` }}
          />
        ))}
      </g>

      {/* Panel 3: indicador circular. */}
      <g className="esc-flotar esc-retraso-3">
        <rect className="esc-panel" x="244" y="90" width="110" height="110" rx="14" />
        <circle className="esc-pista" cx="299" cy="145" r="30" />
        <circle className="esc-progreso" cx="299" cy="145" r="30" pathLength="100" transform="rotate(-90 299 145)" />
        <circle className="esc-nucleo" cx="299" cy="145" r="6" />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------------------- Corredor */

const P = {
  cuello: [362, 114], hombroA: [356, 134], hombroB: [340, 136], cadera: [322, 208],
  codoA: [400, 160], manoA: [414, 128], codoB: [304, 166], manoB: [274, 146],
  rodillaA: [388, 232], pieA: [372, 290], puntaA: [394, 294],
  rodillaB: [280, 258], pieB: [230, 278], puntaB: [220, 292],
};

const CABEZA = Array.from({ length: 7 }, (_, i) => {
  const a = (Math.PI * 2 * i) / 7 - 0.4;
  return `${(372 + Math.cos(a) * 21).toFixed(1)},${(92 + Math.sin(a) * 23).toFixed(1)}`;
}).join(' ');

const TORSO = '344,126 372,140 360,178 338,214 306,204 322,150';
const FACETAS = [
  [[344, 126], [360, 178]], [[372, 140], [338, 214]], [[322, 150], [360, 178]],
  [[306, 204], [360, 178]], [[344, 126], [322, 150]], [[362, 114], [372, 140]],
];
const NODOS = [
  P.cuello, P.hombroA, P.hombroB, P.cadera, P.codoA, P.manoA, P.codoB, P.manoB,
  P.rodillaA, P.pieA, P.rodillaB, P.pieB, [372, 140], [360, 178], [306, 204], [322, 150],
];

const PARTICULAS = Array.from({ length: 34 }, (_, i) => ({
  x: 150 + semilla(i + 1) * 190,
  y: 90 + semilla(i + 41) * 215,
  r: 1 + semilla(i + 81) * 2.2,
  dx: -(70 + semilla(i + 121) * 110),
  dy: (semilla(i + 161) - 0.5) * 50,
  d: semilla(i + 201) * 3.4,
  t: 2.4 + semilla(i + 241) * 2.2,
}));

export function EscenaCorredor() {
  const pivote = (p) => ({ transformOrigin: `${p[0]}px ${p[1]}px` });
  return (
    <svg className="escena" viewBox="0 0 640 360" aria-hidden="true" focusable="false">
      <Definiciones id="esc-c" />
      <ellipse cx="320" cy="170" rx="260" ry="150" fill="url(#esc-c-halo)" className="esc-latir" />

      {/* Líneas de velocidad. */}
      <g className="esc-velocidad">
        {[110, 150, 196, 240, 270].map((y, i) => (
          <line key={y} x1="60" y1={y} x2={150 + (i % 3) * 30} y2={y} style={{ '--d': `${i * 0.35}s` }} />
        ))}
      </g>

      {/* Partículas que se desprenden. */}
      <g className="esc-particulas">
        {PARTICULAS.map((p, i) => (
          <circle
            key={i}
            cx={p.x.toFixed(1)}
            cy={p.y.toFixed(1)}
            r={p.r.toFixed(1)}
            style={{ '--dx': `${p.dx.toFixed(0)}px`, '--dy': `${p.dy.toFixed(0)}px`, '--d': `${p.d.toFixed(2)}s`, '--t': `${p.t.toFixed(2)}s` }}
          />
        ))}
      </g>

      <g className="esc-rebote">
        {/* Pierna y brazo traseros. */}
        <g className="esc-miembro esc-b" style={pivote(P.cadera)}>
          <polygon className="esc-faceta" points={segmento(P.cadera, P.rodillaB, 15, 10)} />
          <g className="esc-miembro esc-b2" style={pivote(P.rodillaB)}>
            <polygon className="esc-faceta" points={segmento(P.rodillaB, P.pieB, 10, 6)} />
            <polygon className="esc-faceta esc-claro" points={`${P.pieB.join(',')} ${P.puntaB.join(',')} ${P.pieB[0] - 20},${P.pieB[1] + 12}`} />
          </g>
        </g>
        <g className="esc-miembro esc-a" style={pivote(P.hombroB)}>
          <polygon className="esc-faceta" points={segmento(P.hombroB, P.codoB, 9, 7)} />
          <g className="esc-miembro esc-a2" style={pivote(P.codoB)}>
            <polygon className="esc-faceta" points={segmento(P.codoB, P.manoB, 7, 5)} />
          </g>
        </g>

        {/* Torso y cabeza. */}
        <polygon className="esc-faceta" points={TORSO} />
        {FACETAS.map(([a, b], i) => (
          <line key={i} className="esc-arista" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        ))}
        <polygon className="esc-faceta esc-claro" points={CABEZA} />
        <polygon className="esc-faceta" points={segmento(P.cuello, [366, 130], 6, 8)} />

        {/* Pierna y brazo delanteros. */}
        <g className="esc-miembro esc-a" style={pivote(P.cadera)}>
          <polygon className="esc-faceta" points={segmento(P.cadera, P.rodillaA, 16, 11)} />
          <g className="esc-miembro esc-b2" style={pivote(P.rodillaA)}>
            <polygon className="esc-faceta" points={segmento(P.rodillaA, P.pieA, 11, 7)} />
            <polygon className="esc-faceta esc-claro" points={`${P.pieA.join(',')} ${P.puntaA.join(',')} ${P.pieA[0] + 2},${P.pieA[1] + 8}`} />
          </g>
        </g>
        <g className="esc-miembro esc-b" style={pivote(P.hombroA)}>
          <polygon className="esc-faceta" points={segmento(P.hombroA, P.codoA, 10, 7)} />
          <g className="esc-miembro esc-a2" style={pivote(P.codoA)}>
            <polygon className="esc-faceta" points={segmento(P.codoA, P.manoA, 7, 6)} />
          </g>
        </g>

        {NODOS.map((n, i) => (
          <circle key={i} className="esc-nodo" cx={n[0]} cy={n[1]} r="3" style={{ '--d': `${(i * 0.23).toFixed(2)}s` }} />
        ))}
      </g>

      {/* Suelo luminoso. */}
      <ellipse cx="320" cy="304" rx="250" ry="10" fill="url(#esc-c-halo)" className="esc-latir" />
      <line className="esc-suelo" x1="60" y1="304" x2="580" y2="304" />
    </svg>
  );
}

/* ------------------------------------------------------------------- Rostro */

const VERTICALES = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
const HORIZONTALES = [76, 100, 124, 148, 172, 196, 220, 244];
const PUNTOS = [
  [292, 142], [348, 142], [276, 142], [308, 142], [332, 142], [364, 142], [320, 150], [312, 186],
  [328, 186], [320, 192], [298, 214], [342, 214], [320, 222], [320, 232], [262, 120], [378, 120],
  [270, 200], [370, 200], [284, 234], [356, 234], [320, 76], [250, 150], [390, 150], [300, 120], [340, 120],
];

export function EscenaRostro() {
  return (
    <svg className="escena" viewBox="0 0 640 360" aria-hidden="true" focusable="false">
      <Definiciones id="esc-r" />
      <clipPath id="esc-r-cabeza"><ellipse cx="320" cy="160" rx="74" ry="96" /></clipPath>

      <ellipse cx="320" cy="170" rx="250" ry="150" fill="url(#esc-r-halo)" className="esc-latir" />

      {/* Líneas de medición a la izquierda. */}
      <g className="esc-medidas">
        {[110, 140, 170, 200].map((y, i) => (
          <g key={y} style={{ '--d': `${i * 0.4}s` }}>
            <line x1={150 - (i % 2) * 20} y1={y} x2="244" y2={y} />
            <circle cx={150 - (i % 2) * 20} cy={y} r="3" />
          </g>
        ))}
      </g>

      <g className="esc-flotar-suave">
        {/* Cuello y hombros. */}
        <path className="esc-trazo esc-tenue" d="M 294 250 L 294 292 M 346 250 L 346 292 M 214 330 Q 292 296 294 286 M 426 330 Q 348 296 346 286" fill="none" />

        {/* Cabeza de malla. */}
        <ellipse className="esc-cara" cx="320" cy="160" rx="74" ry="96" />
        <g clipPath="url(#esc-r-cabeza)" className="esc-malla">
          {VERTICALES.map((dx) => (
            <path key={dx} d={`M ${320 + dx * 1.5} 64 Q ${320 + dx * 1.9} 160 ${320 + dx * 1.5} 256`} />
          ))}
          {HORIZONTALES.map((y) => (
            <path key={y} d={`M 240 ${y} Q 320 ${y + 16} 400 ${y}`} />
          ))}
          <rect className="esc-barrido-rostro" x="236" y="60" width="168" height="40" fill="url(#esc-r-haz)" />
        </g>

        {/* Facciones. */}
        <g className="esc-rasgos">
          <ellipse cx="292" cy="142" rx="14" ry="6" /><ellipse cx="348" cy="142" rx="14" ry="6" />
          <path d="M 276 126 Q 292 118 308 126 M 332 126 Q 348 118 364 126" />
          <path d="M 320 150 L 312 186 Q 320 194 328 186" />
          <path d="M 298 214 Q 320 228 342 214" />
        </g>
        <circle className="esc-iris" cx="292" cy="142" r="4" /><circle className="esc-iris" cx="348" cy="142" r="4" />

        {PUNTOS.map(([x, y], i) => (
          <circle key={i} className="esc-nodo" cx={x} cy={y} r="2.6" style={{ '--d': `${(i * 0.17).toFixed(2)}s` }} />
        ))}

        {/* Marco de detección. */}
        <g className="esc-esquinas">
          <path d="M 226 80 V 58 H 248 M 414 80 V 58 H 392 M 226 242 V 264 H 248 M 414 242 V 264 H 392" />
        </g>
      </g>

      {/* Cristal flotante. */}
      <rect className="esc-cristal esc-flotar" x="372" y="40" width="150" height="250" rx="22" />

      {/* Base. */}
      <rect className="esc-base" x="196" y="320" width="248" height="14" rx="7" />
      <ellipse cx="320" cy="327" rx="150" ry="9" fill="url(#esc-r-halo)" className="esc-latir" />
    </svg>
  );
}

export const ESCENAS = {
  holograma: EscenaHolograma,
  corredor: EscenaCorredor,
  rostro: EscenaRostro,
};
