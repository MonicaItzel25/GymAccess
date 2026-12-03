// components/CuerpoZonas.jsx
// Figura humana (frente y espalda) que resalta las zonas que trabaja la rutina
// activa del cliente. Las zonas salen del grupo muscular de cada ejercicio de la
// rutina: no se inventa nada. Es seguimiento deportivo, no diagnóstico médico.

import { useState } from 'react';

/** Zonas del mapa: etiqueta, vista y punto de anclaje de la marca. */
const ZONAS = {
  hombros: { etiqueta: 'Hombros', vistas: ['frente', 'espalda'], ancla: [60, 86] },
  pecho: { etiqueta: 'Pecho', vistas: ['frente'], ancla: [100, 108] },
  biceps: { etiqueta: 'Bíceps', vistas: ['frente'], ancla: [48, 120] },
  triceps: { etiqueta: 'Tríceps', vistas: ['espalda'], ancla: [48, 120] },
  antebrazos: { etiqueta: 'Antebrazos', vistas: ['frente', 'espalda'], ancla: [38, 186] },
  abdomen: { etiqueta: 'Abdomen', vistas: ['frente'], ancla: [100, 162] },
  cuadriceps: { etiqueta: 'Cuádriceps', vistas: ['frente'], ancla: [84, 252] },
  pantorrillas: { etiqueta: 'Pantorrillas', vistas: ['frente', 'espalda'], ancla: [84, 358] },
  trapecio: { etiqueta: 'Trapecio', vistas: ['espalda'], ancla: [100, 84] },
  dorsales: { etiqueta: 'Dorsales', vistas: ['espalda'], ancla: [100, 128] },
  lumbar: { etiqueta: 'Lumbar', vistas: ['espalda'], ancla: [100, 172] },
  gluteos: { etiqueta: 'Glúteos', vistas: ['espalda'], ancla: [100, 206] },
  isquiotibiales: { etiqueta: 'Isquiotibiales', vistas: ['espalda'], ancla: [84, 262] },
};
const TODAS = Object.keys(ZONAS);

/** Reglas para convertir el texto libre del grupo muscular en zonas. */
const REGLAS = [
  [/pecho|pectoral/, ['pecho']],
  [/hombro|deltoid/, ['hombros']],
  [/bicep/, ['biceps']],
  [/tricep/, ['triceps']],
  [/antebrazo/, ['antebrazos']],
  [/brazo/, ['biceps', 'triceps', 'antebrazos']],
  [/abdom|\bcore\b|\babs\b|oblicu/, ['abdomen']],
  [/trapecio/, ['trapecio']],
  [/dorsal|espalda|\bremo\b/, ['dorsales', 'trapecio']],
  [/lumbar/, ['lumbar']],
  [/gluteo|cadera/, ['gluteos']],
  [/cuadricep|muslo|pierna/, ['cuadriceps', 'isquiotibiales']],
  [/isquio|femoral/, ['isquiotibiales']],
  [/pantorrilla|gemelo|soleo/, ['pantorrillas']],
];
const REGLA_GENERAL = /general|completo|full|cuerpo/;

const normalizar = (texto) => String(texto ?? '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/**
 * Cuenta cuántos ejercicios trabajan cada zona. `sinZona` reúne los grupos que
 * el mapa no reconoce (por ejemplo «Cardio») y `general` indica cuerpo completo.
 */
export function zonasDeEjercicios(ejercicios) {
  const conteo = {};
  const sinZona = new Set();
  let general = 0;
  for (const ejercicio of ejercicios ?? []) {
    const grupo = normalizar(ejercicio.grupo_muscular);
    if (!grupo) continue;
    const zonas = new Set(REGLAS.filter(([regla]) => regla.test(grupo)).flatMap(([, ids]) => ids));
    if (zonas.size > 0) {
      for (const id of zonas) conteo[id] = (conteo[id] ?? 0) + 1;
    } else if (REGLA_GENERAL.test(grupo)) {
      general += 1;
    } else {
      sinZona.add(String(ejercicio.grupo_muscular).trim());
    }
  }
  return { conteo, general, sinZona: [...sinZona] };
}

/** Intensidad visual 1 a 3 según los ejercicios que trabajan la zona. */
const nivelDe = (cantidad) => Math.min(3, Math.max(1, cantidad));

/** Formas del cuerpo: base y zonas de cada vista. Coordenadas de un lienzo 200 x 420. */
export const BASE = (
  <>
    <ellipse cx="100" cy="34" rx="19" ry="23" />
    <rect x="92" y="54" width="16" height="18" rx="6" />
    <path d="M 64 76 Q 100 68 136 76 L 128 196 Q 100 206 72 196 Z" />
    <rect x="36" y="80" width="24" height="70" rx="12" transform="rotate(8 48 115)" />
    <rect x="140" y="80" width="24" height="70" rx="12" transform="rotate(-8 152 115)" />
    <rect x="28" y="150" width="20" height="70" rx="10" transform="rotate(6 38 185)" />
    <rect x="152" y="150" width="20" height="70" rx="10" transform="rotate(-6 162 185)" />
    <rect x="68" y="196" width="32" height="110" rx="16" />
    <rect x="100" y="196" width="32" height="110" rx="16" />
    <rect x="70" y="310" width="26" height="96" rx="13" />
    <rect x="104" y="310" width="26" height="96" rx="13" />
  </>
);

export const FORMAS = {
  hombros: (
    <>
      <ellipse cx="60" cy="86" rx="17" ry="13" />
      <ellipse cx="140" cy="86" rx="17" ry="13" />
    </>
  ),
  pecho: (
    <>
      <ellipse cx="84" cy="108" rx="19" ry="15" />
      <ellipse cx="116" cy="108" rx="19" ry="15" />
    </>
  ),
  biceps: (
    <>
      <rect x="39" y="98" width="18" height="48" rx="9" transform="rotate(8 48 115)" />
      <rect x="143" y="98" width="18" height="48" rx="9" transform="rotate(-8 152 115)" />
    </>
  ),
  triceps: (
    <>
      <rect x="39" y="98" width="18" height="48" rx="9" transform="rotate(8 48 115)" />
      <rect x="143" y="98" width="18" height="48" rx="9" transform="rotate(-8 152 115)" />
    </>
  ),
  antebrazos: (
    <>
      <rect x="31" y="154" width="14" height="60" rx="7" transform="rotate(6 38 185)" />
      <rect x="155" y="154" width="14" height="60" rx="7" transform="rotate(-6 162 185)" />
    </>
  ),
  abdomen: <rect x="82" y="134" width="36" height="56" rx="12" />,
  cuadriceps: (
    <>
      <rect x="72" y="208" width="24" height="90" rx="12" />
      <rect x="104" y="208" width="24" height="90" rx="12" />
    </>
  ),
  pantorrillas: (
    <>
      <rect x="73" y="318" width="20" height="80" rx="10" />
      <rect x="107" y="318" width="20" height="80" rx="10" />
    </>
  ),
  trapecio: <path d="M 76 74 Q 100 62 124 74 L 118 102 Q 100 110 82 102 Z" />,
  dorsales: <path d="M 70 104 Q 100 116 130 104 L 126 152 Q 100 162 74 152 Z" />,
  lumbar: <rect x="84" y="154" width="32" height="38" rx="10" />,
  gluteos: (
    <>
      <ellipse cx="85" cy="208" rx="17" ry="16" />
      <ellipse cx="115" cy="208" rx="17" ry="16" />
    </>
  ),
  isquiotibiales: (
    <>
      <rect x="72" y="228" width="24" height="70" rx="12" />
      <rect x="104" y="228" width="24" height="70" rx="12" />
    </>
  ),
};

function Figura({ vista, niveles, activa, marcas, indices }) {
  return (
    <svg viewBox="0 0 200 420" className="cuerpo-svg" aria-hidden="true" focusable="false">
      <g className="cuerpo-base">{BASE}</g>
      {TODAS.filter((id) => ZONAS[id].vistas.includes(vista) && niveles[id]).map((id) => (
        <g
          key={id}
          className={`zona nivel-${niveles[id]}${activa === id ? ' resaltada' : ''}${activa && activa !== id ? ' atenuada' : ''}`}
          style={{ '--i': indices[id] }}
        >
          {FORMAS[id]}
        </g>
      ))}
      {marcas.filter((id) => ZONAS[id].vistas[0] === vista).map((id) => (
        <g key={`marca-${id}`} className="cuerpo-marca" transform={`translate(${ZONAS[id].ancla[0]} ${ZONAS[id].ancla[1]})`}>
          <circle r="11" className="marca-onda" />
          <circle r="7" className="marca-aro" />
          <circle r="2.6" className="marca-punto" />
        </g>
      ))}
      <rect className="cuerpo-barrido" x="0" y="0" width="200" height="3" />
    </svg>
  );
}

export default function CuerpoZonas({ rutina }) {
  const [activa, setActiva] = useState(null);
  const ejercicios = rutina?.ejercicios ?? [];
  const { conteo, general, sinZona } = zonasDeEjercicios(ejercicios);

  // Cuerpo completo ilumina suavemente todo lo que no tiene ejercicios propios.
  const niveles = {};
  if (general > 0) for (const id of TODAS) niveles[id] = 1;
  for (const [id, cantidad] of Object.entries(conteo)) niveles[id] = nivelDe(cantidad);

  const ordenadas = Object.entries(conteo).sort((a, b) => b[1] - a[1]);
  const marcas = ordenadas.slice(0, 3).map(([id]) => id);
  const indices = Object.fromEntries(TODAS.map((id, i) => [id, i]));
  const hayZonas = Object.keys(niveles).length > 0;

  return (
    <figure className="cuerpo-zonas">
      <div className="cuerpo-figuras">
        {['frente', 'espalda'].map((vista) => (
          <div key={vista} className="cuerpo-vista">
            <Figura vista={vista} niveles={niveles} activa={activa} marcas={marcas} indices={indices} />
            <span>{vista === 'frente' ? 'Frente' : 'Espalda'}</span>
          </div>
        ))}
      </div>

      {hayZonas ? (
        <ul className="cuerpo-leyenda" aria-label="Zonas que trabaja la rutina activa">
          {general > 0 && (
            <li className="leyenda-general">{`Cuerpo completo · ${general} ${general === 1 ? 'ejercicio' : 'ejercicios'}`}</li>
          )}
          {ordenadas.map(([id, cantidad]) => (
            <li
              key={id}
              className={`nivel-${nivelDe(cantidad)}${activa === id ? ' activa' : ''}`}
              onMouseEnter={() => setActiva(id)}
              onMouseLeave={() => setActiva(null)}
            >
              <span className="leyenda-marca" aria-hidden="true" />
              {ZONAS[id].etiqueta}
              <b>{`${cantidad} ${cantidad === 1 ? 'ejercicio' : 'ejercicios'}`}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel-vacio cuerpo-vacio">
          {rutina
            ? 'La rutina activa aún no indica grupos musculares.'
            : 'Sin rutina activa: no hay zonas por trabajar.'}
        </p>
      )}

      {sinZona.length > 0 && (
        <p className="cuerpo-aparte">{`Sin zona en el mapa: ${sinZona.join(', ')}`}</p>
      )}
      <figcaption>
        {rutina?.nombre ? `Rutina activa: ${rutina.nombre}` : 'Zonas de la rutina activa del cliente'}
      </figcaption>
    </figure>
  );
}
