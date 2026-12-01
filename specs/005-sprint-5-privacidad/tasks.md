# Tareas: Sprint 5 — Privacidad

**Entrada**: [spec.md](./spec.md) y [plan.md](./plan.md). Las pruebas se escriben antes del código.

## Fase 1: Base

- [X] T001 Redactar `backend/src/content/aviso-privacidad/v1.md` (responsable, datos, finalidades, biometría, derechos y contacto por definir)
- [X] T002 Crear `database/migrations/009_crear_consentimientos.sql`
- [X] T003 Con autorización y respaldo, aplicar la `009` solo en `gym_db_pruebas` y actualizar `vaciarTablas()` y los ayudantes de prueba
- [X] T004 Modelo y servicio de consentimientos con auditoría en la misma transacción — `backend/src/models/consentimiento.model.js`, `backend/src/services/privacidad.service.js`

## Fase 2: US1 — Aviso público

- [X] T005 [US1] Pruebas y endpoint `GET /api/privacidad/aviso` — `backend/tests/contract/privacidad.contract.test.js`, `backend/src/routes/privacidad.routes.js`
- [X] T006 [US1] Pantalla pública `/aviso-privacidad` con pruebas — `frontend/src/pages/AvisoPrivacidad.jsx`

## Fase 3: US2 — Alta de clientes

- [X] T007 [US2] Pruebas: alta sin consentimiento 400; cliente y consentimiento juntos — `backend/tests/contract/privacidad.contract.test.js`
- [X] T008 [US2] Exigir el consentimiento en el alta y permitir registrarlo a clientes existentes — `backend/src/services/cliente.service.js`, `backend/src/services/privacidad.service.js`
- [X] T009 [US2] Casilla y enlace al aviso en la pantalla Clientes — `frontend/src/pages/Clientes.jsx`

## Fase 4: US3 — Rostro

- [X] T010 [US3] Pruebas: sin consentimiento 409; rostro sin consentimiento no se identifica — `backend/tests/contract/privacidad.contract.test.js`
- [X] T011 [US3] Validar en registro e identificación — `backend/src/services/rostro.service.js`, `backend/src/models/rostro.model.js`
- [X] T012 [US3] Bloquear la cámara hasta registrar el consentimiento en la pantalla de rostro — `frontend/src/pages/RegistrarRostro.jsx`

## Fase 5: US4 y US5 — Revocación y consulta

- [X] T013 [US4] Pruebas de revocación, historial conservado y permisos — `backend/tests/contract/privacidad.contract.test.js`
- [X] T014 [US4] Revocación transaccional que elimina el descriptor — `backend/src/services/privacidad.service.js`
- [X] T015 [US5] Historial de consentimientos para el administrador, con pantalla y pruebas — `frontend/src/components/ConsentimientosCliente.jsx`

## Fase 6: US6 — Personal

- [X] T016 [US6] Pruebas: 403 `AVISO_PENDIENTE` hasta aceptar; nueva versión — `backend/tests/contract/privacidad.contract.test.js`
- [X] T017 [US6] Middleware, endpoints y pantalla de aceptación — `backend/src/middlewares/privacyNotice.js`, `frontend/src/components/AceptacionAviso.jsx`

## Fase 7: Cierre

- [X] T018 Verificar que ninguna respuesta ni registro incluye descriptores — `backend/tests/contract/privacidad.contract.test.js`
- [X] T019 Suites completas y recorrido en el navegador — `frontend/src/components/Privacidad.test.jsx`
- [X] T020 Alinear documentación, Jira y Notion — `docs/`

## Fase 8: Convergencia (revisión posterior)

- [X] T021 [US3] Prueba de revocación simultánea y de fallo de auditoría al registrar un rostro (`backend/tests/contract/rostros-revocacion.contract.test.js`)
- [X] T022 [US3] Registrar el rostro en una transacción que bloquea el consentimiento vigente y escribe la auditoría (SC-003, FR-012) — `backend/src/services/rostro.service.js`
- [X] T023 Completar `research.md`, `data-model.md`, `contracts/api.md`, `quickstart.md` y las listas de revisión — `specs/005-sprint-5-privacidad/`

- [X] T024 Registrar las aclaraciones del 1 de diciembre y las políticas del responsable — `specs/005-sprint-5-privacidad/spec.md`
- [X] T025 Publicar la versión 2 del aviso con menores, conservación y plazo de respuesta, y probarla — `backend/src/content/aviso-privacidad/v2.md`, `backend/tests/contract/privacidad.contract.test.js`

## Estrategia de implementación

MVP: fases 1 a 4 (aviso, alta con consentimiento y rostro). Después, revocación y consulta, y al final la aceptación del personal.

## Ejecución en paralelo

Tras la fase 1, T006 puede avanzar junto a T007 y T008; T012 junto a T015, por ser archivos distintos.

## Dependencias

Fase 1 antes que todo. US2 y US3 antes que US4. US6 al final, porque afecta a todas las rutas.

## Notas de ejecución (2026-11-30)

- Migración `009` aplicada solo en `gym_db_pruebas`, con respaldo previo.
- Backend y frontend: suites completas aprobadas; script de validación con datos 58/58.
- T019: recorrido en Chrome sin ventana, 21/21, con cámara simulada. Detectó que el aviso era ilegible; se corrigió.
- T020: documentos, Jira y Notion actualizados el 30 nov.
- Publicado el 30 nov: migraciones `008` y `009` aplicadas en producción y PR #5 fusionado.
