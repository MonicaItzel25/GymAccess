# Plan de implementación: Despliegue y seguridad (Sprint 6)

**Rama**: `006-sprint-6-despliegue-seguridad` | **Fecha**: 2026-12-01 | **Especificación**: [spec.md](./spec.md)

## Resumen

Endurecer el sistema publicado, comprobar respaldos, aplicar mínimo privilegio, auditar y documentar la entrega.

## Contexto técnico

- **Lenguaje**: JavaScript (ES Modules), Node.js 24.
- **Dependencias**: las actuales; ninguna nueva (D-04).
- **Almacenamiento**: TiDB Cloud (producción), MySQL local.
- **Pruebas**: Vitest y Supertest, solo `gym_db_pruebas`.
- **Plataforma**: Render, plan gratuito; una instancia.
- **Rendimiento**: sin objetivos nuevos.
- **Restricciones**: sin tablas nuevas; cambios en producción solo con autorización y respaldo.

## Comprobación de la constitución

| Principio | Aplicación | Resultado |
|---|---|---|
| I. Capas | Sin cambios de arquitectura | Cumple |
| II. Backend como autoridad | Protecciones en el servidor | Cumple |
| III. Persistencia | Sin migraciones; no se borran registros | Cumple |
| IV. Datos sensibles | Respaldos fuera del repositorio; errores sin valores | Cumple con riesgo: el respaldo no va cifrado |
| V. Alcance y pruebas | Solo S6; pruebas y regresión | Cumple |

## Estructura

```text
backend/src/config/environment.js          # variables críticas
backend/src/middlewares/security.js        # encabezados y límite
database/backup-produccion.mjs
database/verificar-respaldo.mjs
database/crear-usuario-app.mjs
docs/despliegue-render-tidb.md
specs/006-sprint-6-despliegue-seguridad/   # auditoria-seguridad.md, matriz-pruebas.md
```

## Seguimiento de complejidad

Sin violaciones que justificar.

## Riesgos

| Riesgo | Respuesta |
|---|---|
| La validación impide arrancar en el alojamiento | Exigir solo variables ya configuradas; comprobar tras publicar y revertir si falla |
| El límite bloquea a usuarios legítimos | Márgenes amplios por dirección real |
| Actualizar dependencias rompe algo | Solo cambios compatibles y regresión completa |
| El usuario limitado deja sin funcionar la app | Probar antes; conservar el usuario anterior |
