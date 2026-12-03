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

describe('Usuarios: restablecer contraseña', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listarUsuarios.mockResolvedValue(USUARIOS);
    api.modificarUsuario.mockResolvedValue({});
  });

  async function abrir() {
    render(<Usuarios />);
    fireEvent.click(await screen.findByRole('button', { name: 'Restablecer contraseña de Paola Zamora' }));
  }

  it('test_abre_el_formulario_de_la_persona_elegida', async () => {
    await abrir();

    expect(screen.getByRole('heading', { name: /Restablecer contraseña de Paola Zamora/ })).toBeTruthy();
  });

  it('test_no_envia_una_contrasena_que_incumple_la_politica', async () => {
    await abrir();

    fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'corta' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }));

    expect((await screen.findByRole('alert')).textContent).toContain('al menos 8');
    expect(api.modificarUsuario).not.toHaveBeenCalled();
  });

  it('test_guarda_la_nueva_contrasena_y_cierra_el_formulario', async () => {
    await abrir();

    fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'Gimnasio2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }));

    await waitFor(() => expect(api.modificarUsuario).toHaveBeenCalledWith(5, { password: 'Gimnasio2026' }));
    expect((await screen.findByRole('status')).textContent).toContain('Contraseña de Paola Zamora actualizada');
    expect(screen.queryByLabelText('Nueva contraseña')).toBeNull();
  });

  it('test_generar_llena_el_campo_con_una_contrasena_valida', async () => {
    await abrir();

    fireEvent.click(screen.getByRole('button', { name: 'Generar' }));

    expect(screen.getByLabelText('Nueva contraseña').value).toHaveLength(12);
  });

  it('test_cancelar_cierra_el_formulario_sin_guardar', async () => {
    await abrir();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByLabelText('Nueva contraseña')).toBeNull();
    expect(api.modificarUsuario).not.toHaveBeenCalled();
  });
});
