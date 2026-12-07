# Tareas: Sprint 6 — Despliegue, seguridad y cierre

**Entrada**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [contracts/operaciones.md](./contracts/operaciones.md)

## Fase 1: Preparación

- [X] T001 Registrar el punto de partida de seguridad y dependencias — `specs/006-sprint-6-despliegue-seguridad/auditoria-seguridad.md`

## Fase 2: US1 Acceso público (P1)

- [X] T002 [US1] Comprobar en el sistema publicado HTTPS, certificado y redirección — `specs/006-sprint-6-despliegue-seguridad/matriz-pruebas.md`

## Fase 3: US3 Configuración segura (P1)

- [X] T003 [US3] Pruebas de variables críticas, encabezados, origen cruzado y límite — `backend/tests/contract/seguridad.contract.test.js`
- [X] T004 [US3] Validar las variables críticas antes de arrancar — `backend/src/config/environment.js`, `backend/src/server.js`
- [X] T005 [US3] Encabezados de seguridad y ocultar la tecnología — `backend/src/middlewares/security.js`, `backend/src/app.js`
- [X] T006 [US3] Límite de solicitudes en rutas sensibles — `backend/src/middlewares/security.js`

## Fase 4: US2 Base y respaldos (P1)

- [X] T007 [US2] Comando de respaldo con conservación de 30 días — `database/backup-produccion.mjs`, `backend/package.json`
- [X] T008 [US2] Restauración verificada en una base local aislada — `database/verificar-respaldo.mjs`
- [X] T009 [US2] Crear un respaldo real y verificar su restauración — `specs/006-sprint-6-despliegue-seguridad/matriz-pruebas.md`
- [X] T010 [US2] Script del usuario de permisos mínimos — `database/crear-usuario-app.mjs`
- [X] T011 [US2] Con autorización, crear el usuario en producción, probarlo y cambiarlo en el alojamiento — `docs/despliegue-render-tidb.md`

## Fase 5: US5 Auditoría (P1)

- [X] T012 [US5] Actualizar las dependencias compatibles — `backend/package-lock.json`
- [X] T013 [US5] Informe de auditoría con severidad y resolución — `specs/006-sprint-6-despliegue-seguridad/auditoria-seguridad.md`

- [X] T020 [US5] Actualizar `bcrypt` a la versión 6 y quitar `face-api.js` del servidor, con pruebas (D-05) — `backend/package.json`, `backend/src/utils/matchRostro.js`, `backend/tests/unit/dependencias.test.js`

- [X] T021 [US8] Pruebas y endpoint de cambio de contraseña propia, con bloqueo y auditoría (FR-015) — `backend/src/services/auth.service.js`, `backend/tests/contract/password.contract.test.js`
- [X] T022 [US8] Pantalla «Cambiar contraseña» para todos los roles, con pruebas — `frontend/src/pages/ChangePassword.jsx`

## Fase 6: US4 Despliegue (P2)

- [X] T014 [US4] Completar la guía y probar compilación y arranque desde una copia limpia — `docs/despliegue-render-tidb.md`

## Fase 7: US6 Pruebas (P2)

- [X] T015 [US6] Matriz CP-01 a CP-18 con resultados y regresión — `specs/006-sprint-6-despliegue-seguridad/matriz-pruebas.md`
- [X] T016 [US6] Publicar con autorización y comprobar las protecciones en el sistema publicado — `specs/006-sprint-6-despliegue-seguridad/matriz-pruebas.md`

## Fase 8: US7 Entrega (P2)

- [X] T017 [US7] Actualizar documentos, Jira y Notion con el estado real — `docs/`
  _(Hecho el 6 de diciembre de 2026: Jira (GYM02-6 y las historias del PMI) y Notion actualizados; issue #67 cerrado.)_
- [X] T018 [US7] Preparar cuentas de demostración sin publicar credenciales (responsable) — `docs/`
- [ ] T019 [US7] Grabar el video del flujo principal (responsable) — `docs/`

## Dependencias y estrategia

T003 antes de T004–T006. T007 antes de T008, T009 y T011. T012 antes de T013. T016 después de T004–T006. MVP: fases 2 a 5.

## En paralelo

T007–T010 pueden avanzar junto a T003–T006 por tocar archivos distintos.
