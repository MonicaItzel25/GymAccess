// Pruebas del pie de página con el aviso de privacidad.

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Layout from './Layout';
import Login from '../pages/Login';

const session = { usuario: null, cerrarSesion: vi.fn(), iniciarSesion: vi.fn() };
vi.mock('../context/AuthContext', () => ({ useAuth: () => session }));

function expectNoticeLink() {
  const link = screen.getByRole('link', { name: 'Aviso de privacidad' });
  expect(link.getAttribute('href')).toBe('/aviso-privacidad');
  expect(link.closest('footer')).toBeTruthy();
}

describe('Pie de página', () => {
  it('test_el_inicio_de_sesion_enlaza_al_aviso_sin_sesion', () => {
    session.usuario = null;

    render(<MemoryRouter><Login /></MemoryRouter>);

    expectNoticeLink();
  });

  it.each(['administrador', 'recepcionista', 'entrenador', 'cliente'])(
    'test_las_pantallas_del_%s_enlazan_al_aviso',
    (rol) => {
      session.usuario = { id_usuario: 1, nombre: 'Cuenta', rol };

      render(<MemoryRouter><Layout /></MemoryRouter>);

      expectNoticeLink();
    }
  );
});
