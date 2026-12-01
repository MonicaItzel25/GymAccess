# Especificación: Sprint 5 — Privacidad y protección de datos personales y biométricos

**Rama**: `005-sprint-5-privacidad` | **Fecha**: 2026-11-30 | **Estado**: aprobada, implementada y publicada (PR #5)
**Entrada**: [docs/sprint-5.md](../../docs/sprint-5.md) | **Prioridad**: obligatorio para la entrega

## Aclaraciones resueltas (2026-11-30)

| ID | Pregunta | Decisión | Origen |
|---|---|---|---|
| D-01 | ¿Cómo acepta el cliente? | En el equipo del gimnasio: el personal muestra el aviso, el cliente lo lee y acepta; se guarda fecha, versión y quién lo registró | Responsable |
| D-02 | ¿Y los rostros ya registrados sin consentimiento? | No sirven para el acceso facial hasta que se acepte; la recepción puede autorizar el ingreso manualmente | Responsable |
| D-03 | ¿Quién es el responsable de los datos? | «Gimnasio Vida Fitness», proyecto académico; domicilio y contacto quedan señalados como por definir | Responsable |
| D-04 | ¿Dónde se versiona el aviso? | Como archivos de texto en el repositorio, uno por versión; cada consentimiento guarda la versión | Aprobada el 2026-11-30 |
| D-05 | ¿Se revoca el consentimiento de datos personales? | No en este sprint: se atiende como solicitud al responsable. Solo la revocación biométrica es una función del sistema | Aprobada el 2026-11-30 |
| D-06 | ¿Qué clientes existentes pueden completarse? | Su consentimiento puede registrarse después desde su ficha; no se les inventa ninguno | Aprobada el 2026-11-30 |

## Historias de usuario y escenarios de aceptación

### US1 (US-S5-01) Consulta del aviso de privacidad — P1
Como visitante o usuario, quiero consultar el aviso vigente para saber qué datos se recaban y cómo ejercer mis derechos.

1. **Dado** que no hay sesión, **Cuando** se abre `/aviso-privacidad`, **Entonces** se muestra el texto vigente con su versión y fecha.
2. **Dado** el alta de clientes o el registro facial, **Cuando** se muestran, **Entonces** enlazan al aviso.

### US2 (US-S5-02) Consentimiento en el registro de clientes — P1
Como administrador o recepcionista, quiero registrar la aceptación del aviso para documentar la autorización.

1. **Dado** un alta sin consentimiento, **Cuando** se envía a la API, **Entonces** responde 400 y no se crea el cliente.
2. **Dado** un alta con la versión vigente aceptada, **Cuando** se guarda, **Entonces** quedan cliente y consentimiento, o ninguno.
3. **Dado** un cliente anterior sin consentimiento, **Cuando** el personal lo registra, **Entonces** queda con fecha, versión y responsable.

### US3 (US-S5-03) Consentimiento expreso para el rostro — P1
Como administrador o recepcionista, quiero un consentimiento biométrico independiente para registrar rostros solo con autorización.

1. **Dado** un cliente sin consentimiento biométrico, **Cuando** se intenta registrar su rostro, **Entonces** la cámara no captura y la API responde 409 sin guardar nada.
2. **Dado** un rostro guardado sin consentimiento vigente, **Cuando** intenta acceder, **Entonces** no se identifica (D-02).
3. **Dado** cualquier respuesta de la API, **Entonces** no incluye descriptores faciales.

### US4 (US-S5-05) Revocación y eliminación biométrica — P1
Como administrador, quiero revocar el consentimiento biométrico para eliminar el rostro y dejar de usarlo.

1. **Dado** un consentimiento vigente, **Cuando** el administrador lo revoca, **Entonces** se elimina el descriptor, se guarda quién y cuándo, y queda en auditoría, todo o nada.
2. **Dado** el cliente revocado, **Entonces** sus pagos, membresías y accesos se conservan.
3. **Dado** otro rol, **Cuando** intenta revocar, **Entonces** recibe 403.

### US5 (US-S5-06) Consulta de consentimientos — P2
Como administrador, quiero ver el estado e historial de consentimientos de cada cliente para verificar las autorizaciones.

1. Muestra tipo, estado, fecha, versión y quién registró o revocó.
2. Otros roles reciben 403 en el historial.

### US6 (US-S5-04) Consentimiento del personal — P2
Como usuario del personal, quiero aceptar el aviso al entrar por primera vez para documentar el tratamiento de mis datos.

1. **Dado** personal sin aceptar la versión vigente, **Cuando** usa un módulo restringido, **Entonces** recibe 403 con la indicación de aceptar, y la interfaz muestra el aviso.
2. **Dada** una versión nueva, **Entonces** se pide aceptar de nuevo.

## Requisitos funcionales

| ID | El sistema DEBE | Historia | Tareas |
|---|---|---|---|
| FR-001 | permitir consultar el aviso sin sesión | US1 | T001, T005, T006 |
| FR-002 | conservar la versión aceptada | US2, US6 | T002, T004 |
| FR-003 | exigir consentimiento en el alta de clientes | US2 | T007–T009 |
| FR-004 | exigir un consentimiento independiente para el rostro | US3 | T010–T012 |
| FR-005 | validar los consentimientos en el backend | US2, US3, US6 | T008, T011, T017 |
| FR-006 | registrar fecha y hora | US2–US6 | T002, T004 |
| FR-007 | registrar el titular y quién lo registró | US2–US6 | T002, T004 |
| FR-008 | permitir al administrador revocar el consentimiento biométrico | US4 | T013, T014 |
| FR-009 | eliminar el descriptor al revocar | US4 | T014 |
| FR-010 | conservar pagos, membresías y accesos al revocar | US4 | T013, T014 |
| FR-011 | permitir consultar el estado de los consentimientos | US5 | T015 |
| FR-012 | auditar cada operación en la misma transacción que la guarda | US2–US6 | T004, T014 |
| FR-013 | negar información sensible a roles sin permiso | US3–US6 | T013, T016, T018 |
| FR-014 | conservar versiones y aceptaciones anteriores | US6 | T002, T016 |
| FR-015 | no exponer descriptores faciales | US3 | T018 |

## Casos límite

- Dos registros simultáneos del mismo consentimiento: solo uno se guarda; el otro responde 409.
- Si falla la auditoría, no se guarda el consentimiento, la aceptación ni la revocación.
- Un rostro guardado sin consentimiento vigente no identifica al cliente; la recepción puede autorizar manualmente.
- Una versión nueva del aviso exige que el personal acepte de nuevo; las aceptaciones anteriores se conservan.
- Un cliente anterior sin consentimiento puede completarlo desde su ficha; no se genera ninguno automáticamente.
- La revocación sin consentimiento vigente responde 409 sin cambios.
- Si se registra un rostro mientras se revoca su consentimiento, no queda ningún descriptor guardado.

## Supuestos y dependencias

- Depende de clientes, usuarios, roles, acceso facial y auditoría de los sprints anteriores.
- El cliente acepta en el equipo del gimnasio, frente al personal.
- El aviso es una propuesta académica; faltan datos del responsable y revisión legal.

## Revisión de ambigüedades (`/speckit.clarify`, 30 de noviembre de 2026)

Sin marcadores pendientes en el alcance construido. Quedan sin decidir, porque requieren al responsable y no cambian lo implementado: domicilio y contacto, plazo de conservación, plazo de respuesta a solicitudes de derechos y tratamiento de menores. Ver [research.md](./research.md).

## Matriz de permisos

| Operación | Administrador | Recepcionista | Entrenador | Cliente | Sin sesión |
|---|---|---|---|---|---|
| Consultar aviso | Sí | Sí | Sí | Sí | Sí |
| Registrar consentimiento de cliente o biométrico | Sí | Sí | No | No | No |
| Consultar historial de consentimientos | Sí | No | No | No | No |
| Revocar consentimiento biométrico | Sí | No | No | No | No |
| Aceptar el aviso como personal | Sí | Sí | Sí | No aplica | No |

## Entidades clave

**Consentimiento**: tipo (datos del cliente, biométrico, personal), titular, versión, fecha, quién lo registró, y revocación si la hay.

## Criterios de éxito

SC-001 ningún rostro se registra ni se usa sin consentimiento vigente · SC-002 ningún cliente nuevo sin consentimiento · SC-003 la revocación no deja descriptor y conserva el historial · SC-004 cada operación queda en auditoría sin datos biométricos.

## Fuera del alcance

Portal ARCO de autoservicio, envíos por correo o SMS, firma digital, aplicación móvil, cambios de hardware, cifrado adicional de campos y dictamen jurídico. **El aviso es una propuesta académica**: requiere revisión legal antes de un uso real.
