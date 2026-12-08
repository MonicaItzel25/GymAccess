// pages/Login.jsx
// Pantalla de inicio de sesión con el rediseño visual (US6, A12, FR-027 a
// FR-033). ES Modules (JSX).
//
// FR-033: el comportamiento de autenticación NO cambia: mismos campos e ids,
// mismas validaciones, misma llamada a `iniciarSesion`, mismo manejo de
// sesión y mismos mensajes de error que la versión previa.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PiePagina from '../components/PiePagina';
import CarruselInicio from '../components/CarruselInicio';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [verPassword, setVerPassword] = useState(false);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await iniciarSesion(correo.trim(), password);
      navigate('/', { replace: true });
    } catch (e) {
      setError(e.message || 'No se pudo iniciar sesión');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina-login">
      {/* Panel izquierdo de presentación (FR-028). El estado facial es una
          demostración visual; nunca afirma un resultado real de verificación. */}
      <section className="presentacion" aria-label="Presentación del sistema">
        <div className="marca-inicio">
          <img src="/img/logo-gymaccess-horizontal.png" alt="GymAccess" />
        </div>
        <h2 className="titulo-principal">
          Gestiona tu gimnasio <span className="resalte">en un solo lugar</span>
        </h2>

        <CarruselInicio />
      </section>

      <div className="zona-formulario">
        <form className="tarjeta" onSubmit={manejarEnvio}>
          <h1>Sistema de Gestión para Gimnasio</h1>
          <p className="subtitulo">Inicia sesión para continuar</p>

          {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}

          <label htmlFor="correo">Correo</label>
          <input
            id="correo"
            name="correo"
            type="email"
            spellCheck={false}
            autoCapitalize="none"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
            autoComplete="username"
          />

          <label htmlFor="password">Contraseña</label>
          <div className="campo-password">
            <input
              id="password"
              name="password"
              type={verPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="alternar-password"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              aria-pressed={verPassword}
            >
              {/* Ojo abierto para mostrar; ojo tachado para ocultar. */}
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
                style={{ display: 'block' }}
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
                {verPassword && <path d="M3 3l18 18" />}
              </svg>
            </button>
          </div>

          <button type="submit" disabled={enviando}>
            {enviando ? 'Verificando…' : 'Iniciar sesión'}
          </button>

          {/* Enlace de soporte sin inventar direcciones ni URLs (FR-029). */}
          <a className="enlace-soporte" href="#ayuda">
            ¿Problemas para acceder? Pide ayuda a tu administrador
          </a>
        </form>
      </div>

      <PiePagina />
    </div>
  );
}
