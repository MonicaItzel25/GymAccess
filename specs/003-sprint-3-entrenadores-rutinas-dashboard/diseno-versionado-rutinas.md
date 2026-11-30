# Diseño: versionado de rutinas (FR-015)

**Fecha**: 2026-11-26 | **Estado**: implementado el 2026-11-30; migración `008` aplicada en `gym_db_pruebas`; pendiente en la base de producción
**SQL**: [008_versionar_rutinas.sql](../../database/migrations/008_versionar_rutinas.sql)

## 1. Reglas aprobadas

1. La rutina conserva su identificador principal.
2. Los cambios de nombre o de composición de ejercicios generan una versión nueva.
3. Los cambios de estado solo se registran en auditoría.
4. Las versiones anteriores son inmutables.
5. Cada versión conserva todos los parámetros y datos descriptivos de sus ejercicios.
6. El cliente consulta únicamente la versión actual de su rutina activa.
7. El entrenador puede consultar el historial de las rutinas que tiene permitido gestionar.
8. El administrador no obtiene acceso al historial individual: la matriz de permisos no lo contempla (aclaración Q4).
9. Una rutina puede conservar ejercicios desactivados después de haberse incluido; no se permite agregar ejercicios nuevos que estén desactivados (RN-008).

## 2. Numeración

- Migraciones reales: `001`–`007`. La siguiente libre es la `008`.
- La documentación de Sprint 4 propone `008_crear_notificaciones_sprint4.sql`, que no existe. Como este cambio se aplica antes, **toma la `008`** y la de Sprint 4 deberá ser la `009`.
- Los documentos de Sprint 4 no se modifican aquí; se actualizarán al trabajar ese sprint.

## 3. Modelo

```text
clientes 1 ──< rutinas >── 1 entrenadores
                  │ 1
                  └──< rutina_versiones >── 1 entrenadores (autor de la versión)
                            │ 1
                            └──< rutina_version_ejercicios >── 1 ejercicios

rutinas 1 ──< ejercicio_rutina   (heredada: se conserva y dejará de escribirse)
```

| Tabla | Clave primaria | Claves foráneas | Índices |
|---|---|---|---|
| `rutina_versiones` | (`id_rutina`, `numero_version`) | `id_rutina` → `rutinas`; `id_entrenador` → `entrenadores` | `idx_rutina_versiones_entrenador` |
| `rutina_version_ejercicios` | `id_version_ejercicio` | (`id_rutina`, `numero_version`) → `rutina_versiones`; `id_ejercicio` → `ejercicios` | `idx_version_ejercicios_version`, `idx_version_ejercicios_ejercicio` |

Las claves foráneas usan `ON DELETE RESTRICT ON UPDATE CASCADE`, como en `007`, **excepto** `fk_version_ejercicios_version`, que usa `ON UPDATE RESTRICT` para que no pueda cambiarse la identificación de una versión que ya tiene composición.

### Decisiones de diseño

- **Tablas nuevas en lugar de columnas en `ejercicio_rutina`**: la migración solo añade y no altera datos existentes. El alta y la edición del código actual seguirían funcionando, pero no las pruebas ni el sembrado (riesgos R-02 y R-03).
- **Versión actual = número mayor**: no se añade `rutinas.version_actual`, que sería un dato derivado y crearía una referencia circular.
- **`rutinas.nombre`** sigue siendo el nombre actual para los listados; cada versión conserva el suyo.
- **Orden repetido**: no se impone unicidad en `orden`, porque hoy no existe y podría impedir la copia de datos.
- **Inmutabilidad**: la garantiza la aplicación (no habrá `UPDATE` ni `DELETE` sobre estas tablas). No se añaden triggers, que no forman parte de las convenciones del proyecto e impedirían limpiar la base de pruebas.

## 4. Conservación de los datos existentes

- Cada rutina existente genera una versión 1 con `origen = 'migracion'`, con su nombre, autor y ejercicios actuales, incluidos los desactivados.
- `ejercicio_rutina` queda intacta como copia de referencia.
- Los dos `INSERT` van en una transacción y se omiten las filas ya copiadas.

**Límites de la copia**

- Los ejercicios sobrescritos por ediciones anteriores no pueden recuperarse.
- Los datos del catálogo serán los del momento de migrar, no los de cuando se creó la rutina.
- `id_entrenador` es quien creó la rutina; no se sabe quién hizo la última edición.
- `fecha_version` es aproximada: `fecha_actualizacion` también cambia al activar o desactivar.

## 5. Riesgos

Resultado de la revisión estática del 2026-11-26: no se encontraron incompatibilidades de tipos, claves, motor, cotejamiento ni nombres de restricciones. El SQL no se ha ejecutado ni se comprobó la versión del servidor.

| ID | Nivel | Riesgo | Mitigación |
|---|---|---|---|
| R-01 | Crítico | Con el SQL en `database/migrations/`, `npm run migrar` lo aplicaría sobre `gym_db`, junto con cualquier otra migración pendiente allí | Moverlo solo al aplicar y usar únicamente `--env-file=.env.test` |
| R-02 | Alto | Con rutinas versionadas, `vaciarTablas()` fallaría al borrarlas por las claves nuevas: se romperían las pruebas del backend y el sembrado | T117 lista junto con T115, antes de cualquier prueba o sembrado |
| R-03 | Alto | Una rutina editada por el código actual después de migrar dejaría la versión 1 desactualizada, y repetir los `INSERT` no la corrige | Backend detenido; entregar migración y código juntos |
| R-04 | Medio | `migrate.mjs` no cierra la conexión si falla: el proceso puede quedar colgado con la transacción abierta y bloqueos | Interrumpir con `Ctrl+C`, que revierte la transacción |
| R-05 | Medio | Los `CREATE TABLE` se confirman solos y, con `IF NOT EXISTS`, se aceptaría en silencio una tabla previa con otra estructura | Comprobar antes que no existan |
| R-06 | Medio | Comparar solo totales no detecta valores mal copiados | Aplicar todas las consultas de la sección 7 |
| R-07 | Medio | Sin respaldo de la base, un error de datos no puede deshacerse | Antes de aplicar, volcar `gym_db_pruebas` o declarar desechables sus datos |
| R-08 | Bajo | `orden` es `SMALLINT` y el validador actual no fija máximo | Limitarlo en T120 |

## 6. Aplicación (requiere autorización expresa)

**Antes**

1. Haber completado la validación manual de US5 ([validacion-manual-us5.md](./validacion-manual-us5.md)), prevista con el esquema actual.
2. Respaldo del proyecto y decisión sobre los datos de `gym_db_pruebas` (R-07).
3. Detener backend, pruebas y cualquier proceso que use la base (R-03).
4. Comprobar en solo lectura que la base es `gym_db_pruebas`, que `migraciones` contiene `001`–`007` y las dos semillas, y que no existen `rutina_versiones` ni `rutina_version_ejercicios`. Si algo no se cumple, **detenerse**: `002`, `003` y las semillas contienen `USE gym_db;`.
5. Tener preparado el cambio de T117, que borra `rutina_version_ejercicios` y después `rutina_versiones`, antes que `rutinas`, `ejercicios` y `entrenadores`.

**Aplicar**

6. Mover el archivo a `database/migrations/` y quitar la marca de propuesta.
7. Desde `backend/`: `node --env-file=.env.test ../database/migrate.mjs`. **Nunca** `npm run migrar`.

**Después**

8. Verificar con la sección 7.
9. Incorporar T117. No ejecutar pruebas ni sembrado antes, ni incorporar T117 sin la migración aplicada, porque borraría tablas inexistentes.
10. Mantener el backend detenido hasta entregar el código nuevo (T118–T120).

**`gym_db` queda fuera de este procedimiento.**

## 7. Verificación posterior (solo lectura, recién migrada)

Todas las consultas de conteo deben devolver `0`; la última, dos totales iguales.

```sql
-- 1) Rutinas sin versión.
SELECT COUNT(*) FROM rutinas r
LEFT JOIN rutina_versiones v ON v.id_rutina = r.id_rutina
WHERE v.id_rutina IS NULL;

-- 2) Nombre o autor distintos en la versión 1.
SELECT COUNT(*) FROM rutinas r
JOIN rutina_versiones v ON v.id_rutina = r.id_rutina AND v.numero_version = 1
WHERE v.nombre <> r.nombre OR v.id_entrenador <> r.id_entrenador;

-- 3) Ejercicios heredados sin una copia idéntica en sus parámetros.
SELECT COUNT(*) FROM ejercicio_rutina er
WHERE NOT EXISTS (
  SELECT 1 FROM rutina_version_ejercicios c
  WHERE c.id_rutina = er.id_rutina AND c.numero_version = 1
    AND c.id_ejercicio = er.id_ejercicio AND c.orden = er.orden
    AND c.series = er.series AND c.repeticiones = er.repeticiones
    AND c.peso_recomendado <=> er.peso_recomendado
    AND c.descanso_segundos <=> er.descanso_segundos
    AND c.instrucciones <=> er.instrucciones
);

-- 4) Datos descriptivos distintos a los del catálogo.
SELECT COUNT(*) FROM rutina_version_ejercicios c
JOIN ejercicios e ON e.id_ejercicio = c.id_ejercicio
WHERE c.nombre_ejercicio <> e.nombre
   OR c.descripcion_ejercicio <> e.descripcion
   OR NOT (c.grupo_muscular <=> e.grupo_muscular);

-- 5) Ambos totales deben coincidir.
SELECT (SELECT COUNT(*) FROM ejercicio_rutina)          AS heredados,
       (SELECT COUNT(*) FROM rutina_version_ejercicios) AS copiados;
```

## 8. Recuperación ante fallos

MySQL confirma cada `CREATE TABLE` de forma inmediata; solo los dos `INSERT` pueden revertirse juntos. Antes de repetir, cerrar el proceso del migrador y revisar el estado real de las tablas y de `migraciones`.

| Fallo en | Estado resultante | Acción |
|---|---|---|
| Primer `CREATE TABLE` | Nada creado | Corregir la causa y repetir |
| Segundo `CREATE TABLE` | Queda la primera tabla, vacía | Revisar su estructura, corregir y repetir |
| Cualquier `INSERT` | Tablas creadas; datos sin confirmar | `Ctrl+C`, comprobar que están vacías, corregir y repetir |
| Registro en `migraciones` | Datos confirmados, migración sin anotar | Verificar (sección 7) y repetir; no duplica si el backend siguió detenido |
| Verificación posterior | Migración anotada | El migrador no la repetirá: revertir con autorización o corregir con una migración nueva |

**Reversión completa** (requiere autorización): eliminar `rutina_version_ejercicios`, después `rutina_versiones` y por último el registro de la `008` en `migraciones`. Se perderían las versiones creadas después de migrar y habría que retirar el cambio de T117.

## 9. Comportamiento previsto de la aplicación

- **Alta**: crea la rutina y la versión 1 en una transacción.
- **Edición**: bloquea la fila de `rutinas`, compara con la versión actual y, si cambió el nombre o la composición, inserta la versión siguiente y actualiza `rutinas.nombre`. Sin cambios reales no se crea versión.
- **Composición**: ejercicio, orden, series, repeticiones, peso, descanso e instrucciones. Un cambio solo en el catálogo no crea versión.
- **Ejercicios desactivados**: en una edición se admiten los que ya figuran en la versión actual; se rechazan los que no figuren en ella, aunque aparecieran en una versión anterior. En el alta se rechaza cualquier ejercicio desactivado.
- **Estado**: activar o desactivar no crea versión.
- **Lectura**: `GET /api/rutinas/:id` devuelve la versión actual.
- **Historial**: solo el entrenador con perfil activo y asignación vigente.
- **Administrador y recepcionista**: sin acceso a rutinas individuales ni a su historial.
- **Cliente (US6)**: únicamente la versión actual de su rutina activa.

## 10. Resultado y pendientes

- Aplicada en `gym_db_pruebas` el 2026-11-30, con respaldo previo. La base de pruebas no tenía rutinas: la copia de datos se verifica con una prueba automática que ejecuta los dos `INSERT` de la migración.
- Decisión aplicada: no se puede añadir otra aparición de un ejercicio desactivado.
- Pendiente: aplicar la `008` en la base de producción **antes** de publicar el código (requiere autorización).
- Opcional: que `migrate.mjs` cierre la conexión al fallar (R-04).
