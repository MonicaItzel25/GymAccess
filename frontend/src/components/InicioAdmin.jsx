// components/InicioAdmin.jsx
// Inicio del administrador: bienvenida, indicadores, accesos por mes, últimos
// accesos y membresías próximas a vencer. Solo datos reales de la API.

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import MenuIcon from './MenuIcon';
import ValorAnimado from './ValorAnimado';
import GraficaAccesos from './GraficaAccesos';
import CalendarioAsistencia from './CalendarioAsistencia';
import PanelProgreso, { porcentaje } from './PanelProgreso';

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
        tone: 1, title: 'Clientes activos', icon: 'users', value: dashboard.clientes.activos,
        detail: `${dashboard.clientes.totales} registrados`, to: '/clientes', link: 'Ver clientes',
      },
      {
        tone: 2, title: 'Membresías por vencer', icon: 'card', value: dashboard.membresias.porVencer,
        detail: `En los próximos ${DAYS_AHEAD} días`, to: '/membresias', link: 'Ver membresías',
      },
      {
        tone: 3, title: 'Ingresos del mes', icon: 'cash', value: money.format(dashboard.pagos.ingresos),
        detail: `Adeudos: ${money.format(dashboard.pagos.adeudosPendientes)}`,
        to: '/reportes', link: 'Ver reportes',
      },
      {
        tone: 4, title: 'Accesos de hoy', icon: 'list',
        value: accesses.filter((a) => String(a.fecha).startsWith(today)).length,
        detail: 'Intentos registrados', to: '/accesos', link: 'Ver accesos',
      },
    ];

    const month = isoDay(now).slice(0, 7);
    const monthRows = accesses.filter((a) => String(a.fecha).startsWith(month));
    const authorized = monthRows.filter((a) => a.resultado === 'autorizado').length;
    const todayCount = cards[3].value;
    const income = Number(dashboard.pagos.ingresos) || 0;
    const debts = Number(dashboard.pagos.adeudosPendientes) || 0;
    const progress = [
      {
        etiqueta: 'Clientes activos',
        texto: `${dashboard.clientes.activos} de ${dashboard.clientes.totales}`,
        porcentaje: porcentaje(dashboard.clientes.activos, dashboard.clientes.totales),
        nota: 'Del total de clientes registrados',
      },
      {
        etiqueta: 'Accesos autorizados',
        texto: `${authorized} de ${monthRows.length}`,
        porcentaje: porcentaje(authorized, monthRows.length),
        nota: 'Intentos de este mes',
      },
      {
        etiqueta: 'Pagos cobrados',
        texto: `${money.format(income)} de ${money.format(income + debts)}`,
        porcentaje: porcentaje(income, income + debts),
        nota: 'Ingresos del mes frente a adeudos pendientes',
      },
    ];

    content = (
      <>
        <div className="dashboard-principal">
          <div className="indicadores-inicio">
            {cards.map((card) => (
              <article className="tarjeta indicador" key={card.title}>
                <span className={`indicador-icono tono-${card.tone}`}><MenuIcon name={card.icon} /></span>
                <h2>{card.title}</h2>
                <p className="valor"><ValorAnimado valor={card.value} /></p>
                <p className="detalle">{card.detail}</p>
                <Link to={card.to}>{card.link}</Link>
              </article>
            ))}
          </div>

          <div className="fila-grafica">
            <Panel title="Accesos de los últimos meses" className="panel-grafica">
              <GraficaAccesos months={monthlyAccesses(accesses, now)} />
            </Panel>
            <PanelProgreso titulo="Progreso del gimnasio" items={progress} />
          </div>

          <div className="paneles-inicio">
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

        <aside className="dashboard-lateral" aria-label="Resumen de la cuenta y asistencia">
          <section className="tarjeta perfil-resumen" aria-label="Resumen de la cuenta">
            <span className="perfil-avatar" aria-hidden="true">
              {String(nombre || '?').trim().charAt(0).toUpperCase()}
            </span>
            <p className="perfil-nombre">{nombre}</p>
            <p className="perfil-rol">Administrador</p>
            <dl className="perfil-datos">
              <div><dt>Clientes</dt><dd>{dashboard.clientes.activos}</dd></div>
              <div><dt>Hoy</dt><dd>{todayCount}</dd></div>
              <div><dt>Por vencer</dt><dd>{dashboard.membresias.porVencer}</dd></div>
            </dl>
          </section>
          <CalendarioAsistencia now={now} accesses={accesses} />
        </aside>
      </>
    );
  }

  return (
    <div className="inicio-admin dashboard-admin">
      <section className="tarjeta bienvenida">
        <div>
          <h1>Hola, {nombre}</h1>
          <p className="subtitulo">{longDate(now)}</p>
        </div>
        <nav className="acciones-rapidas" aria-label="Acciones rápidas">
          <Link to="/autorizar-ingreso">Autorizar ingreso</Link>
          <Link to="/pagos">Registrar pago</Link>
          <Link to="/clientes">Clientes</Link>
        </nav>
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
