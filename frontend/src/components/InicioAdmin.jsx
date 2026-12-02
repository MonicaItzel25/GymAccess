// components/InicioAdmin.jsx
// Inicio del administrador: bienvenida, indicadores, accesos por mes, últimos
// accesos y membresías próximas a vencer. Solo datos reales de la API.

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import MenuIcon from './MenuIcon';
import ValorAnimado from './ValorAnimado';

// Mismo umbral que el indicador «por vencer» del dashboard.
const DAYS_AHEAD = 7;
const MONTHS = 6;

const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });

/** 'YYYY-MM-DD' en la fecha local del navegador. */
function isoDay(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

function longDate(date) {
  const text = date.toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Accesos de los últimos meses, del más antiguo al actual. */
function monthlyAccesses(rows, now) {
  return Array.from({ length: MONTHS }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - (MONTHS - 1 - index), 1);
    const key = isoDay(month).slice(0, 7);
    return {
      key,
      label: month.toLocaleDateString('es-MX', { month: 'short' }).replace('.', ''),
      name: month.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }),
      count: rows.filter((row) => String(row.fecha).startsWith(key)).length,
    };
  });
}

function AccessChart({ months }) {
  const highest = Math.max(...months.map((m) => m.count));
  // Escala entera y par, para que la línea media también sea un número entero.
  const top = Math.max(2, highest + (highest % 2));
  return (
    <figure className="grafica-accesos">
      <div className="grafica-cuerpo">
        <div className="grafica-escala" aria-hidden="true">
          <span>{top}</span>
          <span>{top / 2}</span>
          <span>0</span>
        </div>
        <ul className="grafica-barras" aria-label="Accesos por mes">
          {months.map((m) => (
            <li key={m.key} title={`${m.name}: ${m.count} accesos`}>
              <div className="grafica-columna">
                <span className="grafica-barra" style={{ height: `${(m.count / top) * 100}%` }}>
                  {m.count > 0 && <b aria-hidden="true">{m.count}</b>}
                </span>
              </div>
              <span className="grafica-mes" aria-hidden="true">{m.label}</span>
              <span className="solo-lectores">{`${m.name}: ${m.count} accesos`}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption>Accesos registrados por mes</figcaption>
    </figure>
  );
}

function Panel({ title, to, link, className = '', children }) {
  return (
    <section className={`tarjeta panel-inicio ${className}`} aria-label={title}>
      <header>
        <h2>{title}</h2>
        {to && <Link to={to}>{link}</Link>}
      </header>
      {children}
    </section>
  );
}

export default function InicioAdmin({ nombre }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([
      api.obtenerDashboard(), api.listarAccesos(), api.listarMembresias(),
    ])
      .then(([dashboard, accesses, memberships]) => setData({ dashboard, accesses, memberships }))
      .catch((e) => setError(e.message || 'No se pudieron cargar las estadísticas'));
  }, []);

  useEffect(() => { load(); }, [load]);

  const now = new Date();
  const today = isoDay(now);

  let content = null;
  if (data) {
    const { dashboard, accesses, memberships } = data;
    const limit = isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS_AHEAD));
    const expiring = memberships
      .filter((m) => m.estado === 'activa' && m.fecha_fin >= today && m.fecha_fin <= limit)
      .sort((a, b) => a.fecha_fin.localeCompare(b.fecha_fin));
    const cards = [
      {
        title: 'Clientes activos', icon: 'users', value: dashboard.clientes.activos,
        detail: `${dashboard.clientes.totales} registrados`, to: '/clientes', link: 'Ver clientes',
      },
      {
        title: 'Membresías por vencer', icon: 'card', value: dashboard.membresias.porVencer,
        detail: `En los próximos ${DAYS_AHEAD} días`, to: '/membresias', link: 'Ver membresías',
      },
      {
        title: 'Ingresos del mes', icon: 'cash', value: money.format(dashboard.pagos.ingresos),
        detail: `Adeudos: ${money.format(dashboard.pagos.adeudosPendientes)}`,
        to: '/reportes', link: 'Ver reportes',
      },
      {
        title: 'Accesos de hoy', icon: 'list',
        value: accesses.filter((a) => String(a.fecha).startsWith(today)).length,
        detail: 'Intentos registrados', to: '/accesos', link: 'Ver accesos',
      },
    ];

    content = (
      <>
        <div className="indicadores-inicio">
          {cards.map((card) => (
            <article className="tarjeta indicador" key={card.title}>
              <span className="indicador-icono"><MenuIcon name={card.icon} /></span>
              <h2>{card.title}</h2>
              <p className="valor"><ValorAnimado valor={card.value} /></p>
              <p className="detalle">{card.detail}</p>
              <Link to={card.to}>{card.link}</Link>
            </article>
          ))}
        </div>

        <div className="paneles-inicio">
          <Panel title="Accesos de los últimos meses" className="panel-grafica">
            <AccessChart months={monthlyAccesses(accesses, now)} />
          </Panel>

          <div className="columna-inicio">
            <Panel title="Últimos accesos" to="/accesos" link="Ver todos">
              {accesses.length === 0 ? <p className="panel-vacio">Aún no hay accesos registrados.</p> : (
                <ul className="lista-inicio">
                  {accesses.slice(0, 4).map((a) => (
                    <li key={a.id_acceso}>
                      <div>
                        <strong>
                          {a.cliente_nombre
                            ? `${a.cliente_nombre} ${a.cliente_apellido}`
                            : 'No identificado'}
                        </strong>
                        <small>{`${String(a.fecha).slice(0, 10)} · ${a.hora}`}</small>
                      </div>
                      <span className={`estado-acceso estado-${a.resultado}`}>{a.resultado}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Membresías próximas a vencer" to="/membresias" link="Ver membresías">
              {expiring.length === 0 ? (
                <p className="panel-vacio">
                  {`No hay membresías por vencer en los próximos ${DAYS_AHEAD} días.`}
                </p>
              ) : (
                <ul className="lista-inicio">
                  {expiring.slice(0, 5).map((m) => (
                    <li key={m.id_membresia}>
                      <div>
                        <strong>{`${m.cliente_nombre} ${m.cliente_apellido}`}</strong>
                        <small>{m.tipo_nombre}</small>
                      </div>
                      <span className="fecha-vence">{`Vence ${m.fecha_fin}`}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="inicio-admin">
      <section className="tarjeta bienvenida">
        <h1>Hola, {nombre}</h1>
        <p className="subtitulo">{longDate(now)}</p>
      </section>

      {error && (
        <div className="mensaje mensaje-error" role="alert">
          <span>{error}</span>{' '}
          <button type="button" className="secundario" onClick={load}>Reintentar</button>
        </div>
      )}
      {!data && !error && <p className="etiqueta" role="status">Cargando estadísticas…</p>}
      {!error && content}
    </div>
  );
}
