# Análisis de consistencia: Sprint 6

**Fecha**: 2026-12-01, **antes de implementar**. Instrucciones de `speckit.analyze`, aplicadas por el asistente.

| ID | Categoría | Severidad | Hallazgo | Estado |
|---|---|---|---|---|
| C1 | Subespecificación | Media | La especificación no fijaba los márgenes del límite | Fijados en `contracts/operaciones.md` |
| C2 | Constitución (IV) | Media | Los respaldos contienen datos sensibles y no se cifran | Abierto: declarado; guardar en carpeta personal |
| C3 | Ambigüedad | Baja | «Variables críticas» sin lista en la especificación | Definidas en el diseño (T004) |
| C4 | Dependencia externa | Media | T018 y T019 dependen del responsable | Declaradas en `tasks.md` |

**Cobertura**

| Requisito | Tareas |
|---|---|
| FR-001 | T002 |
| FR-002 | T003, T004 |
| FR-003 | T003 |
| FR-004 | T003, T015 |
| FR-005 | T003, T005 |
| FR-006 | T003, T006 |
| FR-007 | T007, T009 |
| FR-008 | T008, T009 |
| FR-009 | T010, T011 |
| FR-010 | T012 |
| FR-011 | T001, T013 |
| FR-012 | T015, T016 |
| FR-013 | T014 |
| FR-014 | T017–T019 |

14 de 14 requisitos con tareas; 19 tareas al analizar; después se agregaron T020 (D-05) y T021–T022 (D-06, FR-015). Sin hallazgos críticos.
