// components/AceptacionAviso.jsx
// El personal acepta el aviso vigente antes de usar el sistema (US-S5-04). El
// backend lo exige; esta pantalla solo lo presenta. Si la consulta falla se
// muestra la aplicación y es el servidor quien deniega.

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AvisoTexto from './AvisoTexto';

const STAFF = ['administrador', 'recepcionista', 'entrenador'];

export default function AceptacionAviso({ children }) {
  const { usuario, cerrarSesion } = useAuth();
  const isStaff = STAFF.includes(usuario?.rol);
  // Aviso pendiente de aceptar, o null. Mientras se consulta se muestra la
  // aplicación; si falta aceptar, se sustituye y al continuar vuelve a cargar.
  const [pending, setPending] = useState(null);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let current = true;
    setPending(null);
    if (!isStaff) return undefined;
    (async () => {
      try {
        const status = await api.miAceptacion();
        const notice = status.requerida ? await api.obtenerAviso() : null;
        if (current) setPending(notice);
      } catch {
        // El servidor sigue denegando lo que corresponda.
      }
    })();
    return () => { current = false; };
  }, [isStaff, usuario?.id_usuario]);

  async function accept() {
    setError('');
    setSaving(true);
    try {
      await api.aceptarAviso(pending.version);
      setPending(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (!pending) return children;

  return (
    <div className="pagina-aviso">
    <main className="tarjeta">
      <AvisoTexto notice={pending} />
      {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
      <label className="opcion" htmlFor="aviso-acepto">
        <input
          id="aviso-acepto"
          type="checkbox"
          checked={accepted}
          onChange={(e) => setAccepted(e.target.checked)}
        />
        <span>He leído y acepto el aviso de privacidad</span>
      </label>
      <div className="fila">
        <button type="button" onClick={accept} disabled={!accepted || saving}>Continuar</button>
        <button type="button" className="secundario" onClick={cerrarSesion}>Cerrar sesión</button>
      </div>
    </main>
    </div>
  );
}
