// components/HistorialRutina.jsx
// Historial de versiones de una rutina (FR-015), solo lectura: lista las
// versiones y muestra la composición guardada en la que se elija. Los permisos
// los valida el backend. ES Modules (JSX).

import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';

const ORIGINS = {
  creacion: 'Creación',
  modificacion: 'Modificación',
  migracion: 'Estado inicial registrado',
};

const formatDate = (value) => new Date(value).toLocaleDateString('es-MX');
const orDash = (value) => (value === null || value === undefined || value === '' ? '—' : value);

export default function HistorialRutina({ routine, onClose }) {
  const [versions, setVersions] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  useEffect(() => {
    let current = true;
    setVersions(null);
    setSelected(null);
    setError('');
    latest.current += 1;
    api.listarVersionesRutina(routine.id_rutina)
      .then((data) => { if (current) setVersions(data); })
      .catch((e) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [routine.id_rutina]);

  /** Solo se muestra la respuesta de la última versión pedida. */
  async function showVersion(number) {
    const turn = ++latest.current;
    setError('');
    try {
      const data = await api.obtenerVersionRutina(routine.id_rutina, number);
      if (turn === latest.current) setSelected(data);
    } catch (e) {
      if (turn === latest.current) setError(e.message);
    }
  }

  return (
    <section className="tarjeta" aria-label="Historial de la rutina">
      <h2>{`Historial de «${routine.nombre}»`}</h2>
      <button type="button" onClick={onClose}>Cerrar historial</button>
      {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
      {!versions && !error && <p>Cargando historial…</p>}
      {versions && (
        <div className="tabla-desplazable">
          <table className="tabla">
            <thead>
              <tr>
                <th>Versión</th>
                <th>Fecha</th>
                <th>Nombre</th>
                <th>Motivo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {versions.length === 0 && (
                <tr><td colSpan={5}>Esta rutina no tiene versiones registradas.</td></tr>
              )}
              {versions.map((version) => (
                <tr key={version.numero_version}>
                  <td>{version.numero_version}</td>
                  <td>{formatDate(version.fecha_version)}</td>
                  <td>{version.nombre}</td>
                  <td>{ORIGINS[version.origen] ?? version.origen}</td>
                  <td>
                    <button type="button" onClick={() => showVersion(version.numero_version)}>
                      {`Ver versión ${version.numero_version}`}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && (
        <>
          <h3>{`Versión ${selected.numero_version}: ${selected.nombre}`}</h3>
          <div className="tabla-desplazable">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Ejercicio</th>
                  <th>Series</th>
                  <th>Repeticiones</th>
                  <th>Peso (kg)</th>
                  <th>Descanso (s)</th>
                  <th>Instrucciones</th>
                </tr>
              </thead>
              <tbody>
                {selected.ejercicios.map((exercise) => (
                  <tr key={exercise.id_rutina_ejercicio}>
                    <td>{exercise.orden}</td>
                    <td>{exercise.nombre}</td>
                    <td>{exercise.series}</td>
                    <td>{exercise.repeticiones}</td>
                    <td>{orDash(exercise.peso_recomendado)}</td>
                    <td>{orDash(exercise.descanso_segundos)}</td>
                    <td>{orDash(exercise.instrucciones)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
