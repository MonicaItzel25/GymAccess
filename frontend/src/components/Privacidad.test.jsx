// Pruebas de las pantallas de privacidad (Sprint 5).

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AceptacionAviso from './AceptacionAviso';
import ConsentimientosCliente from './ConsentimientosCliente';
import AvisoPrivacidad from '../pages/AvisoPrivacidad';
import Clientes from '../pages/Clientes';
import RegistrarRostro from '../pages/RegistrarRostro';

const session = { usuario: { id_usuario: 1, rol: 'recepcionista' }, cerrarSesion: vi.fn() };
vi.mock('../context/AuthContext', () => ({ useAuth: () => session }));
vi.mock('./CapturaRostro', () => ({ default: () => <p>Cámara activa</p> }));
vi.mock('../services/api', () => ({
  api: {
    obtenerAviso: vi.fn(), miAceptacion: vi.fn(), aceptarAviso: vi.fn(),
    estadoConsentimientos: vi.fn(), registrarConsentimiento: vi.fn(),
    listarConsentimientos: vi.fn(), revocarBiometrico: vi.fn(),
    listarClientes: vi.fn(), crearCliente: vi.fn(), actualizarCliente: vi.fn(),
    obtenerEstadoRostro: vi.fn(), registrarRostro: vi.fn(),
  },
}));

import { api } from '../services/api';

const notice = { version: 'v1', fecha: '2026-11-30', texto: '# Aviso\n\n- Dato uno\n- Dato dos' };
const client = { id_cliente: 5, nombre: 'Ana', apellido: 'Ruiz' };

describe('Privacidad en la interfaz', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    session.usuario = { id_usuario: 1, rol: 'recepcionista' };
    api.obtenerAviso.mockResolvedValue(notice);
    api.listarClientes.mockResolvedValue([client]);
  });

  afterEach(() => { vi.restoreAllMocks(); });

  it('test_el_aviso_muestra_version_y_contenido', async () => {
    render(<AvisoPrivacidad />);

    expect(await screen.findByText('Versión v1, vigente desde 2026-11-30')).toBeTruthy();
    expect(screen.getByText('Dato dos')).toBeTruthy();
  });

  it('test_el_personal_no_entra_hasta_aceptar_el_aviso', async () => {
    api.miAceptacion.mockResolvedValue({ requerida: true, version: 'v1' });
    api.aceptarAviso.mockResolvedValue({ requerida: false });

    render(<AceptacionAviso><p>Panel interno</p></AceptacionAviso>);
    const button = await screen.findByRole('button', { name: 'Continuar' });
    expect(screen.queryByText('Panel interno')).toBeNull();
    expect(button.disabled).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(button);

    expect(await screen.findByText('Panel interno')).toBeTruthy();
    expect(api.aceptarAviso).toHaveBeenCalledWith('v1');
  });

  it('test_el_cliente_entra_sin_consultar_la_aceptacion', () => {
    session.usuario = { id_usuario: 9, rol: 'cliente' };

    render(<AceptacionAviso><p>Panel interno</p></AceptacionAviso>);

    expect(screen.getByText('Panel interno')).toBeTruthy();
    expect(api.miAceptacion).not.toHaveBeenCalled();
  });

  function llenarAlta() {
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Luis' } });
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Paz' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Registrar cliente' }).closest('form'));
  }

  it('test_no_registra_un_cliente_sin_aceptacion', async () => {
    render(<Clientes />);
    await screen.findByText('Ana');
    llenarAlta();

    expect((await screen.findByRole('alert')).textContent).toContain('aceptar el aviso');
    expect(api.crearCliente).not.toHaveBeenCalled();
  });

  it('test_el_alta_envia_la_version_aceptada_y_omite_el_correo_vacio', async () => {
    api.crearCliente.mockResolvedValue({});
    render(<Clientes />);
    await screen.findByText('Ana');
    fireEvent.click(screen.getByRole('checkbox'));
    llenarAlta();

    await waitFor(() => expect(api.crearCliente).toHaveBeenCalledWith({
      nombre: 'Luis', apellido: 'Paz', consentimiento: { version: 'v1' },
    }));
    expect(await screen.findByRole('status')).toBeTruthy();
  });

  it('test_la_camara_solo_aparece_con_consentimiento_biometrico', async () => {
    api.obtenerEstadoRostro.mockResolvedValue({ tiene_rostro: false });
    api.estadoConsentimientos.mockResolvedValue({ datos_cliente: true, biometrico: false });
    api.registrarConsentimiento.mockResolvedValue({});
    render(<RegistrarRostro />);
    await screen.findByText('Ana Ruiz');
    fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: '5' } });
    const button = await screen.findByRole('button', { name: 'Registrar consentimiento biométrico' });
    expect(screen.queryByText('Cámara activa')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(button);

    expect(await screen.findByText('Cámara activa')).toBeTruthy();
    expect(api.registrarConsentimiento).toHaveBeenCalledWith('5', 'biometrico', 'v1');
  });

  it('test_la_recepcion_no_ve_el_historial_ni_la_revocacion', async () => {
    api.estadoConsentimientos.mockResolvedValue({ datos_cliente: true, biometrico: true });

    render(<ConsentimientosCliente client={client} isAdmin={false} onClose={() => {}} />);

    expect(await screen.findAllByText('Consentimiento vigente.')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /revocar/i })).toBeNull();
    expect(api.listarConsentimientos).not.toHaveBeenCalled();
  });

  it('test_el_administrador_revoca_solo_si_confirma', async () => {
    api.estadoConsentimientos.mockResolvedValue({ datos_cliente: true, biometrico: true });
    api.listarConsentimientos.mockResolvedValue([]);
    api.revocarBiometrico.mockResolvedValue({});
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValue(true);

    render(<ConsentimientosCliente client={client} isAdmin onClose={() => {}} />);
    const button = await screen.findByRole('button', { name: 'Revocar y eliminar el rostro' });
    fireEvent.click(button);
    expect(api.revocarBiometrico).not.toHaveBeenCalled();
    fireEvent.click(button);

    await waitFor(() => expect(api.revocarBiometrico).toHaveBeenCalledWith(5));
    expect(confirm).toHaveBeenCalledTimes(2);
  });
});
