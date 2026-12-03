import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

vi.mock('../services/api', () => ({
  api: {
    listarUsuarios: vi.fn(),
    modificarUsuario: vi.fn(),
    crearUsuario: vi.fn(),
  },
}));

import { api } from '../services/api';
import Usuarios from './Usuarios';

const USUARIOS = [
  { id_usuario: 5, nombre: 'Paola Zamora', correo: 'paola@gmail.com', rol: 'recepcionista', estado: 'activo' },
];

describe('Usuarios: editar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listarUsuarios.mockResolvedValue(USUARIOS);
    api.modificarUsuario.mockResolvedValue({});
  });

  async function abrir() {
    render(<Usuarios />);
    fireEvent.click(await screen.findByRole('button', { name: 'Editar a Paola Zamora' }));
  }

  it('test_abre_el_formulario_con_los_datos_actuales', async () => {
    await abrir();

    expect(screen.getByRole('heading', { name: /Editar a Paola Zamora/ })).toBeTruthy();
    expect(screen.getByLabelText('Nombre', { selector: '#editar-nombre' }).value).toBe('Paola Zamora');
    expect(screen.getByLabelText('Correo', { selector: '#editar-correo' }).value).toBe('paola@gmail.com');
  });

  it('test_guarda_solo_los_campos_que_cambiaron', async () => {
    await abrir();

    fireEvent.change(screen.getByLabelText('Nombre', { selector: '#editar-nombre' }), { target: { value: 'Paola Zamora Ruiz' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(api.modificarUsuario).toHaveBeenCalledWith(5, { nombre: 'Paola Zamora Ruiz' }));
    expect((await screen.findByRole('status')).textContent).toContain('Datos de Paola Zamora actualizados');
  });

  it('test_incluye_la_contrasena_cuando_se_escribe_una_nueva', async () => {
    await abrir();

    fireEvent.change(screen.getByLabelText('Nueva contraseña (opcional)'), { target: { value: 'Gimnasio2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(api.modificarUsuario).toHaveBeenCalledWith(5, { password: 'Gimnasio2026' }));
    expect((await screen.findByRole('status')).textContent).toContain('con contraseña nueva');
  });

  it('test_no_envia_una_contrasena_que_incumple_la_politica', async () => {
    await abrir();

    fireEvent.change(screen.getByLabelText('Nueva contraseña (opcional)'), { target: { value: 'corta' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect((await screen.findByRole('alert')).textContent).toContain('al menos 8');
    expect(api.modificarUsuario).not.toHaveBeenCalled();
  });

  it('test_avisa_si_no_hay_cambios_y_no_llama_al_servidor', async () => {
    await abrir();

    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect((await screen.findByRole('alert')).textContent).toContain('No hay cambios');
    expect(api.modificarUsuario).not.toHaveBeenCalled();
  });

  it('test_generar_llena_el_campo_de_contrasena_con_una_valida', async () => {
    await abrir();

    fireEvent.click(screen.getByRole('button', { name: 'Generar' }));

    expect(screen.getByLabelText('Nueva contraseña (opcional)').value).toHaveLength(12);
  });

  it('test_cancelar_cierra_el_formulario_sin_guardar', async () => {
    await abrir();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByLabelText('Nueva contraseña (opcional)')).toBeNull();
    expect(api.modificarUsuario).not.toHaveBeenCalled();
  });
});
