import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import BotonInstalar from './BotonInstalar';

function ofrecerInstalacion() {
  const evento = new Event('beforeinstallprompt', { cancelable: true });
  evento.prompt = vi.fn();
  evento.userChoice = Promise.resolve({ outcome: 'accepted' });
  act(() => { window.dispatchEvent(evento); });
  return evento;
}

describe('Botón de instalación', () => {
  afterEach(() => { delete window.matchMedia; });

  it('test_sin_oferta_del_navegador_muestra_las_instrucciones_al_pulsar', () => {
    render(<BotonInstalar />);

    fireEvent.click(screen.getByRole('button', { name: 'Instalar aplicación' }));

    expect(screen.getByRole('status').textContent).toContain('Instalar GymAccess');
  });

  it('test_aparece_con_la_oferta_y_la_lanza_al_pulsar', async () => {
    render(<BotonInstalar />);
    const evento = ofrecerInstalacion();

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Instalar aplicación' })); });

    expect(evento.prompt).toHaveBeenCalled();
    expect(evento.defaultPrevented).toBe(true);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('test_se_oculta_cuando_la_aplicacion_se_instala', () => {
    render(<BotonInstalar />);
    ofrecerInstalacion();
    expect(screen.getByRole('button', { name: 'Instalar aplicación' })).toBeTruthy();

    act(() => { window.dispatchEvent(new Event('appinstalled')); });

    expect(screen.queryByRole('button', { name: 'Instalar aplicación' })).toBeNull();
  });

  it('test_no_se_ofrece_si_ya_esta_abierta_como_aplicacion', () => {
    window.matchMedia = () => ({ matches: true });
    render(<BotonInstalar />);
    ofrecerInstalacion();

    expect(screen.queryByRole('button', { name: 'Instalar aplicación' })).toBeNull();
  });
});
