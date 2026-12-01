# Plan de implementación: Notificaciones, reportes y seguimiento administrativo (Sprint 4)

> **Estado al 30 de noviembre de 2026**: implementado y publicado. Donde este documento hable de propuestas o pendientes anteriores, prevalece [revision-cierre.md](./revision-cierre.md).

**Ramas**: `004-sprint-4-notificaciones`, `015-sprint-4-reportes` y `017-sprint-4-cierre`, fusionadas en `main`
**Fecha**: 2026-11-04
**Especificación**: [spec.md](./spec.md)

**Entrada**: `specs/004-sprint-4-notificaciones-reportes/spec.md`, decisiones D-01–D-12 confirmadas según su evidencia y directrices técnicas revisadas documentalmente para G-05. La aprobación formal del insumo de S4 (G-01) y del plan (G-05) no consta.

## Resumen

Módulo administrativo del Sprint 4 sobre la arquitectura existente: notificaciones persistentes de membresías y accesos rechazados, atención auditada, reportes derivados de los registros y exportación a Word. Este plan describe lo construido; la propuesta anterior queda en el historial de Git.

## Contexto técnico

- JavaScript con ES Modules; Node.js 24 con Express; React 18 con Vite; MySQL en desarrollo y TiDB Cloud en producción.
- Dependencia nueva: `docx` 9.5.1 con versión exacta. El programador usa un temporizador propio, sin dependencias.
- Persistencia: `database/migrations/010_crear_notificaciones.sql`.
- Pruebas: Vitest y Supertest (backend), Vitest y Testing Library (frontend), solo contra `gym_db_pruebas`.

## Comprobación de la constitución

| Principio | Aplicación | Resultado |
|---|---|---|
| I. Capas con API REST | La interfaz consume la API; la exportación se genera en el backend | Cumple |
| II. Backend como autoridad | Autenticación, roles y validación en cada ruta | Cumple |
| III. Persistencia migrable y auditable | Migración nueva; claves únicas; atención y auditoría en una transacción | Cumple |
| IV. Datos sensibles | Sin biometría ni datos de contacto en notificaciones y reportes | Cumple |
| V. Alcance y pruebas | Pruebas por historia y regresión completa | Cumple |

## Decisiones de diseño

1. **Revisión y recuperación**: al arrancar y a las 06:00 en `America/Mexico_City` (configurables). Genera lo omitido (D-11) y las alertas de accesos sin notificación. No se ejecuta con el servicio detenido.
2. **Unicidad**: una notificación por tipo, membresía y vencimiento, y una por acceso, mediante claves únicas.
3. **Renovación**: los avisos pendientes del periodo anterior pasan a «No aplicable» en la misma transacción. La generación usa lectura confirmada tras bloquear la membresía.
4. **Alertas de acceso**: un fallo al alertar no altera el resultado ni el registro del acceso.
5. **Atención**: bloqueo, cambio y auditoría en una transacción; un segundo intento responde 409; el registro del servidor anota solo el código del error.
6. **Reportes**: una definición por reporte alimenta la pantalla y el documento. Los rangos `DATETIME` usan la zona de la sesión de base de datos. Pagos separados por estado; adeudos actuales solo con saldo pendiente.
7. **Word**: documento completo en memoria antes de responder; límite de 5,000 filas (413).
8. **Permisos**: administrador, todo; recepción, solo avisos de membresía; demás roles, denegados.
9. **Inicio y dashboard**: el sprint no sustituyó las tarjetas de `Inicio.jsx`. **Enmienda del 30 de noviembre, pedida por el usuario** (PR #14): el inicio del administrador se rediseñó con indicadores que también muestra el dashboard; los reportes siguen aportando detalle, filtros y exportación.

## Riesgos vigentes

- El plan gratuito suspende el servicio: la revisión de las 06:00 puede no ocurrir y se recupera al arrancar.
- Varias descargas simultáneas cercanas a 5,000 filas podrían superar 512 MB.
- Las pruebas de escritura se ejecutan en MySQL local, no en TiDB.

## Estructura

```text
backend/src/{models,services,routes,validators}/   # notificacion*, reporte*, reportDocx.service.js
frontend/src/pages/                                # Notificaciones.jsx, Reportes.jsx
database/migrations/010_crear_notificaciones.sql
```
