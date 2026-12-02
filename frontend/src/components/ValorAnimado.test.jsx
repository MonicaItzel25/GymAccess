import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import ValorAnimado from './ValorAnimado';

describe('Valor animado de los indicadores', () => {
  afterEach(() => {
    delete window.matchMedia;
  });

  it('test_muestra_el_valor_final_si_no_se_puede_animar', () => {
    render(<p data-testid="v"><ValorAnimado valor="12" /></p>);

    expect(screen.getByTestId('v').textContent).toBe('12');
  });

  it('test_muestra_el_valor_final_con_reduccion_de_movimiento', () => {
    window.matchMedia = () => ({ matches: true });
    render(<p data-testid="v"><ValorAnimado valor="$1,250.00" /></p>);

    expect(screen.getByTestId('v').textContent).toBe('$1,250.00');
  });

  it('test_termina_siempre_en_el_valor_real', async () => {
    window.matchMedia = () => ({ matches: false });
    render(<p data-testid="v"><ValorAnimado valor="40" /></p>);

    await waitFor(() => expect(screen.getByTestId('v').textContent).toBe('40'), { timeout: 2000 });
  });

  it('test_no_altera_textos_que_no_son_cifras', () => {
    window.matchMedia = () => ({ matches: false });
    render(<p data-testid="v"><ValorAnimado valor="N/D" /></p>);

    expect(screen.getByTestId('v').textContent).toBe('N/D');
  });
});
