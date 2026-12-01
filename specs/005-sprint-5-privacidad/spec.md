# Especificación de la función: Privacidad y protección de datos personales y biométricos (Sprint 5)

**Rama de la función**: `005-sprint-5-privacidad`

**Creada**: 2026-11-30

**Estado**: Aprobada, implementada y publicada (PR #5; correcciones en PR #19 y #21)

**Entrada**: [docs/sprint-5.md](../../docs/sprint-5.md) · Prioridad: obligatorio para la entrega

## Aclaraciones

### Sesión 2026-11-30

| ID | Pregunta | Decisión | Origen |
|---|---|---|---|
| D-01 | ¿Cómo acepta el cliente? | En el equipo del gimnasio: el personal muestra el aviso, el cliente lo lee y acepta; se guarda fecha, versión y quién lo registró | Responsable |
| D-02 | ¿Y los rostros ya registrados sin consentimiento? | No sirven para el acceso facial hasta que se acepte; la recepción puede autorizar el ingreso manualmente | Responsable |
| D-03 | ¿Quién es el responsable de los datos? | «Gimnasio Vida Fitness», proyecto académico; domicilio y contacto quedan señalados como por definir | Responsable |
| D-04 | ¿Dónde se versiona el aviso? | Como archivos de texto en el repositorio, uno por versión; cada consentimiento guarda la versión | Aprobada |
| D-05 | ¿Se revoca el consentimiento de datos personales? | No en este sprint: se atiende como solicitud al responsable. Solo la revocación biométrica es una función del sistema | Aprobada |
| D-06 | ¿Qué clientes existentes pueden completarse? | Su consentimiento puede registrarse después desde su ficha; no se les inventa ninguno | Aprobada |

### Sesión 2026-12-01

- Q: ¿Cuánto tiempo se conservan los datos personales de un cliente que deja el gimnasio? → A: Un año después de la baja (D-07).
- Q: ¿En qué plazo responde el gimnasio una solicitud de acceso, rectificación, cancelación u oposición? → A: 20 días hábiles (D-08).
- Q: ¿Qué ocurre si quien se inscribe es menor de edad? → A: Autoriza su madre, padre o tutor fuera del sistema (D-09).
- Q: ¿Qué domicilio y medio de contacto tiene el responsable? → A: Siguen por definir (D-10).

## Escenarios de usuario y pruebas

### Historia de usuario 1 - Consulta del aviso de privacidad (US-S5-01) (Prioridad: P1)

Como visitante o usuario, quiero consultar el aviso vigente para saber qué datos se recaban y cómo ejercer mis derechos.

**Por qué esta prioridad**: sin aviso consultable no puede pedirse ningún consentimiento informado.

**Prueba independiente**: abrir el aviso sin iniciar sesión y comprobar texto, versión y fecha.

**Escenarios de aceptación**:

1. **Dado** que no hay sesión, **Cuando** se abre el aviso de privacidad, **Entonces** se muestra el texto vigente con su versión y fecha.
2. **Dado** el alta de clientes o el registro facial, **Cuando** se muestran, **Entonces** enlazan al aviso.

---

### Historia de usuario 2 - Consentimiento en el registro de clientes (US-S5-02) (Prioridad: P1)

Como administrador o recepcionista, quiero registrar la aceptación del aviso para documentar la autorización.

**Por qué esta prioridad**: los datos personales se recaban desde el alta.

**Prueba independiente**: intentar un alta sin aceptación y otra con ella.

**Escenarios de aceptación**:

1. **Dado** un alta sin consentimiento, **Cuando** se envía, **Entonces** se rechaza y no se crea el cliente.
2. **Dado** un alta con la versión vigente aceptada, **Cuando** se guarda, **Entonces** quedan cliente y consentimiento, o ninguno.
3. **Dado** un cliente anterior sin consentimiento, **Cuando** el personal lo registra, **Entonces** queda con fecha, versión y responsable.

---

### Historia de usuario 3 - Consentimiento expreso para el rostro (US-S5-03) (Prioridad: P1)

Como administrador o recepcionista, quiero un consentimiento biométrico independiente para registrar rostros solo con autorización.

**Por qué esta prioridad**: el rostro es un dato sensible.

**Prueba independiente**: intentar registrar y usar un rostro con y sin consentimiento.

**Escenarios de aceptación**:

1. **Dado** un cliente sin consentimiento biométrico, **Cuando** se intenta registrar su rostro, **Entonces** la cámara no captura, el sistema rechaza la operación y no guarda nada.
2. **Dado** un rostro guardado sin consentimiento vigente, **Cuando** intenta acceder, **Entonces** no se identifica (D-02).
3. **Dado** cualquier respuesta del sistema, **Entonces** no incluye la representación numérica del rostro.

---

### Historia de usuario 4 - Revocación y eliminación biométrica (US-S5-05) (Prioridad: P1)

Como administrador, quiero revocar el consentimiento biométrico para eliminar el rostro y dejar de usarlo.

**Por qué esta prioridad**: quien autoriza debe poder retirar la autorización.

**Prueba independiente**: revocar y comprobar que el rostro se elimina y el historial permanece.

**Escenarios de aceptación**:

1. **Dado** un consentimiento vigente, **Cuando** el administrador lo revoca, **Entonces** se elimina el rostro, se guarda quién y cuándo, y queda en auditoría, todo o nada.
2. **Dado** el cliente revocado, **Entonces** sus pagos, membresías y accesos se conservan.
3. **Dado** otro rol, **Cuando** intenta revocar, **Entonces** el sistema lo deniega.

---

### Historia de usuario 5 - Consulta de consentimientos (US-S5-06) (Prioridad: P2)

Como administrador, quiero ver el estado e historial de consentimientos de cada cliente para verificar las autorizaciones.

**Por qué esta prioridad**: complementa el registro; no impide recabar consentimientos.

**Prueba independiente**: consultar el historial de un cliente con varios registros.

**Escenarios de aceptación**:

1. **Dado** un cliente con consentimientos, **Cuando** el administrador consulta su historial, **Entonces** ve tipo, estado, fecha, versión y quién registró o revocó.
2. **Dado** otro rol, **Cuando** intenta consultar el historial, **Entonces** el sistema lo deniega.

---

### Historia de usuario 6 - Consentimiento del personal (US-S5-04) (Prioridad: P2)

Como usuario del personal, quiero aceptar el aviso al entrar por primera vez para documentar el tratamiento de mis datos.

**Por qué esta prioridad**: afecta al personal, no al servicio a clientes.

**Prueba independiente**: entrar con una cuenta del personal que no ha aceptado.

**Escenarios de aceptación**:

1. **Dado** personal sin aceptar la versión vigente, **Cuando** usa un módulo restringido, **Entonces** el sistema lo deniega, indica que debe aceptar y muestra el aviso.
2. **Dada** una versión nueva, **Cuando** vuelve a entrar, **Entonces** se le pide aceptar de nuevo.

---

### Casos límite

- Dos registros simultáneos del mismo consentimiento: solo uno se guarda.
- Si falla la auditoría, no se guarda el consentimiento, la aceptación, la revocación ni el rostro.
- Un rostro guardado sin consentimiento vigente no identifica al cliente; la recepción puede autorizar manualmente.
- Una versión nueva del aviso exige que el personal acepte de nuevo; las aceptaciones anteriores se conservan.
- Un cliente anterior sin consentimiento puede completarlo desde su ficha; no se genera ninguno automáticamente.
- La revocación sin consentimiento vigente se rechaza sin cambios.
- Si se registra un rostro mientras se revoca su consentimiento, no queda ningún rostro guardado.

## Requisitos

### Requisitos funcionales

| ID | El sistema DEBE | Historia | Tareas |
|---|---|---|---|
| FR-001 | permitir consultar el aviso sin sesión | US1 | T001, T005, T006 |
| FR-002 | conservar la versión aceptada | US2, US6 | T002, T004 |
| FR-003 | exigir consentimiento en el alta de clientes | US2 | T007–T009 |
| FR-004 | exigir un consentimiento independiente para el rostro | US3 | T010–T012 |
| FR-005 | validar los consentimientos en el servidor | US2, US3, US6 | T008, T011, T017 |
| FR-006 | registrar fecha y hora | US2–US6 | T002, T004 |
| FR-007 | registrar el titular y quién lo registró | US2–US6 | T002, T004 |
| FR-008 | permitir al administrador revocar el consentimiento biométrico | US4 | T013, T014 |
| FR-009 | eliminar el rostro al revocar | US4 | T014, T022 |
| FR-010 | conservar pagos, membresías y accesos al revocar | US4 | T013, T014 |
| FR-011 | permitir consultar el estado de los consentimientos | US5 | T015 |
| FR-012 | auditar cada operación junto con lo que guarda | US2–US6 | T004, T014, T021, T022 |
| FR-013 | negar información sensible a roles sin permiso | US3–US6 | T013, T016, T018 |
| FR-014 | conservar versiones y aceptaciones anteriores | US6 | T002, T016 |
| FR-015 | no exponer representaciones faciales | US3 | T018 |

### Matriz de permisos

| Operación | Administrador | Recepcionista | Entrenador | Cliente | Sin sesión |
|---|---|---|---|---|---|
| Consultar aviso | Sí | Sí | Sí | Sí | Sí |
| Registrar consentimiento de cliente o biométrico | Sí | Sí | No | No | No |
| Consultar historial de consentimientos | Sí | No | No | No | No |
| Revocar consentimiento biométrico | Sí | No | No | No | No |
| Aceptar el aviso como personal | Sí | Sí | Sí | No aplica | No |

### Políticas del responsable (se cumplen fuera del sistema)

No son funciones de este sprint y **el sistema no las aplica automáticamente**. Requieren revisión legal.

| ID | Política |
|---|---|
| PR-01 | Los datos personales de un cliente se conservan hasta un año después de su baja; después deben anonimizarse, sin borrar los registros que deban conservarse (D-07) |
| PR-02 | Las solicitudes de acceso, rectificación, cancelación u oposición se responden en un máximo de 20 días hábiles (D-08) |
| PR-03 | Las personas menores de edad se inscriben solo con autorización de su madre, padre o tutor, recabada fuera del sistema (D-09) |

El aviso **versión 2** (vigente desde el 1 de diciembre de 2026) informa estas políticas. La versión 1 se conserva.

### Entidades clave

- **Consentimiento**: tipo (datos del cliente, biométrico o personal), titular, versión del aviso, fecha, quién lo registró y revocación, si la hay.
- **Aviso de privacidad**: texto vigente con número de versión y fecha.
- **Registro facial**: representación numérica del rostro de un cliente; existe solo con consentimiento biométrico vigente.

## Criterios de éxito

### Resultados medibles

- **SC-001**: El 100% de los intentos de registrar o usar un rostro sin consentimiento vigente se rechazan.
- **SC-002**: Ningún cliente nuevo queda registrado sin consentimiento.
- **SC-003**: Tras una revocación no queda ningún rostro guardado y el historial se conserva.
- **SC-004**: El 100% de las operaciones de consentimiento quedan en auditoría, sin datos biométricos.

## Supuestos

- Depende de clientes, usuarios, roles, acceso facial y auditoría de los sprints anteriores.
- El cliente acepta en el equipo del gimnasio, frente al personal.
- El aviso es una propuesta académica; faltan domicilio y contacto del responsable y revisión legal.

## Fuera del alcance

Portal de autoservicio para derechos sobre los datos, envíos por correo o SMS, firma digital, aplicación móvil, cambios de hardware, cifrado adicional de campos, eliminación o anonimización automática y dictamen jurídico.
