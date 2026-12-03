// Pruebas de la figura humana con las zonas de la rutina activa.

import { describe, it, expect } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import CuerpoZonas, { zonasDeEjercicios } from './CuerpoZonas';

const ej = (grupo) => ({ nombre: 'x', grupo_muscular: grupo });

describe('Zonas a partir de los ejercicios', () => {
  it('test_reconoce_grupos_con_tildes_y_mayusculas', () => {
    const { conteo } = zonasDeEjercicios([ej('Pecho'), ej('PECTORALES'), ej('Glúteos')]);

    expect(conteo).toMatchObject({ pecho: 2, gluteos: 1 });
  });

  it('test_un_grupo_amplio_activa_varias_zonas', () => {
    const { conteo } = zonasDeEjercicios([ej('Pierna'), ej('Brazos'), ej('Espalda')]);

    expect(Object.keys(conteo).sort()).toEqual([
      'antebrazos', 'biceps', 'cuadriceps', 'dorsales', 'isquiotibiales', 'trapecio', 'triceps',
    ]);
  });

  it('test_cuerpo_completo_y_grupos_desconocidos_se_separan', () => {
    const resultado = zonasDeEjercicios([ej('General'), ej('Cardio'), ej(null), ej('')]);

    expect(resultado.general).toBe(1);
    expect(resultado.sinZona).toEqual(['Cardio']);
    expect(resultado.conteo).toEqual({});
  });
});

describe('Cuerpo con zonas', () => {
  const rutina = {
    nombre: 'Fuerza base',
    ejercicios: [ej('Pecho'), ej('Pecho'), ej('Pecho'), ej('Pierna'), ej('Cardio')],
  };

  it('test_resalta_las_zonas_en_frente_y_espalda_con_su_intensidad', () => {
    const { container } = render(<CuerpoZonas rutina={rutina} />);

    expect(container.querySelectorAll('.cuerpo-vista')).toHaveLength(2);
    expect(container.querySelector('.zona.nivel-3')).not.toBeNull(); // pecho: 3 ejercicios
    expect(container.querySelectorAll('.zona.nivel-1').length).toBeGreaterThanOrEqual(2); // piernas
    expect(screen.getByText('Rutina activa: Fuerza base')).toBeTruthy();
  });

  it('test_la_leyenda_lista_cada_zona_con_sus_ejercicios_y_los_grupos_sin_mapa', () => {
    render(<CuerpoZonas rutina={rutina} />);

    const leyenda = within(screen.getByRole('list', { name: 'Zonas que trabaja la rutina activa' }));
    expect(leyenda.getByText('Pecho').closest('li').textContent).toContain('3 ejercicios');
    expect(leyenda.getByText('Cuádriceps').closest('li').textContent).toContain('1 ejercicio');
    expect(screen.getByText('Sin zona en el mapa: Cardio')).toBeTruthy();
  });

  it('test_al_pasar_sobre_una_zona_se_resalta_y_atenua_las_demas', () => {
    const { container } = render(<CuerpoZonas rutina={rutina} />);

    fireEvent.mouseEnter(screen.getByText('Pecho').closest('li'));
    expect(container.querySelector('.zona.resaltada')).not.toBeNull();
    expect(container.querySelector('.zona.atenuada')).not.toBeNull();

    fireEvent.mouseLeave(screen.getByText('Pecho').closest('li'));
    expect(container.querySelector('.zona.resaltada')).toBeNull();
  });

  it('test_marca_las_tres_zonas_principales_una_sola_vez', () => {
    const { container } = render(<CuerpoZonas rutina={rutina} />);

    expect(container.querySelectorAll('.cuerpo-marca').length).toBeLessThanOrEqual(3);
    expect(container.querySelectorAll('.cuerpo-marca').length).toBeGreaterThan(0);
  });

  it('test_sin_rutina_activa_no_hay_zonas', () => {
    const { container } = render(<CuerpoZonas rutina={null} />);

    expect(screen.getByText('Sin rutina activa: no hay zonas por trabajar.')).toBeTruthy();
    expect(container.querySelector('.zona')).toBeNull();
  });

  it('test_cuerpo_completo_ilumina_todas_las_zonas_suavemente', () => {
    const { container } = render(<CuerpoZonas rutina={{ nombre: 'Circuito', ejercicios: [ej('General')] }} />);

    expect(container.querySelectorAll('.zona.nivel-1').length).toBeGreaterThan(8);
    expect(screen.getByText(/Cuerpo completo/)).toBeTruthy();
  });

  it('test_una_rutina_sin_grupos_lo_indica', () => {
    render(<CuerpoZonas rutina={{ nombre: 'Vacía', ejercicios: [ej(null)] }} />);

    expect(screen.getByText('La rutina activa aún no indica grupos musculares.')).toBeTruthy();
  });
});
