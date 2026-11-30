# Tareas: Sprint 5 — Privacidad

**Entrada**: [spec.md](./spec.md) y [plan.md](./plan.md). Las pruebas se escriben antes del código.

## Fase 1: Base

- [ ] T001 Redactar `backend/src/content/aviso-privacidad/v1.md` (responsable, datos, finalidades, biometría, derechos y contacto por definir)
- [ ] T002 Crear `database/migrations/009_crear_consentimientos.sql`
- [ ] T003 Con autorización y respaldo, aplicar la `009` solo en `gym_db_pruebas` y actualizar `vaciarTablas()` y los ayudantes de prueba
- [ ] T004 Modelo y servicio de consentimientos con auditoría en la misma transacción

## Fase 2: US1 — Aviso público

- [ ] T005 [US1] Pruebas y endpoint `GET /api/privacidad/aviso`
- [ ] T006 [US1] Pantalla pública `/aviso-privacidad` con pruebas

## Fase 3: US2 — Alta de clientes

- [ ] T007 [US2] Pruebas: alta sin consentimiento 400; cliente y consentimiento juntos
- [ ] T008 [US2] Exigir el consentimiento en el alta y permitir registrarlo a clientes existentes
- [ ] T009 [US2] Casilla y enlace al aviso en la pantalla Clientes

## Fase 4: US3 — Rostro

- [ ] T010 [US3] Pruebas: sin consentimiento 409; rostro sin consentimiento no se identifica
- [ ] T011 [US3] Validar en registro e identificación
- [ ] T012 [US3] Bloquear la cámara hasta registrar el consentimiento en la pantalla de rostro

## Fase 5: US4 y US5 — Revocación y consulta

- [ ] T013 [US4] Pruebas de revocación, historial conservado y permisos
- [ ] T014 [US4] Revocación transaccional que elimina el descriptor
- [ ] T015 [US5] Historial de consentimientos para el administrador, con pantalla y pruebas

## Fase 6: US6 — Personal

- [ ] T016 [US6] Pruebas: 403 `AVISO_PENDIENTE` hasta aceptar; nueva versión
- [ ] T017 [US6] Middleware, endpoints y pantalla de aceptación

## Fase 7: Cierre

- [ ] T018 Verificar que ninguna respuesta ni registro incluye descriptores
- [ ] T019 Suites completas y recorrido en el navegador
- [ ] T020 Alinear documentación, Jira y Notion

## Dependencias

Fase 1 antes que todo. US2 y US3 antes que US4. US6 al final, porque afecta a todas las rutas.
