// pages/Usuarios.jsx
// Gestión de usuarios y roles (exclusiva del administrador).
// ES Modules (JSX).

import { useEffect, useState } from 'react';
import { api } from '../services/api';
import EstadoBadge from '../components/EstadoBadge';
import { generarContrasena, validarContrasena } from '../utils/contrasena';

const ROLES = ['administrador', 'recepcionista', 'entrenador', 'cliente'];

const FORMULARIO_INICIAL = { nombre: '', correo: '', password: '', rol: 'recepcionista' };

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [editando, setEditando] = useState(null);
  const [edicion, setEdicion] = useState({ nombre: '', correo: '', password: '' });
  const [verContrasena, setVerContrasena] = useState(false);

  async function cargar() {
    try {
      setUsuarios(await api.listarUsuarios());
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    cargar();
  }, []);

  function cambiarCampo(campo, valor) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError('');
    setExito('');
    try {
      await api.crearUsuario(formulario);
      setExito(`Usuario "${formulario.nombre}" registrado correctamente.`);
      setFormulario(FORMULARIO_INICIAL);
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function cambiarRol(usuario, rol) {
    setError('');
    setExito('');
    try {
      await api.modificarUsuario(usuario.id_usuario, { rol });
      setExito(`Rol de ${usuario.nombre} actualizado a ${rol}.`);
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  async function cambiarEstado(usuario) {
    const nuevoEstado = usuario.estado === 'activo' ? 'inactivo' : 'activo';
    setError('');
    setExito('');
    try {
      await api.modificarUsuario(usuario.id_usuario, { estado: nuevoEstado });
      setExito(`Usuario ${usuario.nombre}: estado ${nuevoEstado}.`);
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  function abrirEdicion(usuario) {
    setError('');
    setExito('');
    setEditando(usuario);
    setEdicion({ nombre: usuario.nombre, correo: usuario.correo, password: '' });
    setVerContrasena(false);
  }

  function cerrarEdicion() {
    setEditando(null);
    setEdicion({ nombre: '', correo: '', password: '' });
  }

  async function guardarEdicion(evento) {
    evento.preventDefault();
    setError('');
    setExito('');
    // Solo se envía lo que cambió; la contraseña vacía significa «no cambiarla».
    const cambios = {};
    if (edicion.nombre.trim() !== editando.nombre) cambios.nombre = edicion.nombre.trim();
    if (edicion.correo.trim() !== editando.correo) cambios.correo = edicion.correo.trim();
    if (edicion.password) {
      const problema = validarContrasena(edicion.password);
      if (problema) {
        setError(problema);
        return;
      }
      cambios.password = edicion.password;
    }
    if (Object.keys(cambios).length === 0) {
      setError('No hay cambios que guardar.');
      return;
    }
    try {
      await api.modificarUsuario(editando.id_usuario, cambios);
      setExito(
        cambios.password
          ? `Datos de ${editando.nombre} actualizados, con contraseña nueva. Entrégala por un medio seguro: no se podrá volver a consultar.`
          : `Datos de ${editando.nombre} actualizados.`
      );
      cerrarEdicion();
      await cargar();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <section className="tarjeta">
        <h1>Registrar usuario</h1>
        {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
        {exito && <div className="mensaje mensaje-exito" role="status">{exito}</div>}

        <form onSubmit={manejarEnvio}>
          <div className="fila">
            <div className="campo">
              <label className="etiqueta" htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                value={formulario.nombre}
                onChange={(e) => cambiarCampo('nombre', e.target.value)}
                required
                minLength={2}
                maxLength={100}
              />
            </div>
            <div className="campo">
              <label className="etiqueta" htmlFor="correo">Correo</label>
              <input
                id="correo"
                type="email"
                value={formulario.correo}
                onChange={(e) => cambiarCampo('correo', e.target.value)}
                required
              />
            </div>
            <div className="campo">
              <label className="etiqueta" htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                value={formulario.password}
                onChange={(e) => cambiarCampo('password', e.target.value)}
                required
                minLength={8}
              />
            </div>
            <div className="campo">
              <label className="etiqueta" htmlFor="rol">Rol</label>
              <select
                id="rol"
                value={formulario.rol}
                onChange={(e) => cambiarCampo('rol', e.target.value)}
              >
                {ROLES.map((rol) => (
                  <option key={rol} value={rol}>{rol}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit">Registrar usuario</button>
        </form>
      </section>

      {editando && (
        <section className="tarjeta" aria-labelledby="titulo-edicion">
          <h1 id="titulo-edicion">Editar a {editando.nombre}</h1>
          <form onSubmit={guardarEdicion}>
            <div className="fila">
              <div className="campo">
                <label className="etiqueta" htmlFor="editar-nombre">Nombre</label>
                <input
                  id="editar-nombre"
                  value={edicion.nombre}
                  onChange={(e) => setEdicion((actual) => ({ ...actual, nombre: e.target.value }))}
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>
              <div className="campo">
                <label className="etiqueta" htmlFor="editar-correo">Correo</label>
                <input
                  id="editar-correo"
                  type="email"
                  value={edicion.correo}
                  onChange={(e) => setEdicion((actual) => ({ ...actual, correo: e.target.value }))}
                  required
                />
              </div>
            </div>
            <label className="etiqueta" htmlFor="editar-contrasena">Nueva contraseña (opcional)</label>
            <div className="fila-contrasena">
              <input
                id="editar-contrasena"
                type={verContrasena ? 'text' : 'password'}
                value={edicion.password}
                onChange={(e) => setEdicion((actual) => ({ ...actual, password: e.target.value }))}
                autoComplete="new-password"
                placeholder="Déjala vacía para conservar la actual"
              />
              <button
                type="button"
                className="secundario"
                onClick={() => setVerContrasena((visible) => !visible)}
              >
                {verContrasena ? 'Ocultar' : 'Mostrar'}
              </button>
              <button
                type="button"
                className="secundario"
                onClick={() => {
                  setEdicion((actual) => ({ ...actual, password: generarContrasena() }));
                  setVerContrasena(true);
                }}
              >
                Generar
              </button>
            </div>
            <p className="subtitulo">
              Contraseña: mínimo 8 caracteres, con una mayúscula y un número. El rol y el estado
              se cambian desde la tabla.
            </p>
            <button type="submit">Guardar cambios</button>
            <button type="button" className="secundario" onClick={cerrarEdicion}>
              Cancelar
            </button>
          </form>
        </section>
      )}

      <section className="tarjeta">
        <h1>Usuarios del sistema</h1>
        <div className="tabla-desplazable"><table className="tabla">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id_usuario}>
                <td>{usuario.nombre}</td>
                <td>{usuario.correo}</td>
                <td>
                  <select
                    value={usuario.rol}
                    onChange={(e) => cambiarRol(usuario, e.target.value)}
                    aria-label={`Rol de ${usuario.nombre}`}
                  >
                    {ROLES.map((rol) => (
                      <option key={rol} value={rol}>{rol}</option>
                    ))}
                  </select>
                </td>
                <td><EstadoBadge valor={usuario.estado} /></td>
                <td>
                  <button
                    type="button"
                    className="secundario"
                    onClick={() => abrirEdicion(usuario)}
                    aria-label={`Editar a ${usuario.nombre}`}
                  >
                    Editar
                  </button>{' '}
                  <button
                    type="button"
                    className={usuario.estado === 'activo' ? 'peligro' : 'secundario'}
                    onClick={() => cambiarEstado(usuario)}
                  >
                    {usuario.estado === 'activo' ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>
    </>
  );
}
