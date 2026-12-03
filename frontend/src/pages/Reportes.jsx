// pages/Reportes.jsx
// Reportes financieros y operativos con exportación a Word (Sprint 4,
// US-S4-05 a US-S4-07). La descarga usa los mismos filtros de la consulta.

import { useEffect, useState } from 'react';
import { api } from '../services/api';

const select = (name, label, values) => ({ name, label, type: 'select', values });
const catalog = (name, label, source) => ({ name, label, type: 'select', source });

const REPORTS = {
  pagos: {
    label: 'Pagos', path: 'financieros/pagos',
    // La descarga de pagos es una factura en PDF; los demás reportes siguen en Word.
    format: 'pdf',
    filters: [
      catalog('cliente', 'Cliente', 'clients'),
      { name: 'membresia', label: 'Número de membresía', type: 'number' },
      select('metodo_pago', 'Método de pago', ['efectivo', 'transferencia', 'tarjeta']),
      select('estado', 'Estado', ['pagado', 'pendiente', 'cancelado']),
    ],
  },
  adeudos: { label: 'Adeudos actuales', path: 'financieros/adeudos', noPeriod: true, filters: [] },
  clientes: {
    label: 'Clientes', path: 'operativos/clientes',
    filters: [
      { name: 'buscar', label: 'Nombre o apellido', type: 'search' },
      select('estado', 'Estado actual', ['activo', 'inactivo']),
    ],
  },
  membresias: {
    label: 'Membresías', path: 'operativos/membresias',
    filters: [
      catalog('tipo', 'Tipo de membresía', 'types'),
      select('estado', 'Estado actual', ['activa', 'vencida', 'suspendida', 'cancelada']),
    ],
  },
  accesos: {
    label: 'Accesos', path: 'operativos/accesos',
    filters: [
      catalog('cliente', 'Cliente', 'clients'),
      select('resultado', 'Resultado', ['autorizado', 'rechazado']),
    ],
  },
};

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** 'YYYY-MM-DD' local. */
function isoDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

function currentMonth() {
  const now = new Date();
  return { desde: isoDay(new Date(now.getFullYear(), now.getMonth(), 1)), hasta: isoDay(now) };
}

function cell(column, row) {
  const value = row[column.clave];
  if (value === null || value === undefined || value === '') return column.vacio;
  return column.formato === 'dinero' ? money.format(value) : String(value);
}

function Summary({ report }) {
  const items = [['Registros', report.resultados.length]];
  for (const [state, total] of Object.entries(report.totales_por_estado ?? {})) {
    items.push([capital(state), money.format(total)]);
  }
  if (!report.totales_por_estado) {
    for (const [name, groups] of Object.entries(report.conteos)) {
      if (name === 'total') continue;
      for (const [value, count] of Object.entries(groups)) items.push([capital(value), count]);
    }
  }
  return (
    <dl className="resumen-reporte">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Reportes() {
  const [kind, setKind] = useState('pagos');
  const [period, setPeriod] = useState(currentMonth);
  const [filters, setFilters] = useState({});
  const [options, setOptions] = useState({ clients: [], types: [] });
  const [report, setReport] = useState(null);
  const [query, setQuery] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.listarClientes(), api.listarTiposMembresia()])
      .then(([clients, types]) => setOptions({
        clients: clients.map((c) => [c.id_cliente, `${c.nombre} ${c.apellido}`]),
        types: types.map((t) => [t.id_tipo_membresia, t.nombre]),
      }))
      .catch((e) => setError(e.message));
  }, []);

  const definition = REPORTS[kind];

  /** Cambiar un criterio descarta el resultado, para no exportar otra cosa. */
  function discard() {
    setReport(null);
    setError('');
  }

  async function run(event) {
    event.preventDefault();
    discard();
    const current = { ...(definition.noPeriod ? {} : period), ...filters };
    setBusy('query');
    try {
      setReport(await api.obtenerReporte(definition.path, current));
      setQuery(current);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  }

  async function download() {
    setError('');
    setBusy('download');
    try {
      await api.descargarReporte(definition.path, query, definition.format ?? 'docx');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  }

  const field = (id, label, control) => (
    <div className="campo" key={id}>
      <label className="etiqueta" htmlFor={id}>{label}</label>
      {control}
    </div>
  );

  return (
    <section className="tarjeta">
      <h1>Reportes</h1>

      <form onSubmit={run}>
        <div className="filtros-reporte">
          {field('rep-tipo', 'Reporte', (
            <select
              id="rep-tipo"
              value={kind}
              onChange={(e) => { setKind(e.target.value); setFilters({}); discard(); }}
            >
              {Object.entries(REPORTS).map(([key, r]) => (
                <option key={key} value={key}>{r.label}</option>
              ))}
            </select>
          ))}
          {!definition.noPeriod && ['desde', 'hasta'].map((name) => field(
            `rep-${name}`, capital(name), (
              <input
                id={`rep-${name}`}
                type="date"
                required
                value={period[name]}
                onChange={(e) => { setPeriod({ ...period, [name]: e.target.value }); discard(); }}
              />
            )
          ))}
          {definition.filters.map((f) => {
            const props = {
              id: `rep-${f.name}`,
              value: filters[f.name] ?? '',
              onChange: (e) => { setFilters({ ...filters, [f.name]: e.target.value }); discard(); },
            };
            const values = f.source ? options[f.source] : f.values?.map((v) => [v, capital(v)]);
            return field(props.id, f.label, f.type === 'select' ? (
              <select {...props}>
                <option value="">Todos</option>
                {values.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            ) : (
              <input {...props} type={f.type} min={f.type === 'number' ? 1 : undefined} maxLength={100} />
            ));
          })}
        </div>
        {definition.noPeriod && (
          <p className="etiqueta">Saldo actual de cada membresía con adeudo; no es un histórico.</p>
        )}
        <div className="acciones-reporte">
          <button type="submit" disabled={busy !== ''}>
            {busy === 'query' ? 'Consultando…' : 'Consultar'}
          </button>
          {report && (
            <button type="button" className="secundario" onClick={download} disabled={busy !== ''}>
              {busy === 'download' ? 'Generando…' : (definition.format === 'pdf' ? 'Descargar PDF' : 'Descargar Word')}
            </button>
          )}
        </div>
      </form>

      {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}

      {report && (
        <>
          <h2>{report.titulo}</h2>
          <Summary report={report} />
          {report.resultados.length === 0 ? (
            <p>No hay resultados para los criterios seleccionados.</p>
          ) : (
            <div className="tabla-desplazable">
              <table className="tabla">
                <thead>
                  <tr>{report.columnas.map((c) => <th key={c.clave}>{c.titulo}</th>)}</tr>
                </thead>
                <tbody>
                  {report.resultados.map((row, index) => (
                    // El resultado se reemplaza completo en cada consulta.
                    <tr key={index}>
                      {report.columnas.map((c) => <td key={c.clave}>{cell(c, row)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
