# Especificación del proyecto: Notificaciones, reportes y seguimiento administrativo (Sprint 4)

**Proyecto:** GymAccess  
**Nombre del sprint:** Sprint 4 – Notificaciones, reportes y seguimiento administrativo  
**Rama de la función:** `004-sprint-4-notificaciones-reportes-seguimiento`  
**Estado:** Borrador para revisión y validación  
**Fecha:** 04 de noviembre de 2026  
**Responsable:** Equipo de desarrollo de GymAccess  
**Plataforma:** Aplicación web  
**Base de datos:** MySQL local  

---

# 1. Descripción general

## 1.1 Contexto

GymAccess es un sistema web para la gestión de acceso y control administrativo de un gimnasio. Su desarrollo se ha organizado mediante sprints incrementales.

En los sprints anteriores se contemplaron las siguientes funcionalidades:

- **Sprint 1:** autenticación, administración de usuarios, roles, permisos y registro de clientes.
- **Sprint 2:** gestión de tipos de membresía, membresías, pagos, adeudos, reconocimiento facial, control de accesos e historial.
- **Sprint 3:** administración de entrenadores, asignaciones, catálogo de ejercicios, rutinas, objetivos, seguimiento del progreso, consulta del cliente, dashboard administrativo y auditoría.

El Sprint 4 amplía las capacidades administrativas del sistema mediante notificaciones internas y generación de reportes que permitan consultar información relevante para el seguimiento de las operaciones del gimnasio.

Este sprint debe aprovechar los módulos y registros existentes, sin duplicar funcionalidades de los sprints anteriores.

## 1.2 Problema identificado

La información generada por las operaciones del gimnasio requiere un seguimiento oportuno para que el personal administrativo pueda identificar situaciones que necesitan atención.

Entre ellas se encuentran:

- Membresías próximas a vencer.
- Membresías vencidas.
- Intentos de acceso rechazados.
- Actividades administrativas que requieren seguimiento.
- Información financiera y operativa que necesita consultarse por periodos.

Cuando esta información no se presenta de manera organizada, el personal puede tardar más en identificar situaciones pendientes y elaborar reportes a partir de los registros existentes.

## 1.3 Objetivo general

Implementar un módulo de notificaciones internas y reportes administrativos en GymAccess que permita identificar oportunamente situaciones relacionadas con las membresías y los accesos, consultar información financiera y operativa, aplicar filtros y exportar los resultados en formato Word.

## 1.4 Objetivos específicos

1. Generar notificaciones internas sobre membresías próximas a vencer con tres días de anticipación.
2. Identificar membresías vencidas y mantener su seguimiento.
3. Generar alertas cuando se produzcan intentos de acceso rechazados.
4. Permitir consultar y atender las notificaciones de acuerdo con los permisos de cada rol.
5. Generar reportes financieros utilizando los registros existentes de pagos y membresías.
6. Generar reportes operativos relacionados con clientes, membresías y accesos.
7. Incorporar filtros por fechas y criterios de consulta.
8. Permitir exportar los reportes en documentos Word (`.docx`).
9. Mantener la trazabilidad de las acciones administrativas realizadas.

---

# 2. Alcance del Sprint 4

## 2.1 Funcionalidades incluidas

| ID | Funcionalidad | Descripción |
|---|---|---|
| F-01 | Notificaciones de vencimiento | Avisar cuando una membresía esté próxima a vencer, con tres días de anticipación. |
| F-02 | Notificaciones de vencimiento cumplido | Identificar membresías que ya hayan vencido. |
| F-03 | Alertas de acceso rechazado | Generar una notificación cuando un intento de acceso sea rechazado. |
| F-04 | Administración de notificaciones | Consultar, marcar como atendidas y dar seguimiento a las notificaciones. |
| F-05 | Reportes financieros | Consultar información de pagos y membresías por periodo. |
| F-06 | Reportes operativos | Consultar información de clientes, membresías y accesos. |
| F-07 | Filtros | Filtrar reportes por fechas y criterios disponibles. |
| F-08 | Exportación | Generar documentos Word con los resultados de los reportes. |
| F-09 | Permisos | Restringir la información y las operaciones según el rol del usuario. |
| F-10 | Trazabilidad | Registrar las acciones administrativas relevantes. |

## 2.2 Funcionalidades fuera del alcance

No se desarrollarán durante este sprint:

- Aplicación móvil.
- Envío de notificaciones por SMS.
- Envío de notificaciones por correo electrónico.
- Integración con servicios externos de mensajería.
- Pasarelas de pago bancarias.
- Facturación electrónica.
- Modificaciones al hardware del reconocimiento facial.
- Instalación de torniquetes industriales.
- Eliminación o reconstrucción de funcionalidades de los sprints anteriores.
- Modificación de contraseñas, cuentas o credenciales existentes.
- Reimplementación de los dashboards y reportes que ya estén terminados en el Sprint 3.

---

# 3. Historias de usuario

## US-S4-01. Notificaciones de membresías próximas a vencer

**Prioridad:** P1

**Como** administrador o recepcionista,  
**quiero** recibir una notificación cuando una membresía esté próxima a vencer,  
**para** dar seguimiento al cliente y facilitar la renovación de su membresía.

### Descripción

El sistema deberá identificar las membresías activas cuya fecha de vencimiento se encuentre a tres días naturales de la fecha actual y generar una notificación interna.

La notificación deberá contener información suficiente para identificar al cliente y conocer la fecha de vencimiento.

### Datos de la notificación

- Identificador de la notificación.
- Cliente relacionado.
- Membresía relacionada.
- Tipo de notificación.
- Fecha de vencimiento.
- Fecha de generación.
- Estado de atención.

### Criterios de aceptación

**Escenario 1. Generación de notificación**

Dado que existe una membresía activa con vencimiento dentro de tres días, cuando el sistema realice la revisión correspondiente, entonces deberá generar una notificación interna.

**Escenario 2. Evitar duplicados**

Dado que ya existe una notificación generada para la misma membresía y el mismo vencimiento, cuando se vuelva a ejecutar la revisión, entonces no deberá generar otra notificación equivalente.

**Escenario 3. Membresía renovada**

Dado que una membresía fue renovada antes de su vencimiento, cuando el sistema realice la revisión, entonces deberá considerar el periodo vigente y evitar alertas que ya no correspondan.

**Escenario 4. Membresía inactiva**

Dado que una membresía no se encuentra activa, cuando se ejecute la revisión, entonces no deberá generar una alerta de próximo vencimiento como si estuviera vigente.

**Escenario 5. Consulta**

Dado que existe una notificación, cuando un administrador o recepcionista consulte el módulo, entonces deberá visualizar la información correspondiente.

---

## US-S4-02. Notificaciones de membresías vencidas

**Prioridad:** P1

**Como** administrador o recepcionista,  
**quiero** identificar las membresías que ya vencieron,  
**para** dar seguimiento a los clientes que necesitan renovar su servicio.

### Descripción

El sistema deberá identificar las membresías cuya fecha de vencimiento haya pasado y que no cuenten con una renovación vigente que justifique mantenerlas como activas.

La notificación permitirá al personal administrativo identificar los casos pendientes de seguimiento.

### Criterios de aceptación

**Escenario 1. Membresía vencida**

Dado que una membresía ha superado su fecha de vencimiento, cuando se realice la revisión, entonces deberá generarse una notificación de membresía vencida.

**Escenario 2. Evitar duplicados**

Dado que ya existe una notificación correspondiente a esa membresía y vencimiento, cuando se realice otra revisión, entonces no deberá duplicarse.

**Escenario 3. Membresía renovada**

Dado que el cliente renovó su membresía, cuando se actualice su situación, entonces el sistema deberá reflejar la vigencia actual y no mantener una alerta como pendiente de renovación si ya fue resuelta.

**Escenario 4. Consulta de vencimientos**

Dado que existen membresías vencidas, cuando el usuario autorizado consulte las notificaciones, entonces deberá poder identificar al cliente y la fecha de vencimiento.

---

## US-S4-03. Alertas por intentos de acceso rechazados

**Prioridad:** P1

**Como** administrador,  
**quiero** recibir alertas de los intentos de acceso rechazados,  
**para** identificar situaciones que requieren revisión y mantener un seguimiento de los accesos al gimnasio.

### Descripción

El sistema deberá generar una notificación interna cuando el módulo de control de acceso registre un intento rechazado.

La notificación deberá aprovechar la información disponible en el historial de accesos, sin modificar el funcionamiento del reconocimiento facial ni las reglas de autorización existentes.

### Información de la alerta

- Identificador del registro de acceso.
- Cliente relacionado, cuando pueda identificarse.
- Fecha y hora del intento.
- Resultado del acceso.
- Motivo del rechazo, cuando esté registrado.
- Estado de atención de la notificación.

### Criterios de aceptación

**Escenario 1. Acceso rechazado**

Dado que se registra un intento de acceso rechazado, cuando se almacene el resultado, entonces deberá generarse una notificación interna.

**Escenario 2. Acceso autorizado**

Dado que un intento de acceso fue autorizado, cuando se registre, entonces no deberá generarse una alerta de rechazo.

**Escenario 3. Información incompleta**

Dado que un intento rechazado no tiene un cliente identificado, cuando se genere la alerta, entonces deberá conservar la información disponible sin inventar datos del cliente.

**Escenario 4. Consulta de alerta**

Dado que existe una alerta de acceso rechazado, cuando un administrador consulte las notificaciones, entonces deberá visualizar los datos disponibles del intento.

**Escenario 5. Conservación del historial**

Dado que se genera una alerta, cuando se consulte el historial de accesos, entonces el registro original deberá conservarse sin modificaciones.

---

## US-S4-04. Consulta y atención de notificaciones

**Prioridad:** P1

**Como** administrador o recepcionista,  
**quiero** consultar y atender las notificaciones del sistema,  
**para** mantener un seguimiento organizado de las situaciones pendientes.

### Descripción

Se implementará una interfaz para consultar las notificaciones generadas por los módulos de membresías y control de acceso.

El usuario podrá identificar las notificaciones pendientes y registrar su atención cuando corresponda.

### Funcionalidades

- Consultar notificaciones.
- Identificar el tipo de notificación.
- Visualizar la fecha de generación.
- Consultar la información relacionada.
- Filtrar por tipo.
- Filtrar por estado.
- Marcar una notificación como atendida.
- Consultar la fecha de atención y el usuario responsable, cuando exista ese registro.

### Estados propuestos

| Estado | Descripción |
|---|---|
| Pendiente | La notificación todavía no ha sido atendida. |
| Atendida | El personal administrativo registró que dio seguimiento. |

### Criterios de aceptación

**Escenario 1. Consultar notificaciones**

Dado que el usuario tiene permisos, cuando ingrese al módulo, entonces podrá consultar las notificaciones disponibles para su rol.

**Escenario 2. Marcar como atendida**

Dado que existe una notificación pendiente, cuando un usuario autorizado la marque como atendida, entonces el sistema deberá actualizar su estado.

**Escenario 3. Registrar responsable**

Dado que una notificación fue atendida, cuando se guarde el cambio, entonces deberá conservarse el usuario responsable y la fecha de atención.

**Escenario 4. Restricción de permisos**

Dado que un entrenador o cliente intenta ingresar al módulo administrativo, cuando no tenga autorización, entonces el sistema deberá denegar el acceso.

**Escenario 5. Conservar notificaciones**

Dado que una notificación fue atendida, cuando se consulte el historial, entonces deberá permanecer disponible para consulta según los permisos correspondientes.

---

## US-S4-05. Generación de reportes financieros

**Prioridad:** P1

**Como** administrador,  
**quiero** consultar reportes financieros relacionados con los pagos y las membresías,  
**para** conocer el comportamiento de los ingresos registrados en el gimnasio.

### Descripción

El sistema deberá permitir generar reportes a partir de la información financiera existente en los módulos de pagos y membresías.

Los reportes deberán mostrar información registrada en el sistema y permitir consultar resultados por periodos determinados.

### Información contemplada

- Pagos registrados.
- Fecha de pago.
- Importe.
- Estado del pago, cuando exista.
- Membresía relacionada.
- Cliente relacionado.
- Totales del periodo consultado.

### Reportes propuestos

1. Reporte de pagos por periodo.
2. Reporte de ingresos registrados.
3. Reporte de pagos agrupados por tipo de membresía, cuando exista la relación necesaria.
4. Consulta de pagos por cliente.
5. Resumen de pagos pendientes o adeudos, de acuerdo con los registros existentes.

### Criterios de aceptación

**Escenario 1. Generación de reporte**

Dado que existen pagos registrados, cuando el administrador seleccione un periodo válido, entonces el sistema deberá generar un reporte con los registros correspondientes.

**Escenario 2. Cálculo de totales**

Dado que el reporte contiene pagos registrados, cuando se genere el resumen, entonces el total deberá corresponder a la suma de los importes incluidos en el reporte, respetando los estados considerados.

**Escenario 3. Periodo sin información**

Dado que no existen pagos dentro del periodo seleccionado, cuando se genere el reporte, entonces el sistema deberá mostrar que no hay resultados sin producir errores.

**Escenario 4. Restricción para recepcionista**

Dado que una recepcionista intenta consultar los reportes financieros globales, cuando solicite el acceso, entonces el sistema deberá denegarlo.

**Escenario 5. Exportación**

Dado que existe un reporte financiero generado, cuando el administrador solicite exportarlo, entonces el sistema deberá producir un documento Word con los datos y totales correspondientes.

### Restricción importante

Los reportes financieros no deberán interpretar los pagos registrados como utilidad neta del gimnasio. No se calcularán ganancias, gastos o rentabilidad si esos datos no están contemplados en los registros disponibles.

---

## US-S4-06. Generación de reportes operativos

**Prioridad:** P1

**Como** administrador,  
**quiero** consultar reportes operativos de clientes, membresías y accesos,  
**para** conocer el comportamiento de las actividades del gimnasio.

### Descripción

El sistema deberá generar reportes utilizando la información almacenada en los módulos existentes.

Los reportes permitirán consultar datos operativos sin duplicar las funciones de administración de clientes, membresías o control de accesos.

### Reportes contemplados

1. Reporte de clientes registrados.
2. Reporte de membresías activas.
3. Reporte de membresías próximas a vencer.
4. Reporte de membresías vencidas.
5. Reporte de accesos autorizados.
6. Reporte de intentos de acceso rechazados.

### Información de los reportes

Dependiendo del tipo de reporte, se podrá consultar:

- Nombre o identificador del cliente.
- Tipo de membresía.
- Fecha de inicio y vencimiento.
- Estado de la membresía.
- Fecha y hora del acceso.
- Resultado del acceso.
- Motivo de rechazo, cuando esté disponible.

### Criterios de aceptación

**Escenario 1. Reporte de clientes**

Dado que existen clientes registrados, cuando el administrador genere el reporte, entonces deberá visualizar los registros disponibles.

**Escenario 2. Reporte de membresías**

Dado que existen membresías registradas, cuando se genere el reporte, entonces deberá mostrar su información y estado correspondiente.

**Escenario 3. Reporte de accesos**

Dado que existen registros de acceso, cuando se genere el reporte, entonces deberá mostrar los resultados de acuerdo con el periodo seleccionado.

**Escenario 4. Sin registros**

Dado que no existen datos para los criterios seleccionados, cuando se genere el reporte, entonces deberá mostrarse un mensaje indicando que no hay información disponible.

**Escenario 5. Exportación**

Dado que existe un reporte operativo, cuando el administrador solicite exportarlo, entonces deberá generarse un documento Word con los resultados.

---

## US-S4-07. Filtros y exportación de reportes

**Prioridad:** P1

**Como** administrador,  
**quiero** aplicar filtros a los reportes y exportar sus resultados en Word,  
**para** obtener documentos organizados con la información que necesito consultar.

### Descripción

El sistema deberá permitir seleccionar criterios de consulta antes de generar un reporte y exportar los resultados obtenidos.

La exportación se realizará exclusivamente en formato Word (`.docx`) durante este sprint.

### Filtros contemplados

- Fecha inicial.
- Fecha final.
- Tipo de reporte.
- Estado, cuando corresponda.
- Tipo de membresía, cuando corresponda.
- Resultado del acceso, cuando corresponda.

### Reglas de exportación

El documento Word deberá incluir:

- Nombre del sistema GymAccess.
- Título del reporte.
- Fecha de generación.
- Periodo consultado.
- Criterios de filtrado aplicados.
- Tabla con los resultados.
- Totales, cuando correspondan.
- Mensaje de ausencia de información, si no existen resultados.

### Criterios de aceptación

**Escenario 1. Aplicar fechas**

Dado que el administrador selecciona una fecha inicial y una fecha final válidas, cuando genere el reporte, entonces deberán mostrarse únicamente los registros del periodo seleccionado.

**Escenario 2. Validar fechas**

Dado que la fecha inicial es posterior a la fecha final, cuando se solicite generar el reporte, entonces el sistema deberá rechazar los filtros e informar el error.

**Escenario 3. Aplicar filtros adicionales**

Dado que el reporte admite filtros por estado o categoría, cuando se seleccionen, entonces los resultados deberán respetar todos los criterios aplicados.

**Escenario 4. Exportar a Word**

Dado que el reporte fue generado correctamente, cuando el administrador seleccione la opción de exportación, entonces deberá descargarse un archivo `.docx` válido.

**Escenario 5. Coincidencia de información**

Dado que se exporta un reporte, cuando se abra el documento, entonces los datos deberán coincidir con los resultados mostrados en la aplicación.

**Escenario 6. Sin resultados**

Dado que la consulta no devuelve registros, cuando se solicite la exportación, entonces el documento deberá indicar que no existen resultados para los filtros seleccionados, sin inventar registros.

---

# 4. Requisitos funcionales

| ID | Requisito | Historia relacionada |
|---|---|---|
| FR-001 | El sistema deberá identificar las membresías que vencen dentro de tres días naturales. | US-S4-01 |
| FR-002 | El sistema deberá generar notificaciones internas de próximo vencimiento. | US-S4-01 |
| FR-003 | El sistema deberá evitar notificaciones duplicadas para la misma membresía y vencimiento. | US-S4-01 |
| FR-004 | El sistema deberá identificar las membresías vencidas. | US-S4-02 |
| FR-005 | El sistema deberá generar notificaciones internas de membresías vencidas. | US-S4-02 |
| FR-006 | El sistema deberá generar alertas por intentos de acceso rechazados. | US-S4-03 |
| FR-007 | Las alertas deberán conservar la referencia al registro original de acceso. | US-S4-03 |
| FR-008 | El sistema deberá permitir consultar las notificaciones según los permisos del usuario. | US-S4-04 |
| FR-009 | El sistema deberá permitir marcar notificaciones como atendidas. | US-S4-04 |
| FR-010 | El sistema deberá registrar quién atendió una notificación y cuándo. | US-S4-04 |
| FR-011 | El sistema deberá generar reportes financieros a partir de los pagos registrados. | US-S4-05 |
| FR-012 | El sistema deberá generar reportes de pagos y adeudos según la información disponible. | US-S4-05 |
| FR-013 | El sistema deberá generar reportes operativos de clientes y membresías. | US-S4-06 |
| FR-014 | El sistema deberá generar reportes de accesos autorizados y rechazados. | US-S4-06 |
| FR-015 | El sistema deberá permitir filtrar reportes por periodos. | US-S4-07 |
| FR-016 | El sistema deberá permitir aplicar filtros adicionales según el tipo de reporte. | US-S4-07 |
| FR-017 | El sistema deberá exportar reportes en formato Word `.docx`. | US-S4-07 |
| FR-018 | El sistema deberá validar los permisos de acceso a reportes. | Todas |
| FR-019 | El sistema deberá registrar las acciones administrativas relevantes. | US-S4-04 |
| FR-020 | El sistema deberá conservar los registros históricos relacionados con notificaciones y reportes. | Todas |

---

# 5. Reglas de negocio

| ID | Regla | Descripción |
|---|---|---|
| RN-001 | Anticipación de vencimiento | Las notificaciones de próximo vencimiento deberán generarse tres días naturales antes de la fecha de vencimiento. |
| RN-002 | Membresía vigente | Solo se considerarán las membresías que correspondan a un periodo vigente y que cumplan las condiciones definidas para generar la alerta. |
| RN-003 | Membresía vencida | Una membresía se considerará vencida cuando su fecha de vencimiento haya pasado y no exista una renovación vigente que sustituya su periodo. |
| RN-004 | No duplicidad | No se deberá generar más de una notificación del mismo tipo para la misma membresía y periodo de vencimiento. |
| RN-005 | Notificaciones internas | Las notificaciones se mostrarán dentro de GymAccess. No se enviarán correos ni mensajes externos en este sprint. |
| RN-006 | Accesos rechazados | Cada alerta deberá estar relacionada con un registro real de acceso rechazado. |
| RN-007 | Accesos autorizados | Los accesos autorizados no deberán generar alertas de rechazo. |
| RN-008 | Atención de notificaciones | Una notificación atendida deberá conservar su fecha de atención y el usuario responsable. |
| RN-009 | Historial | Las notificaciones atendidas no deberán eliminarse automáticamente. |
| RN-010 | Reportes financieros | Los totales deberán calcularse a partir de los registros válidos incluidos en el periodo y filtros seleccionados. |
| RN-011 | Reportes operativos | Los reportes deberán utilizar los registros existentes de los módulos anteriores. |
| RN-012 | Filtros de fecha | La fecha inicial no podrá ser posterior a la fecha final. |
| RN-013 | Exportación | La exportación de reportes deberá realizarse en formato Word `.docx`. |
| RN-014 | Permisos | Cada usuario solo podrá consultar las funcionalidades y datos autorizados para su rol. |
| RN-015 | Restricción financiera | La recepcionista no podrá consultar reportes financieros globales. |
| RN-016 | Trazabilidad | Las acciones administrativas que cambien el estado de una notificación deberán conservar información de quién realizó la acción y cuándo. |
| RN-017 | Protección de datos | Los documentos exportados no deberán incluir contraseñas, hashes, plantillas biométricas ni información sensible innecesaria. |
| RN-018 | Integridad histórica | La generación de reportes no deberá modificar los registros originales de pagos, membresías o accesos. |

---

# 6. Matriz de permisos

| Funcionalidad | Administrador | Recepcionista | Entrenador | Cliente |
|---|---|---|---|---|
| Consultar notificaciones de membresías | Sí | Sí | No | No |
| Atender notificaciones de membresías | Sí | Sí | No | No |
| Consultar alertas de accesos rechazados | Sí | Según autorización administrativa | No | No |
| Atender alertas de accesos rechazados | Sí | Según autorización administrativa | No | No |
| Consultar reportes financieros globales | Sí | No | No | No |
| Consultar reportes operativos globales | Sí | No, salvo autorización específica | No | No |
| Exportar reportes financieros | Sí | No | No | No |
| Exportar reportes operativos | Sí | No, salvo autorización específica | No | No |
| Consultar sus datos personales | Sí | Sí | Sí | Sí |

**Nota:** La recepcionista podrá consultar y atender las notificaciones relacionadas con membresías, pero no tendrá acceso a reportes financieros globales. El acceso a alertas de intentos rechazados y a reportes operativos queda sujeto a la autorización administrativa que se defina y se implemente; no debe interpretarse como un permiso global automático.

Los permisos deberán validarse tanto en el backend como en la interfaz. Ocultar una opción visualmente no sustituye la validación del servidor.

---

# 7. Requisitos no funcionales

## RNF-001. Seguridad

Las rutas del nuevo módulo deberán requerir autenticación y validar los permisos correspondientes.

## RNF-002. Protección de información

Los reportes y notificaciones solo deberán mostrar información necesaria para el propósito de la consulta.

## RNF-003. Rendimiento

Las consultas deberán utilizar filtros y operaciones eficientes para evitar recuperar registros innecesarios.

La medición de rendimiento se realizará con datos de prueba representativos; no se establece un tiempo de respuesta como resultado garantizado antes de medirlo.

## RNF-004. Disponibilidad

El módulo deberá funcionar dentro de la aplicación web existente y utilizar los servicios actuales del backend.

## RNF-005. Usabilidad

Las notificaciones deberán presentar claramente su tipo, fecha, descripción y estado.

Los reportes deberán mostrar títulos, filtros aplicados y resultados organizados.

## RNF-006. Compatibilidad

Los documentos exportados deberán ser archivos `.docx` válidos y abrirse en aplicaciones compatibles con Microsoft Word.

## RNF-007. Mantenibilidad

El código deberá respetar la arquitectura y convenciones existentes del proyecto, evitando duplicar servicios y consultas.

## RNF-008. Integridad

La consulta y exportación de reportes no deberá modificar los registros de origen.

---

# 8. Consideraciones técnicas

## 8.1 Tecnologías existentes

El desarrollo deberá mantener las tecnologías establecidas para GymAccess:

| Componente | Tecnología |
|---|---|
| Frontend | React con JavaScript |
| Herramienta frontend | Vite |
| Backend | Node.js |
| Framework backend | Express |
| Módulos | ES Modules |
| Base de datos | MySQL local |
| Autenticación | JWT |
| Cifrado de contraseñas | bcrypt |
| Acceso a datos | mysql2 |
| Exportación | Generación de documentos `.docx` |

No se deberá introducir una tecnología adicional sin justificar su necesidad.

## 8.2 Módulos que deberán reutilizarse

Antes de implementar las historias, se deberá revisar y reutilizar, cuando corresponda:

- Módulo de clientes.
- Módulo de membresías.
- Catálogo de tipos de membresía.
- Módulo de pagos.
- Módulo de accesos.
- Módulo de usuarios y roles.
- Módulo de auditoría.
- Servicios y componentes del dashboard existente.

No se deberán crear registros duplicados cuando la información ya exista en las tablas actuales.

## 8.3 Persistencia de notificaciones

Se deberá analizar el esquema existente y determinar si es necesario incorporar una nueva tabla para almacenar las notificaciones.

Como propuesta inicial, la entidad podría contener:

| Campo | Descripción |
|---|---|
| id_notificacion | Identificador único. |
| tipo | Tipo de notificación. |
| titulo | Título de la notificación. |
| mensaje | Descripción de la situación. |
| id_cliente | Referencia al cliente, cuando corresponda. |
| id_membresia | Referencia a la membresía, cuando corresponda. |
| id_acceso | Referencia al acceso, cuando corresponda. |
| estado | Pendiente o atendida. |
| fecha_generacion | Fecha de creación. |
| id_usuario_atencion | Usuario que atendió la notificación, cuando corresponda. |
| fecha_atencion | Fecha en que fue atendida. |

Esta estructura es una propuesta lógica, no una autorización para crear directamente la tabla. Primero deberá compararse con el esquema real de la base de datos de pruebas y con las convenciones existentes.

## 8.4 Generación de notificaciones

La revisión de membresías deberá poder ejecutarse de manera controlada y repetible.

Se deberá definir cómo se realizará la revisión periódica de fechas de vencimiento. La implementación elegida deberá:

- Utilizar la fecha de referencia del sistema.
- Considerar la zona horaria del proyecto.
- Evitar duplicados.
- Respetar las renovaciones.
- Registrar errores sin alterar los registros originales.

Para las alertas de acceso, se deberá aprovechar el flujo existente que registra los resultados de autorización.

## 8.5 Exportación de documentos Word

La exportación deberá generarse desde el backend o mediante un mecanismo compatible con la arquitectura existente.

El archivo deberá:

- Tener extensión `.docx`.
- Incluir el nombre GymAccess.
- Mostrar el título y periodo del reporte.
- Presentar los filtros aplicados.
- Incluir una tabla organizada.
- Mostrar los totales cuando correspondan.
- Mantener los datos coincidentes con la consulta original.

Se deberá validar el archivo generado y su apertura en un procesador de texto compatible.

## 8.6 Base de datos y protección de información

La base de datos de desarrollo y pruebas será exclusivamente `gym_db_pruebas`.

**Está prohibido modificar, eliminar, recrear o ejecutar migraciones sobre `gym_db`.**

Las migraciones nuevas deberán ser incrementales, revisadas y aplicadas únicamente en la base de pruebas después de comprobar la configuración de conexión.

No se deberán cambiar contraseñas, credenciales, cuentas ni usuarios existentes como parte de este sprint.

---

# 9. Dependencias con los sprints anteriores

El Sprint 4 necesita información y servicios de los módulos desarrollados previamente.

| Sprint | Dependencia | Uso en Sprint 4 |
|---|---|---|
| Sprint 1 | Usuarios, roles, permisos y clientes | Identificar usuarios y aplicar restricciones. |
| Sprint 2 | Membresías y pagos | Generar notificaciones y reportes financieros. |
| Sprint 2 | Reconocimiento facial y accesos | Generar alertas de intentos rechazados y reportes de accesos. |
| Sprint 2 | Auditoría | Registrar las acciones administrativas, según las capacidades existentes. |
| Sprint 3 | Entrenadores y asignaciones | Mantener la compatibilidad con los módulos administrativos existentes. |
| Sprint 3 | Dashboard y reportes existentes | Reutilizar indicadores y evitar duplicar reportes. |

## 9.1 Condiciones previas

Antes de comenzar la implementación se deberá:

1. Revisar el estado real de los Sprints 1, 2 y 3.
2. Identificar las funcionalidades terminadas y pendientes.
3. Verificar los endpoints que proporcionan datos de membresías, pagos y accesos.
4. Comprobar que los roles y permisos funcionan correctamente.
5. Revisar los reportes e indicadores que ya se hayan implementado en el Sprint 3.
6. Confirmar que las pruebas se ejecutan únicamente contra `gym_db_pruebas`.

## 9.2 Evitar duplicidad con el Sprint 3

El Sprint 3 ya contempló dashboard administrativo, seguimiento y auditoría, además de posibles indicadores y consultas consolidadas.

Por tanto, antes de crear un reporte nuevo deberá verificarse si ya existe uno equivalente.

El Sprint 4 deberá enfocarse en:

- Notificaciones internas.
- Alertas de seguimiento.
- Reportes financieros que no estén cubiertos por el Sprint 3.
- Reportes operativos complementarios.
- Exportación de resultados a Word.

Si una funcionalidad ya está implementada, se reutilizará o ampliará únicamente cuando exista una necesidad documentada.

---

# 10. Pruebas y validación

El sprint deberá contemplar pruebas unitarias, de integración, de contrato, de permisos y pruebas manuales.

## 10.1 Pruebas de notificaciones

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-01 | Membresía con vencimiento en tres días | Se genera notificación. |
| CP-02 | Membresía con vencimiento en cuatro días | No se genera todavía la alerta de tres días. |
| CP-03 | Membresía vencida | Se genera notificación de vencimiento. |
| CP-04 | Ejecutar dos veces la revisión | No se duplican notificaciones equivalentes. |
| CP-05 | Membresía renovada | No se conserva una alerta como pendiente cuando ya fue resuelta. |
| CP-06 | Membresía inactiva | No se genera una alerta de próximo vencimiento. |

## 10.2 Pruebas de accesos

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-07 | Intento de acceso rechazado | Se genera alerta. |
| CP-08 | Intento de acceso autorizado | No se genera alerta de rechazo. |
| CP-09 | Acceso rechazado sin cliente identificado | Se conserva la información disponible. |
| CP-10 | Consulta de historial | No se modifican los registros originales. |

## 10.3 Pruebas de permisos

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-11 | Administrador consulta notificaciones | Acceso permitido. |
| CP-12 | Recepcionista consulta notificaciones de membresías | Acceso permitido. |
| CP-13 | Recepcionista atiende notificación de membresía | Operación permitida. |
| CP-14 | Recepcionista consulta reporte financiero global | Acceso denegado. |
| CP-15 | Entrenador intenta consultar módulo administrativo | Acceso denegado. |
| CP-16 | Cliente intenta consultar módulo administrativo | Acceso denegado. |
| CP-17 | Usuario sin autenticación intenta acceder a una ruta | Acceso denegado. |

## 10.4 Pruebas de reportes

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-18 | Generar reporte de pagos | Datos coincidentes con los registros. |
| CP-19 | Generar reporte de membresías | Información correcta. |
| CP-20 | Generar reporte de accesos | Información correcta. |
| CP-21 | Consultar periodo sin registros | Mensaje de ausencia de resultados. |
| CP-22 | Fecha inicial posterior a fecha final | Validación de error. |
| CP-23 | Aplicar varios filtros | Resultados que cumplen todos los filtros. |

## 10.5 Pruebas de exportación

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-24 | Exportar reporte financiero | Archivo Word válido. |
| CP-25 | Exportar reporte operativo | Archivo Word válido. |
| CP-26 | Abrir documento generado | Documento legible y sin errores. |
| CP-27 | Comparar documento con la pantalla | Información coincidente. |
| CP-28 | Exportar consulta sin resultados | Documento que indica que no existen registros. |
| CP-29 | Intentar exportar sin permiso | Operación denegada. |

## 10.6 Pruebas de regresión

Se deberán ejecutar las pruebas correspondientes a los módulos existentes para confirmar que el nuevo sprint no afecta:

- Inicio y cierre de sesión.
- Usuarios y roles.
- Registro y consulta de clientes.
- Tipos de membresía.
- Asignación y renovación de membresías.
- Pagos y adeudos.
- Reconocimiento facial.
- Autorización y registro de accesos.
- Entrenadores y asignaciones.
- Rutinas y ejercicios.
- Consulta de progreso.
- Dashboard y auditoría existentes.

Las pruebas de regresión deberán utilizar exclusivamente la configuración de pruebas verificada.

---

# 11. Criterios de éxito

El Sprint 4 se considerará funcionalmente satisfactorio cuando se cumplan las siguientes condiciones:

1. Las membresías que cumplen la condición de vencimiento a tres días generan notificaciones internas.
2. Las membresías vencidas se identifican correctamente.
3. Las notificaciones equivalentes no se duplican.
4. Los intentos de acceso rechazados generan alertas relacionadas con sus registros originales.
5. Los usuarios autorizados pueden consultar y atender las notificaciones.
6. La recepcionista puede atender notificaciones de membresías, pero no consultar reportes financieros globales.
7. Los reportes financieros muestran información conciliada con los pagos incluidos en la consulta.
8. Los reportes operativos presentan información coincidente con los registros existentes.
9. Los filtros de fecha y demás criterios producen resultados correctos.
10. Los documentos Word se generan y abren correctamente.
11. Los permisos se validan en el backend.
12. Las pruebas de regresión no evidencian afectaciones en las funcionalidades anteriores.
13. La documentación queda alineada con el comportamiento realmente implementado.

No se considerará cumplido un criterio únicamente porque exista una pantalla o un endpoint: deberá existir evidencia de funcionamiento.

---

# 12. Entregables

Al concluir el Sprint 4 deberán entregarse:

| ID | Entregable | Descripción |
|---|---|---|
| E-01 | Módulo de notificaciones | Interfaz y servicios para consultar y atender notificaciones. |
| E-02 | Notificaciones de membresías | Generación de alertas de próximo vencimiento y vencimiento cumplido. |
| E-03 | Alertas de accesos | Notificaciones relacionadas con intentos rechazados. |
| E-04 | Módulo de reportes | Consultas financieras y operativas. |
| E-05 | Filtros | Filtros por periodo y criterios correspondientes. |
| E-06 | Exportación Word | Generación de documentos `.docx`. |
| E-07 | Validación de permisos | Restricciones por rol en frontend y backend. |
| E-08 | Pruebas | Pruebas unitarias, integración, contrato, permisos y regresión. |
| E-09 | Documentación | Especificación, plan, tareas, contratos y guía de ejecución actualizados. |
| E-10 | Evidencias | Capturas y resultados verificables de las pruebas. |

---

# 13. Propuesta de organización de tareas

Las tareas se organizarán por fases e historias para permitir una implementación incremental.

| Fase | Actividades |
|---|---|
| Fase 1. Preparación | Revisar los sprints anteriores, verificar el esquema, los endpoints, permisos y configuración de pruebas. |
| Fase 2. Fundamentos | Definir el modelo de notificaciones, contratos, validadores y estructura de servicios. |
| Fase 3. Notificaciones de membresías | Implementar vencimientos próximos, vencimientos cumplidos y prevención de duplicados. |
| Fase 4. Alertas de acceso | Integrar los registros rechazados con el módulo de notificaciones. |
| Fase 5. Administración de notificaciones | Implementar consulta, filtros, atención e historial. |
| Fase 6. Reportes | Implementar consultas financieras y operativas, sin duplicar los reportes existentes. |
| Fase 7. Exportación | Generar documentos Word y validar su contenido. |
| Fase 8. Seguridad y pruebas | Verificar permisos, privacidad, regresión y escenarios de error. |
| Fase 9. Cierre | Actualizar documentación, registrar evidencias y validar criterios de aceptación. |

## 13.1 Dependencias entre historias

- US-S4-01 y US-S4-02 requieren consultar correctamente las membresías existentes.
- US-S4-03 requiere integrar el registro de accesos.
- US-S4-04 requiere que exista el modelo y los servicios de notificaciones.
- US-S4-05 requiere consultar los registros de pagos y membresías.
- US-S4-06 requiere consultar clientes, membresías y accesos.
- US-S4-07 requiere que existan los reportes que serán filtrados y exportados.

La exportación deberá reutilizar los resultados de las consultas y no implementar cálculos financieros independientes.

---

# 14. Riesgos y consideraciones

| ID | Riesgo | Impacto | Mitigación |
|---|---|---|---|
| R-01 | Notificaciones duplicadas | Alto | Aplicar reglas de unicidad y pruebas de ejecución repetida. |
| R-02 | Fechas de vencimiento incorrectas | Alto | Validar fechas, zona horaria y renovación de membresías. |
| R-03 | Diferencias entre reportes y registros | Alto | Comparar los totales con consultas de referencia en la base de pruebas. |
| R-04 | Acceso no autorizado a información financiera | Alto | Validar permisos en backend y pruebas negativas por rol. |
| R-05 | Duplicación de reportes del Sprint 3 | Medio | Auditar las funcionalidades existentes antes de implementarlas. |
| R-06 | Archivos Word incompletos o inválidos | Medio | Validar estructura, contenido y apertura de los documentos. |
| R-07 | Alteración accidental de datos reales | Crítico | Utilizar exclusivamente `gym_db_pruebas` y verificar la conexión antes de ejecutar operaciones. |
| R-08 | Cambios que afecten módulos anteriores | Alto | Ejecutar pruebas de regresión y mantener los contratos existentes. |

---

# 15. Condiciones de cierre del Sprint 4

El sprint podrá cerrarse cuando:

- Todas las historias aprobadas hayan sido implementadas.
- Los criterios de aceptación tengan evidencia.
- Las pruebas unitarias y de integración correspondientes hayan sido ejecutadas.
- Los permisos hayan sido verificados por rol.
- La exportación Word haya sido validada.
- No existan defectos críticos o altos sin resolver.
- Las pruebas de regresión de los módulos anteriores hayan sido revisadas.
- La documentación coincida con el código implementado.
- Las evidencias estén organizadas.
- Se confirme que no se realizaron modificaciones sobre `gym_db`.

Los elementos que no puedan verificarse deberán documentarse como pendientes, sin declararlos aprobados.

---

# 16. Suposiciones y decisiones confirmadas

| ID | Decisión | Estado |
|---|---|---|
| D-01 | Las notificaciones de vencimiento se generarán con tres días de anticipación. | Confirmada |
| D-02 | Las notificaciones comenzarán dentro del sistema. | Confirmada |
| D-03 | No se incluirá envío por correo electrónico ni SMS. | Confirmada para este sprint |
| D-04 | Los reportes se exportarán en formato Word `.docx`. | Confirmada |
| D-05 | La recepcionista podrá consultar y atender notificaciones de membresías. | Confirmada |
| D-06 | La recepcionista no tendrá acceso a reportes financieros globales. | Confirmada |
| D-07 | Se reutilizarán los módulos y registros existentes. | Criterio del proyecto |
| D-08 | No se modificará la base de datos real `gym_db`. | Restricción obligatoria |
| D-09 | Se utilizará `gym_db_pruebas` para desarrollo y validación. | Restricción obligatoria |

## Decisiones técnicas pendientes de validación

Antes de implementar deberán confirmarse mediante revisión del código y del esquema de pruebas:

1. El mecanismo que ejecutará periódicamente la revisión de vencimientos.
2. La estructura definitiva de persistencia de notificaciones.
3. Los criterios de autorización para que la recepcionista consulte alertas de accesos rechazados.
4. Si existen reportes del Sprint 3 que ya cubran parte de los reportes propuestos.
5. Los filtros y datos exactos que ofrecen actualmente los módulos de pagos, membresías y accesos.

Estas cuestiones no cambian las decisiones funcionales confirmadas; únicamente precisan cómo se integrarán con la implementación existente.

---

# 17. Resultado esperado

Al finalizar el Sprint 4, GymAccess contará con un módulo administrativo que permitirá consultar y atender notificaciones internas sobre vencimientos de membresías e intentos de acceso rechazados.

También permitirá generar reportes financieros y operativos con filtros por periodo, así como exportar los resultados a documentos Word.

Con estas funcionalidades se busca mejorar el seguimiento administrativo, facilitar la consulta de información y mantener un registro organizado de las situaciones que requieren atención, respetando los permisos de cada usuario y la integridad de los datos existentes.

**Fin de la especificación del Sprint 4.**