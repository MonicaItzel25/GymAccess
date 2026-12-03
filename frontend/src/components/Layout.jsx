// components/Layout.jsx
// Shell de la zona autenticada (US-S2-10, FR-041, FR-043, FR-045): menú
// lateral izquierdo con las opciones permitidas para el rol y el contenido de la
// ruta activa. El botón de líneas junto al icono lo muestra u oculta: en
// escritorio queda fijo y se recuerda la elección; en pantallas ≤768 px se abre
// como panel. El rol que se filtra
// aquí solo gobierna la interfaz: los permisos reales siempre los valida el
// backend (FR-045, RN-001).
// Con el panel abierto actúa como diálogo modal: recibe el foco, lo retiene
// (Tab y Shift+Tab), se cierra con Escape y devuelve el foco al botón «Menú».
// ES Modules (JSX).

import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import PiePagina from './PiePagina';
import BotonInstalar from './BotonInstalar';
import MenuIcon from './MenuIcon';

// Secciones del menú y roles de cada opción (solo interfaz; el backend valida
// igualmente).
const SECCIONES = [
  {
    titulo: null,
    opciones: [
      { ruta: '/', texto: 'Inicio', icono: 'home', roles: ['administrador', 'recepcionista', 'entrenador', 'cliente'] },
    ],
  },
  {
    titulo: 'Personas',
    opciones: [
      { ruta: '/clientes', texto: 'Clientes', icono: 'users', roles: ['administrador', 'recepcionista', 'entrenador'] },
      { ruta: '/usuarios', texto: 'Usuarios', icono: 'user', roles: ['administrador'] },
      { ruta: '/entrenadores', texto: 'Entrenadores', icono: 'dumbbell', roles: ['administrador'] },
      { ruta: '/asignaciones', texto: 'Asignaciones', icono: 'link', roles: ['administrador', 'recepcionista'] },
      { ruta: '/personal-asignado', texto: 'Personal asignado', icono: 'idCard', roles: ['administrador', 'recepcionista'] },
    ],
  },
  {
    titulo: 'Membresías y pagos',
    opciones: [
      { ruta: '/tipos-membresia', texto: 'Tipos de membresía', icono: 'tag', roles: ['administrador'] },
      { ruta: '/membresias', texto: 'Membresías', icono: 'card', roles: ['administrador', 'recepcionista', 'entrenador'] },
      { ruta: '/pagos', texto: 'Pagos', icono: 'cash', roles: ['administrador', 'recepcionista'] },
    ],
  },
  {
    titulo: 'Control de acceso',
    opciones: [
      { ruta: '/punto-acceso', texto: 'Punto de acceso', icono: 'scan', roles: ['administrador', 'recepcionista'] },
      { ruta: '/accesos', texto: 'Accesos', icono: 'list', roles: ['administrador', 'recepcionista', 'entrenador'] },
      { ruta: '/autorizar-ingreso', texto: 'Autorizar ingreso', icono: 'door', roles: ['administrador', 'recepcionista'] },
      { ruta: '/registrar-rostro', texto: 'Registrar rostro', icono: 'camera', roles: ['administrador', 'recepcionista'] },
    ],
  },
  {
    titulo: 'Entrenamiento',
    opciones: [
      { ruta: '/ejercicios', texto: 'Ejercicios', icono: 'dumbbell', roles: ['administrador', 'entrenador'] },
      { ruta: '/rutinas', texto: 'Mis rutinas', icono: 'clipboard', roles: ['entrenador'] },
      { ruta: '/objetivos-progreso', texto: 'Objetivos y progreso', icono: 'target', roles: ['entrenador'] },
    ],
  },
  {
    titulo: 'Análisis y control',
    opciones: [
      { ruta: '/dashboard', texto: 'Dashboard', icono: 'chart', roles: ['administrador'] },
      { ruta: '/reportes', texto: 'Reportes', icono: 'file', roles: ['administrador'] },
      { ruta: '/notificaciones', texto: 'Notificaciones', icono: 'bell', roles: ['administrador', 'recepcionista'] },
      { ruta: '/auditoria', texto: 'Auditoría', icono: 'shield', roles: ['administrador'] },
    ],
  },
  {
    titulo: 'Mi cuenta',
    opciones: [
      { ruta: '/mi-rutina', texto: 'Mi rutina', icono: 'clipboard', roles: ['cliente'] },
      { ruta: '/mi-progreso', texto: 'Mi progreso', icono: 'trend', roles: ['cliente'] },
      { ruta: '/mis-pagos', texto: 'Mis pagos', icono: 'cash', roles: ['cliente'] },
      { ruta: '/mis-accesos', texto: 'Mis accesos', icono: 'list', roles: ['cliente'] },
      { ruta: '/perfil', texto: 'Mi perfil', icono: 'userCheck', roles: ['cliente'] },
      { ruta: '/cambiar-contrasena', texto: 'Cambiar contraseña', icono: 'shield', roles: ['administrador', 'recepcionista', 'entrenador', 'cliente'] },
    ],
  },
];

// Mismo punto de corte que la hoja de estilos para el panel colapsable.
const CONSULTA_MOVIL = '(max-width: 768px)';
const ENFOCABLES = 'a[href], button:not([disabled]):not(.plegar-menu)';
// Preferencia de interfaz: menú lateral oculto en escritorio.
const CLAVE_MENU_OCULTO = 'menuLateralOculto';

function leerMenuOculto() {
  try {
    return localStorage.getItem(CLAVE_MENU_OCULTO) === 'true';
  } catch {
    return false;
  }
}

export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const ubicacion = useLocation();
  // Menú lateral plegado por defecto; en escritorio siempre visible (FR-041).
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [menuOculto, setMenuOculto] = useState(leerMenuOculto);

  function alternarMenuEscritorio() {
    const oculto = !menuOculto;
    setMenuOculto(oculto);
    try {
      localStorage.setItem(CLAVE_MENU_OCULTO, String(oculto));
    } catch {
      // Sin almacenamiento la elección dura lo que la página.
    }
  }

  const refMenu = useRef(null);
  const refBoton = useRef(null);
  const refContenido = useRef(null);

  // Una sección sin opciones para el rol no se muestra.
  const secciones = SECCIONES
    .map((s) => ({ ...s, opciones: s.opciones.filter((o) => o.roles.includes(usuario?.rol)) }))
    .filter((s) => s.opciones.length > 0);

  // Gestión del foco mientras el panel está abierto.
  useEffect(() => {
    if (!menuAbierto) return undefined;

    const menu = refMenu.current;
    const boton = refBoton.current;
    const contenido = refContenido.current;
    const consulta = window.matchMedia?.(CONSULTA_MOVIL);

    // Lo que queda detrás de la capa deja de ser enfocable e interactivo.
    contenido.setAttribute('inert', '');
    // Foco inicial: la sección actual o, si no está en el menú, la primera.
    (menu.querySelector('[aria-current="page"]') ?? menu.querySelector(ENFOCABLES))?.focus();

    function manejarTecla(evento) {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        setMenuAbierto(false);
        return;
      }
      if (evento.key !== 'Tab') return;

      const controles = menu.querySelectorAll(ENFOCABLES);
      const primero = controles[0];
      const ultimo = controles[controles.length - 1];
      const fuera = !menu.contains(document.activeElement);
      const limite = evento.shiftKey ? primero : ultimo;
      if (fuera || document.activeElement === limite) {
        evento.preventDefault();
        (evento.shiftKey ? ultimo : primero).focus();
      }
    }

    // Al ensanchar la ventana el menú vuelve a ser fijo: se libera el foco.
    function manejarAncho(evento) {
      if (!evento.matches) setMenuAbierto(false);
    }

    document.addEventListener('keydown', manejarTecla);
    consulta?.addEventListener('change', manejarAncho);

    return () => {
      document.removeEventListener('keydown', manejarTecla);
      consulta?.removeEventListener('change', manejarAncho);
      contenido.removeAttribute('inert');
      // En escritorio el botón no se muestra y no se le puede devolver el foco.
      if (!consulta || consulta.matches) boton.focus();
    };
  }, [menuAbierto]);

  function manejarCierre() {
    cerrarSesion();
    navigate('/login', { replace: true });
  }

  /** Cierra el panel en móvil tras elegir una sección. */
  function cerrarMenu() {
    setMenuAbierto(false);
  }

  // Un solo botón: junto al icono dentro del menú, o flotante si está oculto.
  const botonPlegar = (
    <button
      type="button"
      className="plegar-menu"
      aria-label={menuOculto ? 'Mostrar menú lateral' : 'Ocultar menú lateral'}
      title={menuOculto ? 'Mostrar menú' : 'Ocultar menú'}
      aria-expanded={!menuOculto}
      aria-controls="menu-lateral"
      onClick={alternarMenuEscritorio}
    >
      <span aria-hidden="true">☰</span>
    </button>
  );

  return (
    <div className={`app${menuAbierto ? ' menu-abierto' : ''}${menuOculto ? ' menu-oculto' : ''}`}>
      <a className="saltar-contenido" href="#contenido-principal">Saltar al contenido</a>
      <aside
        ref={refMenu}
        className="menu-lateral"
        id="menu-lateral"
        {...(menuAbierto
          ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'Menú de navegación' }
          : {})}
      >
        <div className="marca-lateral">
          <img src="/img/logo-gymaccess-icono.png" alt="" aria-hidden="true" className="marca-icono" />
          <span className="marca" translate="no">GymAccess</span>
          {!menuOculto && botonPlegar}
        </div>

        <nav aria-label="Navegación principal">
          {secciones.map((seccion) => (
            <div
              key={seccion.titulo ?? 'principal'}
              className="menu-seccion"
              {...(seccion.titulo ? { role: 'group', 'aria-label': seccion.titulo } : {})}
            >
              {seccion.titulo && (
                <p className="menu-titulo" aria-hidden="true">{seccion.titulo}</p>
              )}
              {seccion.opciones.map((o) => (
                <NavLink
                  key={o.ruta}
                  to={o.ruta}
                  end={o.ruta === '/'}
                  className={({ isActive }) => (isActive ? 'activo' : undefined)}
                  onClick={cerrarMenu}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="marcador-menu"
                          className="menu-marcador"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                        />
                      )}
                      <MenuIcon name={o.icono} />
                      {o.texto}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sesion-lateral">
          <span className="datos-sesion">
            {usuario?.nombre}
            <small>{usuario?.rol}</small>
          </span>
          <BotonInstalar />
          <button type="button" className="secundario" onClick={manejarCierre}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      {menuAbierto && (
        <button
          type="button"
          className="capa-menu"
          aria-label="Cerrar menú"
          // Cierre con puntero; con teclado se usa Escape.
          tabIndex={-1}
          onClick={cerrarMenu}
        />
      )}

      <div className="zona-principal" ref={refContenido}>
        <header className="barra-superior">
          <button
            ref={refBoton}
            type="button"
            className="alternar-menu"
            aria-label="Alternar menú"
            aria-expanded={menuAbierto}
            aria-controls="menu-lateral"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            <span aria-hidden="true">☰</span>
          </button>
          <img src="/img/logo-gymaccess-icono.png" alt="" aria-hidden="true" className="marca-icono" />
          <span className="marca-movil" translate="no">GymAccess</span>
        </header>

        {menuOculto && (
          <div className="barra-escritorio">
            <img src="/img/logo-gymaccess-icono.png" alt="" aria-hidden="true" className="marca-icono" />
            {botonPlegar}
          </div>
        )}

        <main className="contenido" id="contenido-principal" tabIndex={-1}>
          <motion.div
            key={ubicacion.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>

        <PiePagina />
      </div>
    </div>
  );
}
