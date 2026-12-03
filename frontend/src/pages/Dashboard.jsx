// pages/Dashboard.jsx
// Dashboard administrativo (US-S3-06, FR-025 a FR-029): indicadores agregados
// con datos reales, filtrables por periodo. No enlaza a información individual
// de rutinas ni de progresos (Q4) y no sustituye a la pantalla de inicio. El
// backend valida el rol y el periodo. ES Modules (JSX).

import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import ValorAnimado from '../components/ValorAnimado';
import { porcentaje } from '../components/PanelProgreso';
import { AnillosIndicadores, BarraSegmentada, BarrasCategorias } from '../components/GraficosDashboard';

const money = (value) =>
  `$${Number(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Grupos del contrato §8 con las etiquetas que ve el administrador. */
const GROUPS = [
  { key: 'clientes', title: 'Clientes', items: [
    ['totales', 'Totales'], ['activos', 'Activos'], ['nuevos', 'Nuevos en el periodo'],
  ] },
  { key: 'membresias', title: 'Membresías', items: [
    ['vigentes', 'Vigentes'], ['porVencer', 'Por vencer en 7 días'], ['vencidas', 'Vencidas o inactivas'],
  ] },
  { key: 'pagos', title: 'Pagos', items: [
    ['cantidad', 'Pagos del periodo'],
    ['ingresos', 'Ingresos del periodo', money],
    ['adeudosPendientes', 'Adeudo pendiente actual', money],
  ] },
  { key: 'accesos', title: 'Accesos del periodo', items: [
    ['intentos', 'Intentos'], ['autorizados', 'Autorizados'], ['rechazados', 'Rechazados'],
  ] },
  { key: 'entrenamiento', title: 'Entrenamiento', items: [
    ['entrenadoresActivos', 'Entrenadores activos'],
    ['rutinasActivas', 'Rutinas activas'],
    ['clientesSinRutinaActiva', 'Clientes sin rutina activa'],
    ['objetivosActivos', 'Objetivos activos'],
    ['progresosEnPeriodo', 'Registros de progreso del periodo'],
  ] },
];

const VERDE = '#34d399';
const AMBAR = '#fbbf24';
const ROJO = '#ef4444';
const NARANJA = '#f05a24';
const AZUL = '#60a5fa';

/** Barra segmentada de apoyo visual de cada grupo (solo cifras reales). */
const SEGMENTOS = {
  clientes: (d) => ({
    etiqueta: 'Clientes activos e inactivos',
    segmentos: [
      { etiqueta: 'Activos', valor: d.activos, color: NARANJA },
      { etiqueta: 'Inactivos', valor: Math.max(0, d.totales - d.activos), color: '#4b5563' },
    ],
  }),
  membresias: (d) => ({
    etiqueta: 'Estado de las membresías',
    segmentos: [
      { etiqueta: 'Vigentes', valor: d.vigentes, color: VERDE },
      { etiqueta: 'Por vencer', valor: d.porVencer, color: AMBAR },
      { etiqueta: 'Vencidas', valor: d.vencidas, color: ROJO },
    ],
  }),
  accesos: (d) => ({
    etiqueta: 'Resultado de los intentos de acceso',
    segmentos: [
      { etiqueta: 'Autorizados', valor: d.autorizados, color: VERDE },
      { etiqueta: 'Rechazados', valor: d.rechazados, color: ROJO },
    ],
  }),
};

const isValid = (data) =>
  Boolean(data?.periodo) &&
  GROUPS.every((group) => data[group.key]) &&
  Array.isArray(data.entrenamiento.cargaPorEntrenador);

/** Cifras destacadas y anillos, calculados con los datos reales del periodo. */
function construirResumen(data) {
  const { clientes, membresias, pagos, accesos, entrenamiento } = data;
  const conRutina = Math.max(0, clientes.activos - entrenamiento.clientesSinRutinaActiva);
  const baseMembresias = membresias.vigentes + membresias.vencidas;
  return {
    kpis: [
      {
        titulo: 'Clientes activos', valor: String(clientes.activos),
        chip: `${porcentaje(clientes.activos, clientes.totales)}% del total`,
      },
      {
        titulo: 'Ingresos del periodo', valor: money(pagos.ingresos),
        chip: `${pagos.cantidad} ${pagos.cantidad === 1 ? 'pago' : 'pagos'}`,
      },
      {
        titulo: 'Intentos de acceso', valor: String(accesos.intentos),
        chip: `${porcentaje(accesos.autorizados, accesos.intentos)}% autorizados`,
      },
      {
        titulo: 'Membresías vigentes', valor: String(membresias.vigentes),
        chip: `${membresias.porVencer} por vencer`,
      },
    ],
    anillos: [
      {
        etiqueta: 'Clientes activos', color: NARANJA,
        detalle: `${clientes.activos} de ${clientes.totales}`,
        porcentaje: porcentaje(clientes.activos, clientes.totales),
      },
      {
        etiqueta: 'Accesos autorizados', color: AMBAR,
        detalle: `${accesos.autorizados} de ${accesos.intentos}`,
        porcentaje: porcentaje(accesos.autorizados, accesos.intentos),
      },
      {
        etiqueta: 'Membresías vigentes', color: VERDE,
        detalle: `${membresias.vigentes} de ${baseMembresias}`,
        porcentaje: porcentaje(membresias.vigentes, baseMembresias),
      },
      {
        etiqueta: 'Clientes con rutina', color: AZUL,
        detalle: `${conRutina} de ${clientes.activos}`,
        porcentaje: porcentaje(conRutina, clientes.activos),
      },
    ],
  };
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState({ desde: '', hasta: '' });
  const [applied, setApplied] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (period) => {
    setApplied(period);
    setLoading(true);
    setError('');
    try {
      const result = await api.obtenerDashboard(period);
      if (!isValid(result)) throw new Error('La respuesta del servidor no es válida');
      setData(result);
      setFilter(result.periodo);
    } catch (e) {
      // Sin cifras anteriores: podrían confundirse con las del periodo pedido.
      setData(null);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load({});
  }, [load]);

  function submit(event) {
    event.preventDefault();
    load({ ...filter });
  }

  const change = (field, value) => setFilter((current) => ({ ...current, [field]: value }));

  const resumen = data && !loading ? construirResumen(data) : null;

  return (
    <div className="dashboard-reporte">
      <section className="tarjeta dash-cabecera">
        <h1>Dashboard administrativo</h1>
        <form onSubmit={submit} className="dash-filtro">
          <div className="fila dash-fechas">
            <div className="campo">
              <label className="etiqueta" htmlFor="dash-desde">Desde</label>
              <input id="dash-desde" type="date" value={filter.desde}
                onChange={(e) => change('desde', e.target.value)} />
            </div>
            <div className="campo">
              <label className="etiqueta" htmlFor="dash-hasta">Hasta</label>
              <input id="dash-hasta" type="date" value={filter.hasta}
                onChange={(e) => change('hasta', e.target.value)} />
            </div>
          </div>
          <button type="submit" disabled={loading}>Aplicar periodo</button>
        </form>
        {loading && <p>Cargando indicadores…</p>}
        {error && (
          <div className="mensaje mensaje-error" role="alert">
            <span>No se pudieron cargar los indicadores: {error}</span>{' '}
            <button type="button" onClick={() => load(applied)}>Reintentar</button>
          </div>
        )}
        {data && !loading && (
          <>
            <p>{`Periodo mostrado: ${data.periodo.desde} a ${data.periodo.hasta}`}</p>
            <p>Las membresías, el adeudo y los estados de entrenamiento muestran la situación de hoy.</p>
          </>
        )}
      </section>

      {resumen && (
        <>
          <section className="dash-resumen" aria-label="Resumen del periodo">
            {resumen.kpis.map((kpi, i) => (
              <article className={`tarjeta dash-kpi${i === 0 ? ' destacada' : ''}`} key={kpi.titulo}>
                <h2>{kpi.titulo}</h2>
                <p className="valor"><ValorAnimado valor={kpi.valor} /></p>
                <span className="dash-chip">{kpi.chip}</span>
              </article>
            ))}
          </section>

          <div className="dash-fila">
            <AnillosIndicadores titulo="Indicadores clave" items={resumen.anillos} />
            <section className="tarjeta panel-inicio" aria-label="Carga de trabajo">
              <header>
                <h2>Carga de trabajo</h2>
              </header>
              {data.entrenamiento.cargaPorEntrenador.length === 0 ? (
                <p className="panel-vacio">Sin entrenadores para graficar.</p>
              ) : (
                <BarrasCategorias
                  titulo="Clientes asignados por entrenador"
                  items={data.entrenamiento.cargaPorEntrenador.map((t) => ({
                    clave: t.id_entrenador, etiqueta: t.nombre, valor: t.clientes,
                  }))}
                />
              )}
            </section>
          </div>
        </>
      )}

      {data && !loading && (
        <div className="dash-grupos">
          {GROUPS.map((group) => (
            <section className={`tarjeta dash-grupo dash-grupo-${group.key}`} key={group.key} aria-labelledby={`dash-${group.key}`}>
              <h2 id={`dash-${group.key}`}>{group.title}</h2>
              {SEGMENTOS[group.key] && <BarraSegmentada {...SEGMENTOS[group.key](data[group.key])} />}
              <div className="rejilla-estadisticas">
                {group.items.map(([field, label, format]) => (
                  <article className="tarjeta estadistica" key={field}>
                    <h2>{label}</h2>
                    <p className="valor">{format ? format(data[group.key][field]) : data[group.key][field]}</p>
                  </article>
                ))}
              </div>
              {group.key === 'entrenamiento' && (
                data.entrenamiento.cargaPorEntrenador.length === 0 ? (
                  <p>No hay entrenadores registrados.</p>
                ) : (
                  <div className="tabla-desplazable">
                    <table className="tabla" aria-label="Carga por entrenador">
                      <thead>
                        <tr>
                          <th>Entrenador</th>
                          <th>Clientes asignados</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.entrenamiento.cargaPorEntrenador.map((trainer) => (
                          <tr key={trainer.id_entrenador}>
                            <td>{trainer.nombre}</td>
                            <td>{trainer.clientes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
