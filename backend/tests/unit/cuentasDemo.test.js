import { describe, it, expect } from 'vitest';
import {
  armarCuentas, generarPassword, correoDe,
} from '../../../database/cuentas-demo.lib.mjs';
import { validarDestino } from '../../../database/sembrar-cuentas-demo.mjs';

describe('Cuentas de demostración', () => {
  const cuentas = armarCuentas();
  const por = (rol) => cuentas.filter((c) => c.rol === rol);

  it('test_arma_10_clientes_7_entrenadores_y_2_recepcionistas', () => {
    expect(por('cliente')).toHaveLength(10);
    expect(por('entrenador')).toHaveLength(7);
    expect(por('recepcionista')).toHaveLength(2);
  });

  it('test_todos_los_correos_son_gmail_y_no_se_repiten', () => {
    const correos = cuentas.map((c) => c.correo);
    expect(correos.every((c) => c.endsWith('@gmail.com'))).toBe(true);
    expect(new Set(correos).size).toBe(correos.length);
  });

  it('test_las_contrasenas_cumplen_la_politica_del_sistema', () => {
    for (const c of cuentas) {
      expect(c.password.length, `largo de ${c.correo}`).toBeGreaterThanOrEqual(8);
      expect(c.password, `mayúscula de ${c.correo}`).toMatch(/[A-Z]/);
      expect(c.password, `número de ${c.correo}`).toMatch(/\d/);
    }
  });

  it('test_las_contrasenas_son_distintas_entre_cuentas', () => {
    expect(new Set(cuentas.map((c) => c.password)).size).toBe(cuentas.length);
  });

  it('test_el_correo_no_lleva_tildes_ni_espacios', () => {
    expect(correoDe('Andrés', 'Villaseñor')).toBe('andres.villasenor.demo@gmail.com');
    expect(generarPassword()).toHaveLength(12);
  });

  it('test_rechaza_sembrar_en_una_base_distinta_a_pruebas_sin_confirmar', () => {
    expect(() => validarDestino({ DB_HOST: 'x', DB_NAME: 'gym_db' })).toThrow(/CONFIRMAR_PRODUCCION/);
    expect(() => validarDestino({ DB_HOST: 'x', DB_NAME: 'gym_db', CONFIRMAR_PRODUCCION: 'si' })).not.toThrow();
    expect(() => validarDestino({ DB_HOST: '127.0.0.1', DB_NAME: 'gym_db_pruebas' })).not.toThrow();
  });
});
