// pages/AvisoPrivacidad.jsx
// Aviso de privacidad vigente, consultable sin iniciar sesión (US-S5-01).

import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import AvisoTexto from '../components/AvisoTexto';
import PiePagina from '../components/PiePagina';

export default function AvisoPrivacidad() {
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api.obtenerAviso().then(setNotice).catch((e) => setError(e.message));
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="pagina-aviso">
    <main className="tarjeta">
      {error && (
        <div className="mensaje mensaje-error" role="alert">
          <span>{error}</span>{' '}
          <button type="button" onClick={load}>Reintentar</button>
        </div>
      )}
      {!notice && !error && <p>Cargando el aviso…</p>}
      {notice && <AvisoTexto notice={notice} />}
      <div className="aviso-acciones">
        <a href="/">Volver al sistema</a>
        {notice && (
          <button type="button" onClick={() => window.print()}>Imprimir o guardar como PDF</button>
        )}
      </div>
    </main>
    <PiePagina />
    </div>
  );
}
