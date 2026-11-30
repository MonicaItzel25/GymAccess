# Especificación del proyecto: Seguridad, privacidad y protección de datos personales y biométricos

**Proyecto:** GymAccess  
**Nombre del sprint:** Sprint 5 – Seguridad, privacidad y protección de datos  
**Rama propuesta:** `005-sprint-5-seguridad-privacidad-datos`  
**Estado:** Propuesta para revisión y validación  
**Plataforma:** Aplicación web  
**Base de datos:** MySQL local, exclusivamente en el entorno de pruebas.

---

## 1. Descripción general

### 1.1 Contexto

GymAccess administra información de clientes, usuarios, membresías, pagos, accesos y datos biométricos utilizados para el reconocimiento facial.

En los sprints anteriores se desarrollaron las funciones principales del sistema:

- **Sprint 1:** autenticación, usuarios, roles, permisos y registro de clientes.
- **Sprint 2:** membresías, pagos, adeudos, reconocimiento facial y control de accesos.
- **Sprint 3:** entrenadores, asignaciones, ejercicios, rutinas, objetivos, seguimiento del progreso, dashboard y auditoría.
- **Sprint 4:** notificaciones, reportes financieros y operativos, filtros y exportación de documentos Word.

El Sprint 5 se enfocará en fortalecer la protección de los datos personales y biométricos mediante avisos de privacidad, registro de consentimientos, revocación y controles de acceso.

Este sprint es un requisito previo para el despliegue público del sistema.

### 1.2 Problema identificado

El sistema almacena información personal y biométrica de sus usuarios. Sin embargo, necesita mecanismos que permitan documentar la autorización para tratar estos datos y controlar su utilización.

También es necesario evitar que usuarios sin autorización puedan consultar, modificar o eliminar información sensible.

### 1.3 Objetivo general

Implementar mecanismos de privacidad y seguridad que permitan informar sobre el tratamiento de datos personales, registrar consentimientos verificables, controlar el acceso a información sensible y atender la revocación del consentimiento biométrico sin comprometer los registros históricos del sistema.

### 1.4 Objetivos específicos

1. Incorporar un aviso de privacidad versionado.
2. Registrar el consentimiento para el tratamiento de datos personales.
3. Solicitar consentimiento expreso e independiente para el tratamiento de datos biométricos.
4. Registrar la aceptación del aviso por parte del personal.
5. Permitir revocar el consentimiento biométrico.
6. Eliminar los descriptores faciales cuando corresponda.
7. Mantener la integridad del historial financiero y de accesos.
8. Registrar las acciones relacionadas con los consentimientos en la auditoría.
9. Fortalecer la validación de permisos en el backend.
10. Incorporar pruebas de seguridad y protección de información.

---

## 2. Alcance del Sprint 5

### 2.1 Funcionalidades incluidas

| ID | Funcionalidad | Descripción |
|---|---|---|
| F-01 | Aviso de privacidad | Consultar el aviso vigente y su versión. |
| F-02 | Consentimiento de clientes | Registrar la aceptación del tratamiento de datos personales. |
| F-03 | Consentimiento biométrico | Solicitar autorización independiente antes del registro facial. |
| F-04 | Consentimiento del personal | Registrar la aceptación del aviso por parte del personal. |
| F-05 | Revocación biométrica | Permitir revocar el consentimiento y eliminar el descriptor facial. |
| F-06 | Consulta de consentimientos | Consultar estados, fechas y versiones aceptadas. |
| F-07 | Auditoría | Registrar aceptaciones, revocaciones y eliminaciones. |
| F-08 | Protección de información | Evitar la exposición de datos biométricos y restringir información sensible. |
| F-09 | Seguridad de permisos | Validar las operaciones según el rol del usuario. |
| F-10 | Validación del backend | Impedir operaciones sin consentimiento válido, incluso mediante solicitudes directas a la API. |

### 2.2 Funcionalidades fuera del alcance

- Portal de autoservicio para gestionar todos los derechos ARCO.
- Envío de confirmaciones por correo electrónico o SMS.
- Firma autógrafa o digital.
- Aplicación móvil.
- Modificación del hardware de reconocimiento facial.
- Reconstrucción de los módulos anteriores.
- Cifrado adicional de campos que no haya sido aprobado mediante análisis técnico.
- Dictamen jurídico definitivo del aviso de privacidad.

---

## 3. Historias de usuario

### US-S5-01. Consulta del aviso de privacidad

**Como** visitante o usuario del sistema,  
**quiero** consultar el aviso de privacidad vigente,  
**para** conocer qué información se recopila, cómo se utiliza y cómo puedo ejercer mis derechos.

**Criterios de aceptación:**
- El aviso podrá consultarse sin iniciar sesión.
- Se mostrará su versión y fecha de actualización.
- Existirá un enlace desde el registro de clientes y el registro facial.
- Las versiones anteriores deberán conservarse como historial.

### US-S5-02. Consentimiento en el registro de clientes

**Como** administrador o recepcionista,  
**quiero** registrar la aceptación del aviso de privacidad del cliente,  
**para** documentar su autorización para el tratamiento de sus datos personales.

**Criterios de aceptación:**
- El formulario deberá mostrar el aviso de privacidad.
- No se permitirá completar el alta sin registrar el consentimiento requerido.
- El backend deberá validar el consentimiento.
- Una solicitud directa a la API sin consentimiento deberá ser rechazada con código `400`.
- Se almacenará la fecha, versión, titular y usuario responsable del registro.

### US-S5-03. Consentimiento expreso para el registro facial

**Como** administrador o recepcionista,  
**quiero** solicitar un consentimiento biométrico independiente,  
**para** registrar información facial únicamente cuando exista autorización expresa.

**Criterios de aceptación:**
- El consentimiento biométrico será independiente del consentimiento de datos personales.
- La cámara no deberá activarse para capturar el rostro mientras no exista autorización.
- El backend deberá comprobar que el consentimiento se encuentre vigente.
- Si no existe autorización, no deberá almacenarse el descriptor facial.
- La API no deberá devolver información biométrica cruda.

### US-S5-04. Consentimiento del personal

**Como** usuario del personal,  
**quiero** aceptar el aviso de privacidad al iniciar sesión por primera vez,  
**para** documentar el tratamiento de mis datos de cuenta.

**Criterios de aceptación:**
- El sistema solicitará la aceptación cuando corresponda.
- La aceptación quedará registrada con su versión y fecha.
- Si se publica una nueva versión, se deberá solicitar una nueva aceptación en la siguiente interacción relevante.
- El usuario no podrá continuar utilizando los módulos restringidos mientras tenga pendiente la aceptación requerida.

### US-S5-05. Revocación y eliminación de datos biométricos

**Como** administrador,  
**quiero** revocar el consentimiento biométrico de un cliente,  
**para** eliminar su descriptor facial y evitar que continúe utilizándose para el reconocimiento.

**Criterios de aceptación:**
- Solo un administrador autorizado podrá realizar la revocación.
- Se eliminará el descriptor facial relacionado con el cliente.
- Se registrará quién realizó la acción y cuándo.
- El sistema rechazará futuros intentos de reconocimiento facial del cliente por ausencia de descriptor autorizado.
- Se conservarán los registros históricos de pagos, membresías y accesos.
- La operación deberá ser segura y mantener la integridad de los datos.

### US-S5-06. Consulta de consentimientos

**Como** administrador,  
**quiero** consultar el estado de los consentimientos de cada cliente,  
**para** verificar las autorizaciones registradas y revisar su historial.

**Criterios de aceptación:**
- Se mostrará el tipo de consentimiento.
- Se visualizará su estado, fecha y versión.
- Se identificará al usuario que registró la aceptación o revocación.
- Las operaciones quedarán relacionadas con la auditoría.
- Los usuarios sin permisos no podrán consultar información administrativa de consentimientos.

---

## 4. Requisitos funcionales

| ID | Requisito |
|---|---|
| FR-001 | El sistema deberá permitir consultar el aviso de privacidad vigente. |
| FR-002 | El sistema deberá conservar la versión del aviso aceptada. |
| FR-003 | El alta de clientes deberá requerir consentimiento de datos personales. |
| FR-004 | El registro facial deberá requerir consentimiento biométrico independiente. |
| FR-005 | El backend deberá validar los consentimientos antes de realizar operaciones. |
| FR-006 | El sistema deberá registrar la fecha y hora de aceptación. |
| FR-007 | El sistema deberá identificar al titular y al usuario responsable del registro. |
| FR-008 | El sistema deberá permitir revocar el consentimiento biométrico mediante un usuario autorizado. |
| FR-009 | El sistema deberá eliminar el descriptor facial cuando se revoque el consentimiento biométrico. |
| FR-010 | El sistema deberá conservar el historial de pagos, membresías y accesos. |
| FR-011 | El sistema deberá consultar el estado de los consentimientos. |
| FR-012 | El sistema deberá registrar las acciones relacionadas con los consentimientos en auditoría. |
| FR-013 | El sistema deberá impedir la consulta de información sensible por usuarios no autorizados. |
| FR-014 | El sistema deberá conservar las versiones anteriores del aviso y sus aceptaciones. |
| FR-015 | El sistema no deberá exponer descriptores faciales en las respuestas de la API. |

---

## 5. Reglas de negocio

| ID | Regla | Descripción |
|---|---|---|
| RN-S5-01 | Consentimiento personal | Ningún cliente podrá darse de alta sin el consentimiento requerido. |
| RN-S5-02 | Consentimiento biométrico | Ningún rostro podrá registrarse sin autorización biométrica vigente. |
| RN-S5-03 | Registro de aceptación | Cada consentimiento deberá conservar titular, tipo, versión, fecha y usuario responsable. |
| RN-S5-04 | Versionado | Las nuevas versiones del aviso no deberán eliminar los consentimientos anteriores. |
| RN-S5-05 | Revocación biométrica | La revocación deberá eliminar el descriptor facial sin eliminar los registros históricos. |
| RN-S5-06 | Protección biométrica | Los descriptores faciales no deberán exponerse en respuestas de la API. |
| RN-S5-07 | Auditoría | Toda aceptación, revocación y eliminación biométrica deberá quedar registrada. |
| RN-S5-08 | Autorización | Las operaciones administrativas deberán validar el rol en el backend. |
| RN-S5-09 | Integridad | Las operaciones de privacidad no deberán alterar pagos, membresías o accesos históricos. |
| RN-S5-10 | Validación obligatoria | No será suficiente validar el consentimiento únicamente en la interfaz. |

---

## 6. Matriz de permisos

| Funcionalidad | Administrador | Recepcionista | Entrenador | Cliente |
|---|---|---|---|---|
| Consultar aviso público | Sí | Sí | Sí | Sí |
| Registrar consentimiento de cliente | Sí | Sí | No | No |
| Registrar consentimiento biométrico | Sí | Sí | No | No |
| Consultar consentimientos administrativos | Sí | No | No | No |
| Revocar consentimiento biométrico | Sí | No | No | No |
| Consultar su propio aviso y aceptación | Sí | Sí | Sí | Sí |
| Consultar auditoría de consentimientos | Sí | No | No | No |

La matriz deberá validarse en el backend. Ocultar botones en la interfaz no sustituye la autorización del servidor.

---

## 7. Seguridad y protección de datos

### 7.1 Control de acceso
- Las operaciones administrativas requerirán autenticación.
- Los permisos se comprobarán en el backend.
- Se aplicará el principio de mínimo privilegio.
- Los usuarios no podrán realizar operaciones correspondientes a otros roles.

### 7.2 Protección de datos personales
- Solo se mostrarán los datos necesarios para cada operación.
- No se expondrán contraseñas, hashes ni información biométrica.
- Las respuestas de la API no incluirán descriptores faciales.
- Los datos de consentimiento tendrán acceso restringido.

### 7.3 Protección de datos biométricos
- El registro facial requerirá consentimiento independiente.
- La revocación impedirá seguir utilizando el descriptor facial.
- La eliminación deberá quedar registrada.
- Se conservarán los registros históricos que no deban eliminarse por la revocación biométrica.

### 7.4 Seguridad de la API
- Las rutas deberán requerir autenticación cuando corresponda.
- Se validarán los datos recibidos.
- Se utilizarán consultas parametrizadas.
- Se rechazarán operaciones sin autorización.
- Los errores no deberán revelar información interna del servidor.

### 7.5 Auditoría
Se deberán registrar:
- Aceptación de avisos.
- Cambio de versión aceptada.
- Revocación de consentimiento.
- Eliminación de descriptores faciales.
- Usuario responsable y fecha de cada operación.

---

## 8. Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-001 Seguridad | Las rutas administrativas deberán validar autenticación y permisos. |
| RNF-002 Privacidad | La información personal y biométrica deberá utilizarse únicamente para los fines definidos. |
| RNF-003 Integridad | La revocación no deberá modificar los registros financieros e históricos. |
| RNF-004 Mantenibilidad | Se respetará la arquitectura actual del proyecto. |
| RNF-005 Usabilidad | Los avisos y controles de consentimiento deberán ser comprensibles. |
| RNF-006 Disponibilidad | El aviso público deberá poder consultarse sin autenticación. |
| RNF-007 Auditoría | Las operaciones relevantes deberán conservar trazabilidad. |
| RNF-008 Compatibilidad | Se mantendrá la compatibilidad con React, Vite, Node.js, Express y MySQL. |

---

## 9. Consideraciones técnicas

### 9.1 Tecnologías existentes

- Frontend: React y JavaScript con Vite.
- Backend: Node.js y Express.
- Módulos: ES Modules.
- Base de datos: MySQL.
- Autenticación: JWT.
- Contraseñas: bcrypt.
- Acceso a datos: mysql2.

### 9.2 Entidades involucradas

| Tabla | Operaciones |
|---|---|
| `consentimientos` | Registrar, consultar y revocar consentimientos. |
| `clientes` | Consultar el estado de consentimiento. |
| `usuarios` | Registrar aceptación del personal. |
| `rostros` | Eliminar descriptores faciales cuando corresponda. |
| `auditoria` | Registrar las operaciones de privacidad. |

La tabla `consentimientos` es una propuesta de nueva entidad. Antes de crearla deberá revisarse el esquema existente.

La migración deberá utilizar el siguiente número disponible según el historial real del proyecto. No se deberán modificar migraciones anteriores.

### 9.3 Restricciones técnicas

- Mantener ES Modules.
- El frontend nunca accederá directamente a MySQL.
- Utilizar consultas parametrizadas.
- No almacenar secretos en el repositorio.
- No exponer información biométrica en la API.
- Validar los consentimientos en el backend.
- Utilizar exclusivamente `gym_db_pruebas` durante el desarrollo y validación.

---

## 10. Pruebas y validación

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-01 | Consultar aviso sin iniciar sesión | Aviso visible. |
| CP-02 | Registrar cliente sin consentimiento | Operación rechazada. |
| CP-03 | Registrar cliente con consentimiento | Operación permitida. |
| CP-04 | Registrar rostro sin consentimiento biométrico | Operación rechazada. |
| CP-05 | Registrar rostro con consentimiento vigente | Operación permitida. |
| CP-06 | Revocar consentimiento biométrico | Descriptor eliminado. |
| CP-07 | Consultar al cliente después de la revocación | Historial conservado. |
| CP-08 | Intentar revocar como recepcionista | Acceso denegado. |
| CP-09 | Consultar descriptor facial mediante API | Información biométrica no expuesta. |
| CP-10 | Consultar auditoría | Acción y responsable registrados. |
| CP-11 | Intentar operar sin autenticación | Acceso denegado. |
| CP-12 | Enviar datos inválidos | Solicitud rechazada. |

Las pruebas se ejecutarán únicamente después de verificar que la configuración apunta a la base de datos de pruebas autorizada.

---

## 11. Entregables

1. Aviso de privacidad versionado.
2. Módulo de registro de consentimientos.
3. Consentimiento independiente para reconocimiento facial.
4. Registro de aceptación del personal.
5. Funcionalidad de revocación biométrica.
6. Eliminación segura de descriptores faciales.
7. Consulta de consentimientos.
8. Auditoría de operaciones.
9. Validaciones de seguridad en el backend.
10. Pruebas y evidencias.
11. Documentación técnica actualizada.

---

## 12. Criterios de cierre

El Sprint 5 se considerará terminado cuando:

1. El aviso de privacidad pueda consultarse.
2. El alta de clientes requiera consentimiento.
3. El registro facial requiera autorización biométrica independiente.
4. Los consentimientos queden registrados con versión y fecha.
5. La revocación biométrica elimine el descriptor facial.
6. Los registros históricos permanezcan íntegros.
7. Los permisos se validen en el backend.
8. Las operaciones queden registradas en auditoría.
9. Las pruebas de seguridad y funcionalidad cuenten con evidencia.
10. La documentación corresponda con el comportamiento realmente implementado.

**Nota:** El aviso de privacidad será una propuesta académica y deberá revisarse jurídicamente antes de utilizarse en un entorno real. La implementación técnica del consentimiento no garantiza por sí sola el cumplimiento legal.

---

## 13. Decisiones pendientes

1. Definir cómo se obtiene la aceptación del cliente: directamente por el titular o mediante un dispositivo del gimnasio.
2. Definir el tratamiento de los clientes existentes que no tengan consentimiento registrado.
3. Determinar dónde se almacenarán y versionarán los avisos.
4. Definir el procedimiento para revocar el consentimiento de datos personales, además del biométrico.
5. Definir los datos legales del responsable del tratamiento.
6. Revisar el esquema y el número disponible para la nueva migración.

---

## 14. Resultado esperado

Al finalizar este sprint, GymAccess contará con mecanismos para documentar la aceptación del aviso de privacidad, proteger los datos personales y biométricos, controlar el acceso a información sensible y atender la revocación del consentimiento biométrico.

Estas funciones prepararán al sistema para su posterior despliegue en producción.
