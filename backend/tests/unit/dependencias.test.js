// La actualización de dependencias conserva las contraseñas guardadas y la
// comparación facial (Sprint 6, FR-010).

import { describe, it, expect } from 'vitest';
import bcrypt from 'bcrypt';
import { distancia, coinciden } from '../../src/utils/matchRostro.js';

// Hash creado con la versión 5 de bcrypt para la contraseña de prueba.
const HASH_ANTERIOR = '$2b$10$qd32Y2x.2xeHKgjWbvQAw.Ol0u27xBPjWL8CuS1YKNC5PFKfnDsYe';

describe('Dependencias actualizadas', () => {
  it('test_las_contrasenas_guardadas_siguen_siendo_validas', async () => {
    expect(await bcrypt.compare('Prueba1234', HASH_ANTERIOR)).toBe(true);
    expect(await bcrypt.compare('Prueba1235', HASH_ANTERIOR)).toBe(false);
  });

  it('test_la_distancia_facial_conserva_su_resultado', () => {
    // Valor obtenido con la función que se usaba antes.
    expect(distancia([0, 3, 0.5], [4, 0, 0.25])).toBe(5.006246098625197);
    expect(distancia(new Float32Array([1, 1]), [1, 1])).toBe(0);
    expect(coinciden([0.1, 0.2], [0.1, 0.2], 0.5)).toBe(true);
    expect(coinciden([0, 0], [1, 1], 0.5)).toBe(false);
  });

  it('test_rechaza_descriptores_de_distinto_tamano', () => {
    expect(() => distancia([1, 2], [1])).toThrow('distinto tamaño');
  });
});
