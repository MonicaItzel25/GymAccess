// components/InicioPersonal.jsx
// Inicio de recepción y de entrenadores: misma distribución que el del
// administrador (saludo con acciones, indicadores, gráfica de accesos, progreso,
// listas, perfil y calendario) con las cifras que cada rol puede consultar.
// Solo datos reales de endpoints existentes; no se inventan cifras.

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import MenuIcon from './MenuIcon';
import ValorAnimado from './ValorAnimado';
import PanelInicio from './PanelInicio';
import GraficaAccesos from './GraficaAccesos';
import CalendarioAsistencia from './CalendarioAsistencia';
import PanelProgreso, { porcentaje } from './PanelProgreso';
import { isoDay, longDate, money, monthlyAccesses } from '../utils/inicio';

// Mismo umbral que el indicador «por vencer» del dashboard.
const DAYS_AHEAD = 7;

const ROLES = {
  recepcionista: {
    etiqueta: 'Recepcionista',
    acciones: [
      ['/autorizar-ingreso', 'Autorizar ingreso'],
      ['/pagos', 'Registrar pago'],
      ['/clientes', 'Clientes'],
    ],
    cargar: () => Promise.all([api.listarClientes(), api.listarAccesos(), api.listarPagos()])
      .then(([clientes, accesos, pagos]) => ({ clientes, accesos, pagos })),
  },
  entrenador: {
    etiqueta: 'Entrenador',
    acciones: [
      ['/rutinas', 'Mis rutinas'],
      ['/objetivos-progreso', 'Objetivos y progreso'],
      ['/ejercicios', 'Ejercicios'],
      ['/clientes', 'Clientes'],
    ],
    cargar: () => Promise.all([api.listarMembresias(), api.listarAccesos()])
      .then(([membresias, accesos]) => ({ membresias, accesos })),
  },
};

const numero = (valor) => Number(valor) || 0;

/** Indicadores, progreso y listas de cada rol, calculados con la respuesta real. */
function resumir(rol, datos, now) {
  const today = isoDay(now);
  const month = today.slice(0, 7);
  const limit = isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS_AHEAD));
  const accesos = datos.accesos;
  const hoy = accesos.filter((a) => String(a.fecha).startsWith(today)).length;
  const delMes = accesos.filter((a) => String(a.fecha).startsWith(month));
  const autorizados = delMes.filter((a) => a.resultado === 'autorizado').length;
  const progresoAccesos = {
    etiqueta: 'Accesos autorizados',
    texto: `${autorizados} de ${delMes.length}`,
    porcentaje: porcentaje(autorizados, delMes.length),
    nota: 'Intentos de este mes',
  };

  if (rol === 'recepcionista') {
    const { clientes, pagos } = datos;
    const activos = clientes.filter((c) => c.estado === 'activo').length;
    const cobrados = pagos.filter((p) => p.estado === 'pagado').length;
    const total = pagos.reduce((suma, p) => suma + numero(p.monto), 0);
    return {
      kpis: [
        { titulo: 'Clientes', valor: String(clientes.length), detalle: `${activos} activos`, icono: 'users', to: '/clientes', enlace: 'Ver clientes' },
        { titulo: 'Intentos de acceso', valor: String(accesos.length), detalle: `${hoy} hoy`, icono: 'list', to: '/accesos', enlace: 'Ver accesos' },
        { titulo: 'Pagos registrados', valor: String(pagos.length), detalle: `Total ${money.format(total)}`, icono: 'cash', to: '/pagos', enlace: 'Ver pagos' },
        { titulo: 'Accesos de hoy', valor: String(hoy), detalle: 'Intentos registrados', icono: 'scan', to: '/punto-acceso', enlace: 'Punto de acceso' },
      ],
      progreso: [
        {
          etiqueta: 'Clientes activos', texto: `${activos} de ${clientes.length}`,
          porcentaje: porcentaje(activos, clientes.length), nota: 'Del total de clientes registrados',
        },
        progresoAccesos,
        {
          etiqueta: 'Pagos cobrados', texto: `${cobrados} de ${pagos.length}`,
          porcentaje: porcentaje(cobrados, pagos.length), nota: 'Pagos en estado pagado',
        },
      ],
      perfil: [['Clientes', clientes.length], ['Hoy', hoy], ['Pagos', pagos.length]],
      segundoPanel: {
        titulo: 'Últimos pagos', to: '/pagos', enlace: 'Ver pagos',
        vacio: 'Aún no hay pagos registrados.',
        filas: pagos.slice(0, 4).map((p) => ({
          clave: p.id_pago,
          nombre: p.cliente_nombre ? `${p.cliente_nombre} ${p.cliente_apellido}` : 'Sin nombre',
          detalle: String(p.fecha_pago).slice(0, 10),
          derecha: money.format(numero(p.monto)),
        })),
      },
    };
  }

  const { membresias } = datos;
  const activas = membresias.filter((m) => m.estado === 'activa');
  const porVencer = activas
    .filter((m) => m.fecha_fin >= today && m.fecha_fin <= limit)
    .sort((a, b) => a.fecha_fin.localeCompare(b.fecha_fin));
  return {
    kpis: [
      { titulo: 'Membresías', valor: String(membresias.length), detalle: `${activas.length} activas`, icono: 'card', to: '/membresias', enlace: 'Ver membresías' },
      { titulo: 'Intentos de acceso', valor: String(accesos.length), detalle: `${hoy} hoy`, icono: 'list', to: '/accesos', enlace: 'Ver accesos' },
      { titulo: 'Membresías por vencer', valor: String(porVencer.length), detalle: `En los próximos ${DAYS_AHEAD} días`, icono: 'target', to: '/membresias', enlace: 'Ver membresías' },
      { titulo: 'Accesos de hoy', valor: String(hoy), detalle: 'Intentos registrados', icono: 'scan', to: '/accesos', enlace: 'Ver accesos' },
    ],
    progreso: [
      {
        etiqueta: 'Membresías activas', texto: `${activas.length} de ${membresias.length}`,
        porcentaje: porcentaje(activas.length, membresias.length), nota: 'Del total de membresías en el historial',
      },
      progresoAccesos,
    ],
    perfil: [['Membresías', membresias.length], ['Hoy', hoy], ['Por vencer', porVencer.length]],
    segundoPanel: {
      titulo: 'Membresías próximas a vencer', to: '/membresias', enlace: 'Ver membresías',
      vacio: `No hay membresías por vencer en los próximos ${DAYS_AHEAD} días.`,
      filas: porVencer.slice(0, 5).map((m) => ({
        clave: m.id_membresia,
        nombre: `${m.cliente_nombre} ${m.cliente_apellido}`,
        detalle: m.tipo_nombre,
        derecha: `Vence ${m.fecha_fin}`,
      })),
    },
  };
}

export default function InicioPersonal({ usuario }) {
  const rol = usuario?.rol;
  const config = ROLES[rol];
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(() => {
    setError('');
    config.cargar()
      .then(setDatos)
      .catch((e) => setError(e.message || 'No se pudieron cargar las estadísticas'));
  }, [config]);

  useEffect(() => { cargar(); }, [cargar]);

  const now = new Date();
  const resumen = datos ? resumir(rol, datos, now) : null;
  const ultimos = datos?.accesos.slice(0, 4) ?? [];

  return (
    <div className="inicio-admin dashboard-admin">
      <section className="tarjeta bienvenida">
        <div>
          <h1>Hola, {usuario?.nombre}</h1>
          <p className="subtitulo">{longDate(now)}</p>
        </div>
        <nav className="acciones-rapidas" aria-label="Acciones rápidas">
          {config.acciones.map(([ruta, texto]) => <Link key={ruta} to={ruta}>{texto}</Link>)}
        </nav>
      </section>

      {error && (
        <div className="mensaje mensaje-error" role="alert">
          <span>{error}</span>{' '}
          <button type="button" className="secundario" onClick={cargar}>Reintentar</button>
        </div>
      )}
      {!datos && !error && <p className="etiqueta" role="status">Cargando estadísticas…</p>}

      {resumen && !error && (
        <>
          <div className="dashboard-principal">
            <div className="indicadores-inicio">
              {resumen.kpis.map((kpi, i) => (
                <article className="tarjeta indicador" key={kpi.titulo}>
                  <span className={`indicador-icono tono-${i + 1}`}><MenuIcon name={kpi.icono} /></span>
                  <h2>{kpi.titulo}</h2>
                  <p className="valor"><ValorAnimado valor={kpi.valor} /></p>
                  <p className="detalle">{kpi.detalle}</p>
                  <Link to={kpi.to}>{kpi.enlace}</Link>
                </article>
              ))}
            </div>

            <div className="fila-grafica">
              <PanelInicio title="Accesos de los últimos meses" className="panel-grafica">
                <GraficaAccesos months={monthlyAccesses(datos.accesos, now)} />
              </PanelInicio>
              <PanelProgreso titulo="Progreso del gimnasio" items={resumen.progreso} />
            </div>

            <div className="paneles-inicio">
              <PanelInicio title="Últimos accesos" to="/accesos" link="Ver todos">
                {ultimos.length === 0 ? <p className="panel-vacio">Aún no hay accesos registrados.</p> : (
                  <ul className="lista-inicio">
                    {ultimos.map((a, i) => (
                      <li key={a.id_acceso ?? i}>
                        <div>
                          <strong>
                            {a.cliente_nombre ? `${a.cliente_nombre} ${a.cliente_apellido}` : 'No identificado'}
                          </strong>
                          <small>{`${String(a.fecha).slice(0, 10)} · ${a.hora}`}</small>
                        </div>
                        <span className={`estado-acceso estado-${a.resultado}`}>{a.resultado}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </PanelInicio>

              <PanelInicio
                title={resumen.segundoPanel.titulo}
                to={resumen.segundoPanel.to}
                link={resumen.segundoPanel.enlace}
              >
                {resumen.segundoPanel.filas.length === 0 ? (
                  <p className="panel-vacio">{resumen.segundoPanel.vacio}</p>
                ) : (
                  <ul className="lista-inicio">
                    {resumen.segundoPanel.filas.map((fila) => (
                      <li key={fila.clave}>
                        <div>
                          <strong>{fila.nombre}</strong>
                          <small>{fila.detalle}</small>
                        </div>
                        <span className="fecha-vence">{fila.derecha}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </PanelInicio>
            </div>
          </div>

          <aside className="dashboard-lateral" aria-label="Resumen de la cuenta y asistencia">
            <section className="tarjeta perfil-resumen" aria-label="Resumen de la cuenta">
              <span className="perfil-avatar" aria-hidden="true">
                {String(usuario?.nombre || '?').trim().charAt(0).toUpperCase()}
              </span>
              <p className="perfil-nombre">{usuario?.nombre}</p>
              <p className="perfil-rol">{config.etiqueta}</p>
              <dl className="perfil-datos">
                {resumen.perfil.map(([etiqueta, valor]) => (
                  <div key={etiqueta}><dt>{etiqueta}</dt><dd>{valor}</dd></div>
                ))}
              </dl>
            </section>
            <CalendarioAsistencia now={now} accesses={datos.accesos} />
          </aside>
        </>
      )}
    </div>
  );
}
