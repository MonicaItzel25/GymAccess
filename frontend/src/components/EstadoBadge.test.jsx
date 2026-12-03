import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EstadoBadge, { tonoDe } from './EstadoBadge';

describe('Insignia de estado', () => {
  it.each([
    ['activo', 'ok'], ['Pagado', 'ok'], ['autorizado', 'ok'], ['vigente', 'ok'],
    ['pendiente', 'aviso'], ['suspendida', 'aviso'],
    ['vencida', 'error'], ['cancelado', 'error'], ['rechazado', 'error'],
    ['inactivo', 'neutro'], ['cerrado', 'neutro'], ['algo desconocido', 'neutro'],
  ])('test_el_estado_%s_tiene_tono_%s', (estado, tono) => {
    expect(tonoDe(estado)).toBe(tono);
  });

  it('test_conserva_el_texto_original_y_aplica_la_clase_del_tono', () => {
    render(<EstadoBadge valor="activo" />);

    const insignia = screen.getByText('activo');
    expect(insignia.className).toContain('insignia-ok');
  });

  it('test_un_valor_vacio_se_muestra_como_guion', () => {
    render(<EstadoBadge valor={null} />);

    expect(screen.getByText('—').className).toContain('insignia-neutro');
  });
});
