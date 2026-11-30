// pages/Notificaciones.jsx
// Avisos de membresías y alertas de accesos rechazados (Sprint 4,
// US-S4-03 y US-S4-04). La recepción solo ve membresías; el backend valida.

import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

const TIPOS = {
  membresia_por_vencer: 'Membresía por vencer',
  membresia_vencida: 'Membresía vencida',
  acceso_rechazado: 'Acceso rechazado',
};

const ESTADOS = {
  pendiente: 'Pendiente',
  atendida: 'Atendida',
  no_aplicable: 'No aplicable',
};

const fechaLocal = (valor) => new Date(valor).toLocaleString('es-MX');

export default function Notificaciones() {
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === 'administrador';

  const [filtros, setFiltros] = useState({ tipo: '', estado: 'pendiente' });
  const [avisos, setAvisos] = useState(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [atendiendo, setAtendiendo] = useState(null);

  const cargar = useCallback(async () => {
    setError('');
    try {
      setAvisos(await api.listarNotificaciones(filtros));
    } catch (e) {
      setError(e.message);
    }
  }, [filtros]);

  useEffect(() => { cargar(); }, [cargar]);

  async function atender(id) {
    setAtendiendo(id);
    setExito('');
    try {
      await api.atenderNotificacion(id);
      await cargar();
      setExito('Notificación marcada como atendida');
    } catch (e) {
      // Si otra persona ya la atendió, se actualiza la lista y se explica.
      await cargar();
      setError(e.message);
    } finally {
      setAtendiendo(null);
    }
  }

  function cambiarFiltro(campo, valor) {
    setExito('');
    setAvisos(null);
    setFiltros((actual) => ({ ...actual, [campo]: valor }));
  }

  const tipos = Object.entries(TIPOS).filter(([clave]) => esAdmin || clave !== 'acceso_rechazado');

  return (
    <section className="tarjeta">
      <h1>Notificaciones</h1>
      {error && (
        <div className="mensaje mensaje-error" role="alert">
          <span>{error}</span>{' '}
          <button type="button" className="secundario" onClick={cargar}>Reintentar</button>
        </div>
      )}
      {exito && <div className="mensaje mensaje-exito" role="status">{exito}</div>}

      <div className="fila">
        <div className="campo">
          <label className="etiqueta" htmlFor="aviso-tipo">Tipo</label>
          <select id="aviso-tipo" value={filtros.tipo} onChange={(e) => cambiarFiltro('tipo', e.target.value)}>
            <option value="">Todos</option>
            {tipos.map(([clave, texto]) => <option key={clave} value={clave}>{texto}</option>)}
          </select>
        </div>
        <div className="campo">
          <label className="etiqueta" htmlFor="aviso-estado">Estado</label>
          <select id="aviso-estado" value={filtros.estado} onChange={(e) => cambiarFiltro('estado', e.target.value)}>
            <option value="">Todos</option>
            {Object.entries(ESTADOS).map(([clave, texto]) => (
              <option key={clave} value={clave}>{texto}</option>
            ))}
          </select>
        </div>
      </div>

      {avisos === null && !error && <p>Cargando notificaciones…</p>}
      {avisos?.length === 0 && <p>No hay notificaciones con estos filtros.</p>}
      {avisos?.length > 0 && (
        <div className="tabla-desplazable">
          <table className="tabla">
            <thead>
              <tr>
                <th>Generada</th>
                <th>Tipo</th>
                <th>Detalle</th>
                <th>Cliente</th>
                <th>Estado</th>
                <th>Atención</th>
              </tr>
            </thead>
            <tbody>
              {avisos.map((aviso) => (
                <tr key={aviso.id_notificacion}>
                  <td>{fechaLocal(aviso.fecha_generacion)}</td>
                  <td>{TIPOS[aviso.tipo]}</td>
                  <td>
                    {aviso.descripcion}
                    {aviso.acceso_fecha && (
                      <><br /><small>{`${aviso.acceso_fecha} ${aviso.acceso_hora}`}</small></>
                    )}
                  </td>
                  <td>
                    {aviso.cliente_nombre
                      ? `${aviso.cliente_nombre} ${aviso.cliente_apellido}`
                      : 'No identificado'}
                  </td>
                  <td>{ESTADOS[aviso.estado]}</td>
                  <td>
                    {aviso.estado === 'pendiente' && (
                      <button
                        type="button"
                        disabled={atendiendo !== null}
                        onClick={() => atender(aviso.id_notificacion)}
                      >
                        Marcar atendida
                      </button>
                    )}
                    {aviso.estado === 'atendida'
                      && `${aviso.atendida_por}, ${fechaLocal(aviso.fecha_atencion)}`}
                    {aviso.estado === 'no_aplicable' && '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
