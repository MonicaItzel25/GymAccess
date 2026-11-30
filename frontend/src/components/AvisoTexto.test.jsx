// Pruebas de la presentación del aviso de privacidad como documento.

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import AvisoTexto from './AvisoTexto';

const notice = {
  version: 'v1',
  fecha: '2026-11-30',
  texto: [
    '# Aviso de prueba',
    'Propuesta académica.',
    '## Responsable',
    'Gimnasio de ejemplo.',
    '## Datos',
    '- Contacto: nombre y correo.\n- Un dato sin etiqueta',
    'Texto final de la sección.',
  ].join('\n\n'),
};

describe('Documento del aviso', () => {
  it('test_muestra_titulo_version_y_nota', () => {
    render(<AvisoTexto notice={notice} />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Aviso de prueba');
    expect(screen.getByText('Versión v1, vigente desde 2026-11-30')).toBeTruthy();
    expect(screen.getByText('Propuesta académica.').className).toBe('aviso-nota');
  });

  it('test_el_indice_enlaza_cada_seccion', () => {
    render(<AvisoTexto notice={notice} />);

    const links = within(screen.getByRole('navigation', { name: 'Contenido del aviso' }))
      .getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(['Responsable', 'Datos']);
    for (const link of links) {
      expect(document.querySelector(link.getAttribute('href'))).toBeTruthy();
    }
  });

  it('test_conserva_todo_el_texto_en_su_seccion', () => {
    render(<AvisoTexto notice={notice} />);

    const section = document.querySelector('#aviso-seccion-2');
    expect(section.textContent).toContain('Contacto: nombre y correo.');
    expect(section.textContent).toContain('Un dato sin etiqueta');
    expect(section.textContent).toContain('Texto final de la sección.');
    expect(section.querySelector('strong').textContent).toBe('Contacto:');
  });
});
