import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import ChangePassword from './ChangePassword';
import { api } from '../services/api';

vi.mock('../services/api', () => ({ api: { changePassword: vi.fn() } }));

function fill(current, next, confirmation) {
  fireEvent.change(screen.getByLabelText('Contraseña actual'), { target: { value: current } });
  fireEvent.change(screen.getByLabelText('Contraseña nueva'), { target: { value: next } });
  fireEvent.change(screen.getByLabelText('Repite la contraseña nueva'), { target: { value: confirmation } });
  fireEvent.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
}

describe('Cambiar contraseña', () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('test_no_envia_si_las_contrasenas_nuevas_no_coinciden', () => {
    render(<ChangePassword />);
    fill('Prueba1234', 'Nueva1234', 'Otra12345');

    expect(screen.getByRole('alert').textContent).toContain('no coinciden');
    expect(api.changePassword).not.toHaveBeenCalled();
  });

  it('test_confirma_el_cambio_y_vacia_el_formulario', async () => {
    api.changePassword.mockResolvedValue({ actualizada: true });
    render(<ChangePassword />);
    fill('Prueba1234', 'Nueva1234', 'Nueva1234');

    expect((await screen.findByRole('status')).textContent).toContain('se actualizó');
    expect(api.changePassword).toHaveBeenCalledWith('Prueba1234', 'Nueva1234');
    expect(screen.getByLabelText('Contraseña actual').value).toBe('');
  });

  it('test_muestra_el_error_del_servidor', async () => {
    api.changePassword.mockRejectedValue(new Error('La contraseña actual no es correcta'));
    render(<ChangePassword />);
    fill('Mala12345', 'Nueva1234', 'Nueva1234');

    expect((await screen.findByRole('alert')).textContent).toBe('La contraseña actual no es correcta');
  });

  it('test_permite_mostrar_las_contrasenas', () => {
    render(<ChangePassword />);
    const field = screen.getByLabelText('Contraseña nueva');
    expect(field.type).toBe('password');

    fireEvent.click(screen.getByLabelText('Mostrar contraseñas'));

    expect(field.type).toBe('text');
  });
});
