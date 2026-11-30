// pages/RegistrarRostro.jsx
// Registro de información facial de un cliente (US-S2-06). El administrador o
// el recepcionista seleccionan un cliente, capturan su rostro y el descriptor
// se envía al backend. Confirma con fecha al registrarse. ES Modules (JSX).

import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import CapturaRostro from '../components/CapturaRostro';
import ConsentimientoCampo from '../components/ConsentimientoCampo';

export default function RegistrarRostro() {
  const [clientes, setClientes] = useState([]);
  const latest = useRef('');
  const [idCliente, setIdCliente] = useState('');
  const [estadoRostro, setEstadoRostro] = useState(null);
  const [descriptor, setDescriptor] = useState(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [guardando, setGuardando] = useState(false);
  // null mientras se consulta; la cámara solo se muestra con consentimiento.
  const [biometricConsent, setBiometricConsent] = useState(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    api
      .listarClientes()
      .then(setClientes)
      .catch((e) => setError(e.message));
  }, []);

  async function seleccionarCliente(evento) {
    const id = evento.target.value;
    setIdCliente(id);
    setDescriptor(null);
    setExito('');
    setError('');
    setEstadoRostro(null);
    setBiometricConsent(null);
    setAccepted(false);
    latest.current = id;
    if (!id) return;
    try {
      const [face, consents] = await Promise.all([
        api.obtenerEstadoRostro(id),
        api.estadoConsentimientos(id),
      ]);
      // Solo se aplica la respuesta del cliente que sigue seleccionado.
      if (latest.current !== id) return;
      setEstadoRostro(face);
      setBiometricConsent(consents.biometrico);
    } catch (e) {
      if (latest.current === id) setError(e.message);
    }
  }

  async function registerConsent() {
    const id = idCliente;
    setError('');
    try {
      const notice = await api.obtenerAviso();
      await api.registrarConsentimiento(id, 'biometrico', notice.version);
      if (latest.current === id) setBiometricConsent(true);
    } catch (e) {
      if (latest.current === id) setError(e.message);
    }
  }

  async function manejarRegistro(desc) {
    setDescriptor(desc);
    setGuardando(true);
    setError('');
    setExito('');
    try {
      const resultado = await api.registrarRostro(Number(idCliente), desc);
      const fecha = new Date(resultado.fecha_registro).toLocaleDateString('es-MX');
      setExito(`Rostro registrado correctamente. Fecha: ${fecha}.`);
      setEstadoRostro(resultado);
      setDescriptor(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="tarjeta">
      <h1>Registrar rostro</h1>
      {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
      {exito && <div className="mensaje mensaje-exito" role="status">{exito}</div>}

      <div className="fila">
        <div className="campo">
          <label className="etiqueta" htmlFor="rostro-cliente">Cliente</label>
          <select id="rostro-cliente" value={idCliente} onChange={seleccionarCliente} required>
            <option value="">Seleccione un cliente</option>
            {clientes.map((c) => (
              <option key={c.id_cliente} value={c.id_cliente}>
                {c.nombre} {c.apellido}
              </option>
            ))}
          </select>
        </div>
      </div>

      {idCliente && estadoRostro?.tiene_rostro && (
        <p className="etiqueta">
          Este cliente ya tiene rostro registrado (fecha:{' '}
          {new Date(estadoRostro.fecha_registro).toLocaleDateString('es-MX')}). Si captura de
          nuevo, se actualizará sin duplicar.
        </p>
      )}

      {idCliente && biometricConsent === false && (
        <div>
          <p>Este cliente no ha otorgado el consentimiento biométrico. La cámara se activa al registrarlo.</p>
          <ConsentimientoCampo
            id="rostro-consentimiento"
            label="El cliente leyó el aviso y consiente el uso de su rostro para el acceso"
            checked={accepted}
            onChange={setAccepted}
          />
          <button type="button" onClick={registerConsent} disabled={!accepted}>
            Registrar consentimiento biométrico
          </button>
        </div>
      )}

      {idCliente && biometricConsent === true && (
        <CapturaRostro key={idCliente} onDescriptor={manejarRegistro} activo={!guardando} />
      )}

      {guardando && <p className="etiqueta">Guardando descriptor…</p>}
    </section>
  );
}
