# Tareas: Sprint 5 — Privacidad

**Entrada**: [spec.md](./spec.md) y [plan.md](./plan.md). Las pruebas se escriben antes del código.

## Fase 1: Base

- [X] T001 Redactar `backend/src/content/aviso-privacidad/v1.md` (responsable, datos, finalidades, biometría, derechos y contacto por definir)
- [X] T002 Crear `database/migrations/009_crear_consentimientos.sql`
- [X] T003 Con autorización y respaldo, aplicar la `009` solo en `gym_db_pruebas` y actualizar `vaciarTablas()` y los ayudantes de prueba
- [X] T004 Modelo y servicio de consentimientos con auditoría en la misma transacción

## Fase 2: US1 — Aviso público

- [X] T005 [US1] Pruebas y endpoint `GET /api/privacidad/aviso`
- [X] T006 [US1] Pantalla pública `/aviso-privacidad` con pruebas

## Fase 3: US2 — Alta de clientes

- [X] T007 [US2] Pruebas: alta sin consentimiento 400; cliente y consentimiento juntos
- [X] T008 [US2] Exigir el consentimiento en el alta y permitir registrarlo a clientes existentes
- [X] T009 [US2] Casilla y enlace al aviso en la pantalla Clientes

## Fase 4: US3 — Rostro

- [X] T010 [US3] Pruebas: sin consentimiento 409; rostro sin consentimiento no se identifica
- [X] T011 [US3] Validar en registro e identificación
- [X] T012 [US3] Bloquear la cámara hasta registrar el consentimiento en la pantalla de rostro

## Fase 5: US4 y US5 — Revocación y consulta

- [X] T013 [US4] Pruebas de revocación, historial conservado y permisos
- [X] T014 [US4] Revocación transaccional que elimina el descriptor
- [X] T015 [US5] Historial de consentimientos para el administrador, con pantalla y pruebas

## Fase 6: US6 — Personal

- [X] T016 [US6] Pruebas: 403 `AVISO_PENDIENTE` hasta aceptar; nueva versión
- [X] T017 [US6] Middleware, endpoints y pantalla de aceptación

## Fase 7: Cierre

- [X] T018 Verificar que ninguna respuesta ni registro incluye descriptores
- [X] T019 Suites completas y recorrido en el navegador
- [X] T020 Alinear documentación, Jira y Notion

## Fase 8: Convergencia (revisión posterior)

- [X] T021 [US3] Prueba de revocación simultánea y de fallo de auditoría al registrar un rostro (`backend/tests/contract/rostros-revocacion.contract.test.js`)
- [X] T022 [US3] Registrar el rostro en una transacción que bloquea el consentimiento vigente y escribe la auditoría (SC-003, FR-012)
- [X] T023 Completar `research.md`, `data-model.md`, `contracts/api.md`, `quickstart.md` y las listas de revisión

## Dependencias

Fase 1 antes que todo. US2 y US3 antes que US4. US6 al final, porque afecta a todas las rutas.

## Notas de ejecución (2026-11-30)

- Migración `009` aplicada solo en `gym_db_pruebas`, con respaldo previo.
- Backend y frontend: suites completas aprobadas; script de validación con datos 58/58.
- T019: recorrido en Chrome sin ventana, 21/21, con cámara simulada. Detectó que el aviso era ilegible; se corrigió.
- T020: documentos, Jira y Notion actualizados el 30 nov.
- Publicado el 30 nov: migraciones `008` y `009` aplicadas en producción y PR #5 fusionado.
