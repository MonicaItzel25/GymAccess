// components/ConsentimientosCliente.jsx
// Consentimientos de un cliente (US-S5-02, 05 y 06): estado y registro para
// administración y recepción; historial y revocación solo para el
// administrador. El backend valida cada permiso.

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import ConsentimientoCampo from './ConsentimientoCampo';

const TYPES = {
  datos_cliente: 'Datos personales',
  biometrico: 'Datos biométricos (rostro)',
};
const formatDate = (value) => (value ? new Date(value).toLocaleDateString('es-MX') : '—');

export default function ConsentimientosCliente({ client, isAdmin, onClose }) {
  const id = client.id_cliente;
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [accepted, setAccepted] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setStatus(await api.estadoConsentimientos(id));
      if (isAdmin) setHistory(await api.listarConsentimientos(id));
    } catch (e) {
      setError(e.message);
    }
  }, [id, isAdmin]);

  useEffect(() => { load(); }, [load]);

  const panel = useRef(null);
  const ready = status !== null;
  useEffect(() => {
    if (ready) panel.current?.scrollIntoView?.({ block: 'start' });
  }, [ready]);

  async function run(action) {
    if (saving) return;
    setError('');
    setSaving(true);
    try {
      await action();
      setAccepted({});
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const register = (type) => run(async () => {
    const notice = await api.obtenerAviso();
    await api.registrarConsentimiento(id, type, notice.version);
  });

  function revoke() {
    const ok = window.confirm(
      `¿Revocar el consentimiento biométrico de ${client.nombre} ${client.apellido}? Se eliminará su rostro registrado.`
    );
    if (ok) run(() => api.revocarBiometrico(id));
  }

  return (
    <section ref={panel} className="tarjeta" aria-label="Privacidad del cliente">
      <h2>{`Privacidad de ${client.nombre} ${client.apellido}`}</h2>
      <button type="button" className="secundario" onClick={onClose}>Cerrar</button>
      {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
      {!status && !error && <p>Cargando consentimientos…</p>}
      {status && Object.entries(TYPES).map(([type, label]) => (
        <div key={type}>
          <h3>{label}</h3>
          {status[type] ? (
            <p>Consentimiento vigente.</p>
          ) : (
            <>
              <ConsentimientoCampo
                id={`consent-${type}`}
                label={`El cliente leyó el aviso y acepta: ${label.toLowerCase()}`}
                checked={Boolean(accepted[type])}
                onChange={(value) => setAccepted((current) => ({ ...current, [type]: value }))}
              />
              <button type="button" disabled={!accepted[type] || saving} onClick={() => register(type)}>
                {`Registrar consentimiento: ${label.toLowerCase()}`}
              </button>
            </>
          )}
          {type === 'biometrico' && status[type] && isAdmin && (
            <button type="button" onClick={revoke} disabled={saving}>
              Revocar y eliminar el rostro
            </button>
          )}
        </div>
      ))}
      {isAdmin && history.length > 0 && (
        <div className="tabla-desplazable">
          <table className="tabla">
            <thead>
              <tr>
                <th>Tipo</th><th>Versión</th><th>Aceptado</th><th>Registró</th>
                <th>Revocado</th><th>Revocó</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row) => (
                <tr key={row.id_consentimiento}>
                  <td>{TYPES[row.tipo] ?? row.tipo}</td>
                  <td>{row.version_aviso}</td>
                  <td>{formatDate(row.fecha_aceptacion)}</td>
                  <td>{row.registrado_por ?? '—'}</td>
                  <td>{formatDate(row.fecha_revocacion)}</td>
                  <td>{row.revocado_por ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
