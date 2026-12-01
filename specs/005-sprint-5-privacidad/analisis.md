# Análisis de consistencia: Sprint 5

**Fecha**: 30 de noviembre de 2026 (después de implementar). **Método**: instrucciones de `.opencode/commands/speckit.analyze.md`, con `check-prerequisites.ps1`, ejecutadas manualmente; no se lanzó el comando desde OpenCode. El análisis fue de solo lectura y las correcciones se aplicaron después con autorización.

| ID | Categoría | Severidad | Hallazgo | Estado |
|---|---|---|---|---|
| B1 | Constitución (III) | Crítica | El consentimiento del cliente y la aceptación del personal se guardaban aunque fallara la auditoría; T004 exigía la misma transacción | Corregido en el código, con pruebas |
| B2 | Inconsistencia | Alta | `spec.md` indicaba «sin publicar» | Corregido |
| B3 | Subespecificación | Media | Los requisitos estaban en un párrafo, sin relación con tareas | Corregido: tabla de trazabilidad |
| B4 | Subespecificación | Media | Faltaban casos límite | Corregido |
| B5 | Artefactos | Baja | Sin `research.md`, `data-model.md`, contratos, guía ni listas | Corregido después: artefactos agregados |
| B6 | Constitución (III) y SC-003 | Alta | Un registro facial simultáneo a la revocación podía dejar el descriptor guardado, y se guardaba aunque fallara la auditoría; no detectado en el primer análisis | Corregido, con pruebas que reprodujeron ambos fallos |

**Cobertura**: 15 requisitos funcionales con tareas asociadas (100%), 23 tareas.

## Segunda pasada (1 de diciembre de 2026)

Tras las aclaraciones y la reorganización.

| ID | Categoría | Severidad | Hallazgo | Estado |
|---|---|---|---|---|
| B7 | Cobertura | Media | El aviso versión 1 no informa las políticas PR-01 a PR-03 | Corregido con el aviso versión 2; falta revisión legal |
| B8 | Constitución (III) | Baja | PR-01 debe cumplirse anonimizando, no borrando historial | Redactado así; falta procedimiento |

**Cobertura**: 15 requisitos funcionales con tareas (100%), 25 tareas. Sin hallazgos críticos abiertos.
