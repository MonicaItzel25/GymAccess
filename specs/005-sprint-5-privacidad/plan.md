# Plan de implementación: Privacidad y datos biométricos (Sprint 5)

**Rama**: `005-sprint-5-privacidad` | **Fecha**: 2026-11-30 (actualizado 2026-12-01) | **Especificación**: [spec.md](./spec.md)

**Entrada**: `specs/005-sprint-5-privacidad/spec.md`

## Resumen

Aviso de privacidad versionado y público, consentimientos de clientes y del personal, consentimiento biométrico independiente con revocación, y auditoría de cada operación en la misma transacción. Implementado y publicado.

## Contexto técnico

- **Lenguaje y versión**: JavaScript con ES Modules; Node.js 24.
- **Dependencias principales**: Express, `express-validator`, `mysql2`; React 18 con Vite. Sin dependencias nuevas.
- **Almacenamiento**: MySQL en desarrollo y TiDB Cloud en producción; migración `009_crear_consentimientos.sql`.
- **Pruebas**: Vitest y Supertest (backend); Vitest y Testing Library (frontend), solo contra `gym_db_pruebas`.
- **Plataforma**: aplicación web en Render.
- **Tipo de proyecto**: aplicación web (frontend y backend).
- **Objetivos de rendimiento**: sin objetivos propios; la validación del consentimiento añade una consulta por operación.
- **Restricciones**: no exponer representaciones faciales; no borrar historial; no modificar migraciones anteriores.
- **Alcance**: 6 historias, 15 requisitos funcionales.

## Comprobación de la constitución

| Principio | Cómo se cumple | Resultado |
|---|---|---|
| I. Capas con API REST | La interfaz consume la API; solo el backend usa MySQL | Cumple |
| II. Backend como autoridad | Consentimientos y permisos exigidos en el servidor | Cumple |
| III. Persistencia migrable y auditable | Migración nueva; consentimiento, revocación y rostro en transacciones con su auditoría | Cumple (corregido en PR #19 y #21) |
| IV. Datos sensibles | Autorización documentada antes del rostro; descriptores fuera de respuestas y auditoría | Cumple |
| V. Alcance y pruebas | Pruebas por historia y regresión completa | Cumple |

**Antes del diseño**: sin violaciones. **Después**: la revisión detectó dos incumplimientos del principio III, ya corregidos y probados.

## Estructura del proyecto

### Documentación de la función

```text
specs/005-sprint-5-privacidad/
├── spec.md, plan.md, tasks.md
├── research.md, data-model.md, quickstart.md
├── contracts/api.md
├── analisis.md, speckit-ejecucion.md
└── checklists/            # requirements.md, privacidad.md
```

### Código fuente

```text
backend/src/
├── content/aviso-privacidad/v1.md
├── models/consentimiento.model.js, rostro.model.js
├── services/aviso.service.js, privacidad.service.js, rostro.service.js, cliente.service.js
├── controllers/privacidad.controller.js
├── routes/privacidad.routes.js
├── validators/privacidad.validators.js
└── middlewares/privacyNotice.js
frontend/src/
├── pages/AvisoPrivacidad.jsx, Clientes.jsx, RegistrarRostro.jsx
└── components/AvisoTexto.jsx, AceptacionAviso.jsx, ConsentimientoCampo.jsx, ConsentimientosCliente.jsx
database/migrations/009_crear_consentimientos.sql
```

**Decisión de estructura**: se mantiene el monorepo de tres partes (`backend/`, `frontend/`, `database/`).

## Decisiones y artefactos

[research.md](./research.md) · [data-model.md](./data-model.md) · [contracts/api.md](./contracts/api.md) · [quickstart.md](./quickstart.md). Se elaboraron después de implementar.

## Seguimiento de complejidad

Sin violaciones de la constitución que justificar.

## Riesgos

| Riesgo | Respuesta |
|---|---|
| Rostros guardados antes del sprint dejan de abrir | Registrar el consentimiento desde la ficha; autorización manual mientras tanto |
| El aviso no está revisado legalmente ni incluye las políticas PR-01 a PR-03 | Declararlo; publicar la versión 2 tras revisión |
| La conservación de un año no se aplica automáticamente | Procedimiento manual del responsable; función futura |
