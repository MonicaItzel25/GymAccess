import { describe, it, expect } from 'vitest';
import { validarContrasena, generarContrasena } from './contrasena';

describe('Contraseñas', () => {
  it.each([
    ['', 'obligatoria'],
    ['Ab1', 'al menos 8'],
    ['abcdefg1', 'mayúscula'],
    ['Abcdefgh', 'número'],
  ])('test_rechaza_la_contrasena_%s', (texto, fragmento) => {
    expect(validarContrasena(texto)).toContain(fragmento);
  });

  it('test_acepta_una_contrasena_que_cumple_la_politica', () => {
    expect(validarContrasena('Gimnasio2026')).toBe('');
  });

  it('test_la_contrasena_generada_cumple_la_politica_y_cambia_cada_vez', () => {
    const generadas = Array.from({ length: 30 }, () => generarContrasena());

    for (const clave of generadas) {
      expect(clave).toHaveLength(12);
      expect(validarContrasena(clave)).toBe('');
    }
    expect(new Set(generadas).size).toBe(30);
  });
});
