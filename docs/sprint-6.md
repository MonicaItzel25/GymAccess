# Especificación del proyecto: Seguridad de producción, despliegue y cierre del sistema

**Proyecto:** GymAccess  
**Nombre del sprint:** Sprint 6 – Seguridad de producción, despliegue y cierre  
**Rama propuesta:** `006-sprint-6-despliegue-seguridad-produccion`  
**Estado:** Propuesta para revisión y validación  
**Plataforma:** Aplicación web  
**Base de datos:** MySQL en entorno de producción independiente.

---

## 1. Descripción general

### 1.1 Contexto

Después de completar los módulos funcionales y los mecanismos de protección de datos, GymAccess deberá prepararse para operar en un entorno público.

Los sprints anteriores contemplaron:

- **Sprint 1:** autenticación, usuarios, roles, permisos y clientes.
- **Sprint 2:** membresías, pagos, reconocimiento facial y control de accesos.
- **Sprint 3:** entrenadores, asignaciones, ejercicios, rutinas, objetivos, seguimiento, dashboard y auditoría.
- **Sprint 4:** notificaciones, reportes administrativos y exportación Word.
- **Sprint 5:** privacidad, consentimiento y protección de datos personales y biométricos.

El Sprint 6 estará enfocado en preparar el sistema para producción, reforzar su seguridad, configurar los servicios necesarios, realizar las validaciones finales y organizar los entregables del proyecto.

### 1.2 Problema identificado

Un sistema que funciona en un entorno local no está necesariamente preparado para publicarse en internet.

Es necesario configurar correctamente los servicios, proteger las credenciales, restringir las conexiones, asegurar la base de datos, habilitar HTTPS y comprobar que las funciones principales trabajan correctamente en producción.

### 1.3 Objetivo general

Desplegar GymAccess en un entorno público mediante una configuración segura, con conexión HTTPS, base de datos independiente, respaldos, controles de acceso, configuración protegida y documentación de entrega.

### 1.4 Objetivos específicos

1. Publicar la aplicación mediante una dirección HTTPS.
2. Configurar el backend y frontend para producción.
3. Implementar una configuración segura de variables de entorno.
4. Proteger las credenciales y secretos.
5. Configurar una base de datos independiente para producción.
6. Establecer respaldos y procedimientos de recuperación.
7. Revisar la seguridad del código y de las API.
8. Verificar los permisos por rol.
9. Ejecutar una matriz de pruebas.
10. Documentar los resultados, riesgos y pendientes.
11. Preparar el paquete de entrega académica.

---

## 2. Alcance del Sprint 6

### 2.1 Funcionalidades incluidas

| ID | Funcionalidad | Descripción |
|---|---|---|
| F-01 | Despliegue HTTPS | Publicar la aplicación utilizando una conexión segura. |
| F-02 | Configuración de producción | Configurar frontend, backend y servicios. |
| F-03 | Base de datos de producción | Crear una base independiente y aplicar las migraciones correspondientes. |
| F-04 | Protección de credenciales | Configurar variables de entorno y secretos. |
| F-05 | Seguridad de API | Restringir orígenes, validar permisos y proteger rutas. |
| F-06 | Respaldos | Configurar respaldos periódicos de MySQL. |
| F-07 | Recuperación | Verificar la restauración de respaldos en un entorno de prueba. |
| F-08 | Auditoría técnica | Revisar código, consultas y configuraciones. |
| F-09 | Pruebas finales | Ejecutar pruebas funcionales, de seguridad y regresión. |
| F-10 | Documentación | Registrar arquitectura, configuración y procedimientos. |
| F-11 | Entrega final | Preparar URL, credenciales, video y documentación. |

### 2.2 Funcionalidades fuera del alcance

- Aplicación móvil nativa.
- Modo offline.
- Pasarelas de pago en línea.
- Múltiples sucursales.
- Balanceo de carga.
- Alta disponibilidad avanzada.
- Escalamiento automático.
- Monitoreo avanzado de infraestructura.
- Nuevos módulos funcionales que no sean indispensables para corregir defectos críticos de seguridad.

---

## 3. Historias de usuario

### US-S6-01. Acceso público mediante HTTPS

**Como** administrador,  
**quiero** acceder a GymAccess mediante una dirección pública con HTTPS,  
**para** utilizar el sistema de forma segura desde internet y habilitar las funciones que requieren un contexto seguro, como la cámara del navegador.

**Criterios de aceptación:**
- La aplicación deberá estar disponible mediante una URL pública.
- La conexión deberá utilizar HTTPS.
- El certificado deberá ser válido.
- El frontend deberá comunicarse correctamente con el backend.
- No se deberán exponer rutas internas ni información de configuración.

### US-S6-02. Base de datos de producción y respaldos

**Como** administrador de sistemas,  
**quiero** contar con una base de datos independiente y respaldos periódicos,  
**para** proteger la información y recuperarla ante una falla.

**Criterios de aceptación:**
- Se utilizará una base de datos exclusiva de producción.
- Se aplicarán las migraciones en el orden correcto.
- Se configurará un usuario de base de datos con permisos mínimos necesarios.
- Se establecerá un procedimiento de respaldo.
- Se verificará que los respaldos puedan restaurarse en un entorno de prueba.
- Se documentarán la frecuencia y ubicación de los respaldos.

### US-S6-03. Configuración segura de producción

**Como** administrador de sistemas,  
**quiero** configurar las variables de entorno, credenciales y restricciones de conexión,  
**para** evitar que la información del sistema quede expuesta.

**Criterios de aceptación:**
- No se utilizarán valores predeterminados de desarrollo.
- Las variables obligatorias deberán configurarse en el proveedor de alojamiento.
- El servidor deberá impedir el inicio si faltan variables críticas.
- El CORS deberá aceptar únicamente los orígenes autorizados.
- La cuenta administrativa inicial deberá contar con credenciales seguras.
- Los errores internos no deberán mostrar stack traces.
- Los secretos no deberán aparecer en el repositorio.

### US-S6-04. Scripts de compilación y despliegue

**Como** desarrollador,  
**quiero** disponer de comandos documentados para compilar y ejecutar el sistema,  
**para** reproducir el despliegue de manera organizada.

**Criterios de aceptación:**
- Se documentará la compilación del frontend.
- Se documentará el inicio del backend.
- Se establecerán los requisitos de ejecución.
- Se documentarán las variables de entorno necesarias.
- Se evitará depender de configuraciones locales no documentadas.

### US-S6-05. Auditoría de seguridad y calidad del código

**Como** desarrollador,  
**quiero** revisar el código y la configuración del sistema,  
**para** identificar vulnerabilidades, errores y deuda técnica antes de publicarlo.

**Criterios de aceptación:**
- Se revisarán las consultas SQL.
- Se comprobará el uso de consultas parametrizadas.
- Se revisarán las validaciones de entrada.
- Se comprobarán las rutas protegidas.
- Se revisará el uso de JWT y bcrypt.
- Se verificará la protección de información biométrica.
- Se revisará el manejo de errores.
- Se documentarán los problemas detectados y su resolución.
- No se declarará listo para producción mientras existan riesgos críticos sin resolver.

### US-S6-06. Matriz de pruebas y evidencias

**Como** responsable del proyecto,  
**quiero** ejecutar una matriz de pruebas y documentar los resultados,  
**para** comprobar que GymAccess funciona correctamente en el entorno desplegado.

**Criterios de aceptación:**
- Cada caso deberá tener un resultado.
- Se registrarán pruebas aprobadas y no aprobadas.
- Se adjuntará evidencia cuando corresponda.
- Se comprobarán los permisos de cada rol.
- Se validarán las funciones principales.
- Se registrarán los defectos pendientes.
- Las pruebas deberán ejecutarse contra el entorno expresamente autorizado.

### US-S6-07. Paquete de entrega final

**Como** estudiante responsable del proyecto,  
**quiero** reunir la documentación y evidencias de GymAccess,  
**para** presentar el sistema y sus resultados al profesor.

**Criterios de aceptación:**
- Se tendrá una URL de acceso.
- Se prepararán credenciales de demostración.
- Se elaborará un video del flujo principal.
- Se actualizará la documentación de Notion y Jira.
- Se incluirán evidencias de las pruebas.
- Se documentará el estado real del sistema.

---

## 4. Flujo demostrable al cierre del sprint

1. Abrir la URL pública de GymAccess mediante HTTPS.
2. Iniciar sesión con una cuenta administrativa de producción.
3. Registrar un cliente y documentar su consentimiento.
4. Asignar una membresía.
5. Registrar un pago.
6. Registrar el consentimiento biométrico y realizar el registro facial.
7. Realizar un intento de acceso.
8. Consultar el historial de accesos.
9. Consultar el dashboard y generar un reporte financiero.
10. Exportar un reporte en formato Word.
11. Mostrar el procedimiento de respaldo y su restauración en un entorno de prueba.
12. Presentar la matriz de pruebas y el paquete de entrega.

Este flujo deberá ejecutarse con información de demostración autorizada y sin exponer datos personales reales innecesarios.

---

## 5. Entidades y componentes involucrados

| Componente | Operación |
|---|---|
| Frontend | Configuración de producción y compilación. |
| Backend | Variables de entorno, autenticación y rutas seguras. |
| MySQL | Base de producción independiente. |
| `usuarios` | Configuración de credenciales administrativas. |
| `auditoria` | Verificación del registro de operaciones. |
| `consentimientos` | Verificación del registro de autorizaciones. |
| `rostros` | Verificación de la protección de descriptores biométricos. |
| Migraciones | Aplicación ordenada del esquema completo. |

No se contempla crear nuevas tablas como parte normal de este sprint. Si la auditoría identifica una necesidad, deberá justificarse y aprobarse antes de realizar cambios.

---

## 6. Reglas de negocio

| ID | Regla | Descripción |
|---|---|---|
| RN-S6-01 | Variables obligatorias | Producción deberá contar con todas las variables críticas de configuración. |
| RN-S6-02 | Credenciales seguras | No se permitirán contraseñas predeterminadas de desarrollo. |
| RN-S6-03 | CORS restringido | El backend aceptará únicamente los orígenes autorizados. |
| RN-S6-04 | Errores protegidos | No se mostrarán detalles internos ni stack traces al usuario. |
| RN-S6-05 | Protección de secretos | Ningún secreto o credencial real deberá subirse al repositorio. |
| RN-S6-06 | HTTPS | El sistema deberá utilizar conexiones HTTPS en producción. |
| RN-S6-07 | Base independiente | Producción utilizará una base de datos independiente de las bases locales y de pruebas. |
| RN-S6-08 | Respaldos | Se deberá mantener un procedimiento documentado de respaldo y recuperación. |
| RN-S6-09 | Mínimo privilegio | Los usuarios y servicios de base de datos tendrán únicamente los permisos necesarios. |
| RN-S6-10 | Protección de información | No se expondrán contraseñas, hashes ni descriptores biométricos. |
| RN-S6-11 | Autorización | Los permisos deberán validarse en el backend. |
| RN-S6-12 | Trazabilidad | Las operaciones administrativas relevantes deberán conservar sus registros de auditoría. |
| RN-S6-13 | Consentimiento | El registro facial deberá respetar el consentimiento biométrico establecido en el Sprint 5. |
| RN-S6-14 | Documentación real | Jira, Notion y los documentos deberán reflejar el estado verdadero de implementación y pruebas. |
| RN-S6-15 | Integridad de respaldos | Los respaldos deberán comprobarse mediante restauraciones controladas. |

---

## 7. Seguridad de producción

### 7.1 Protección de credenciales

- Las credenciales de producción deberán ser diferentes de las utilizadas durante el desarrollo.
- No se permitirán contraseñas predeterminadas.
- Las contraseñas se almacenarán mediante bcrypt.
- Los secretos JWT deberán ser únicos y mantenerse fuera del repositorio.
- Los archivos `.env` no deberán publicarse.
- El archivo `.env.example` contendrá únicamente nombres de variables y valores de ejemplo no sensibles.
- No se compartirán credenciales administrativas reales dentro de documentos públicos o videos.

### 7.2 Seguridad de la conexión

- Se utilizará HTTPS.
- El certificado SSL/TLS deberá estar vigente.
- Las conexiones entre frontend y backend utilizarán el dominio autorizado.
- Se restringirá CORS mediante variables de entorno.
- Se evitarán conexiones administrativas de MySQL expuestas públicamente.

### 7.3 Seguridad del backend

- Las rutas privadas requerirán autenticación.
- Se validarán los permisos de cada operación.
- Se utilizarán consultas parametrizadas.
- Se validarán los datos recibidos.
- Se evitará mostrar errores internos.
- Se revisará la protección de los endpoints de clientes, pagos, membresías, accesos y consentimientos.
- Se comprobará que las rutas administrativas no puedan ser utilizadas por usuarios sin autorización.

### 7.4 Protección de información

- No se expondrán contraseñas ni hashes.
- No se devolverán descriptores faciales mediante la API.
- Se evitará incluir información personal innecesaria en los registros de errores.
- Los documentos exportados deberán respetar los controles de información del Sprint 4.
- Se utilizarán cuentas de prueba para las demostraciones.

### 7.5 Seguridad de la base de datos

- Producción tendrá una base independiente.
- El usuario de conexión no deberá utilizar una cuenta con privilegios administrativos innecesarios.
- Las credenciales se almacenarán como variables protegidas.
- Se documentarán los procedimientos de migración.
- Se configurarán respaldos.
- Se comprobará la restauración de los respaldos en un entorno aislado.

### 7.6 Protección de datos biométricos

- Se respetarán los consentimientos del Sprint 5.
- Se verificará que el descriptor facial no aparezca en respuestas de la API.
- Se comprobará el funcionamiento de la revocación.
- Se verificará que los accesos faciales respeten el estado del consentimiento.
- Se evitará utilizar datos biométricos reales en las pruebas cuando no sean necesarios.

### 7.7 Configuración adicional recomendada

Como parte de la revisión de seguridad, se evaluará la configuración de:
- Encabezados HTTP de seguridad.
- Limitación de solicitudes en rutas sensibles, especialmente autenticación.
- Validación de entradas y tamaño de solicitudes.
- Configuración de cookies, si se utilizan.
- Política de manejo de sesiones y expiración de JWT.
- Registro de eventos de seguridad.
- Actualización de dependencias vulnerables.

Estas medidas deberán incorporarse respetando la arquitectura actual y documentando cualquier cambio necesario.

---

## 8. Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-001 Seguridad | La aplicación deberá utilizar mecanismos de autenticación y autorización. |
| RNF-002 Disponibilidad | El sistema deberá estar disponible desde su dirección pública, de acuerdo con el servicio de alojamiento contratado. |
| RNF-003 Rendimiento | Las operaciones deberán evaluarse mediante mediciones con datos representativos. |
| RNF-004 Integridad | La información deberá conservarse correctamente durante el despliegue y los respaldos. |
| RNF-005 Compatibilidad | El sistema mantendrá React, Vite, Node.js, Express y MySQL. |
| RNF-006 Mantenibilidad | Se documentarán los procesos de compilación, configuración y despliegue. |
| RNF-007 Protección | Los secretos y datos sensibles deberán mantenerse protegidos. |
| RNF-008 Recuperación | Deberá existir un procedimiento de restauración de respaldos. |
| RNF-009 Usabilidad | El acceso y los mensajes de error deberán ser comprensibles. |
| RNF-010 Auditoría | Se conservarán los registros administrativos relevantes. |

---

## 9. Consideraciones técnicas

### 9.1 Arquitectura existente

- Frontend: React y Vite.
- Backend: Node.js y Express.
- Módulos: ES Modules.
- Base de datos: MySQL.
- Autenticación: JWT.
- Cifrado de contraseñas: bcrypt.
- Acceso a datos: mysql2.

### 9.2 Configuración de variables de entorno

Se deberán definir y validar las variables necesarias para producción, incluyendo:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `JWT_SECRET`
- `CORS_ORIGIN`
- Puerto de ejecución del backend.

Los nombres definitivos deberán coincidir con los utilizados por el código existente. El servidor no deberá arrancar si faltan variables críticas.

### 9.3 Base de datos

La base de datos de producción deberá ser independiente de:

- `gym_db`
- `gym_db_pruebas`

Se deberá revisar el historial real de migraciones y aplicar todas las migraciones necesarias, en orden y sobre una base de producción nueva.

No se asumirá que las migraciones terminan en el número 005. El conjunto definitivo deberá determinarse después de revisar los archivos existentes.

### 9.4 Respaldos

Se deberá establecer:

- Frecuencia de respaldo.
- Ubicación de almacenamiento.
- Responsable del procedimiento.
- Tiempo de conservación.
- Método de restauración.
- Evidencia de la última restauración comprobada.

Los respaldos deberán mantenerse protegidos y no almacenarse en repositorios públicos.

### 9.5 Despliegue

Se evaluarán las alternativas de alojamiento para frontend, backend y MySQL.

La selección deberá considerar:
- Costo.
- Compatibilidad tecnológica.
- Soporte HTTPS.
- Variables de entorno.
- Respaldos.
- Seguridad de acceso.
- Capacidad para ejecutar el reconocimiento facial desde el navegador.

La plataforma de alojamiento no se considerará confirmada hasta que se evalúen sus características y costos.

---

## 10. Pruebas y validación

### 10.1 Pruebas de despliegue

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-01 | Abrir la URL pública | Aplicación disponible. |
| CP-02 | Comprobar HTTPS | Certificado válido. |
| CP-03 | Conectar frontend con backend | Comunicación correcta. |
| CP-04 | Solicitud desde origen no autorizado | Solicitud restringida según la configuración. |
| CP-05 | Iniciar backend sin variables críticas | Inicio rechazado. |

### 10.2 Pruebas de seguridad

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-06 | Iniciar sesión con credenciales predeterminadas | Acceso rechazado. |
| CP-07 | Acceder a ruta protegida sin autenticación | Acceso denegado. |
| CP-08 | Utilizar una función con rol no autorizado | Acceso denegado. |
| CP-09 | Consultar información biométrica mediante API | Descriptor no expuesto. |
| CP-10 | Provocar un error interno | Mensaje genérico sin información interna. |
| CP-11 | Revisar repositorio | Sin secretos ni credenciales reales. |
| CP-12 | Enviar datos inválidos | Solicitud rechazada. |
| CP-13 | Revisar endpoints administrativos | Permisos comprobados en backend. |

### 10.3 Pruebas de base de datos

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-14 | Aplicar migraciones en base de producción vacía | Esquema completo. |
| CP-15 | Crear respaldo | Archivo generado correctamente. |
| CP-16 | Restaurar respaldo en entorno aislado | Datos recuperados. |
| CP-17 | Revisar usuario de conexión | Privilegios mínimos necesarios. |
| CP-18 | Verificar conexión de producción | No utiliza bases locales ni de pruebas. |

### 10.4 Pruebas funcionales y de regresión

Se comprobarán los módulos principales:

- Inicio y cierre de sesión.
- Usuarios y roles.
- Registro de clientes.
- Tipos de membresía y membresías.
- Pagos y adeudos.
- Reconocimiento facial y accesos.
- Entrenadores y asignaciones.
- Rutinas, ejercicios y objetivos.
- Consulta del progreso.
- Dashboard y auditoría.
- Notificaciones y reportes.
- Exportación Word.
- Aviso de privacidad y consentimientos.

### 10.5 Pruebas de rendimiento

Se medirá el comportamiento del sistema con datos representativos.

La validación de acceso facial deberá medir los tiempos de respuesta y registrar los resultados. El objetivo propuesto es una latencia inferior a 200 ms en el 95 % de los casos, si las condiciones técnicas y el entorno permiten alcanzarlo.

Este resultado no deberá declararse cumplido sin mediciones.

---

## 11. Entregables

| ID | Entregable | Descripción |
|---|---|---|
| E-01 | Aplicación desplegada | URL pública con HTTPS. |
| E-02 | Backend de producción | Servicio configurado y protegido. |
| E-03 | Base de datos | Base independiente de producción. |
| E-04 | Variables de entorno | Configuración segura y documentada. |
| E-05 | Respaldos | Procedimiento y evidencia de restauración. |
| E-06 | Auditoría de seguridad | Informe de revisión técnica. |
| E-07 | Matriz de pruebas | Resultados de validación. |
| E-08 | Documentación | Guía de instalación, configuración y despliegue. |
| E-09 | Video | Demostración del flujo principal. |
| E-10 | Paquete final | URL, credenciales de demostración y documentación. |

---

## 12. Documentación y entrega académica

### 12.1 Notion

Se actualizará la documentación del proyecto con:
- Descripción del sistema.
- Arquitectura.
- Estado de los sprints.
- Bitácora de calidad.
- Evidencias.
- Viabilidad y deuda técnica.
- Lecciones aprendidas.
- Entrega final.

### 12.2 Jira

Se actualizarán:
- Épicas.
- Historias de usuario.
- Tareas.
- Estados reales.
- Evidencias.
- Defectos pendientes.
- Avance final.

### 12.3 Paquete para el profesor

Se preparará:
- Enlace a Notion.
- URL pública de GymAccess.
- Credenciales de demostración.
- Video corto del funcionamiento.
- Documentación técnica.
- Matriz de pruebas.
- Evidencias del despliegue.

Las credenciales reales no deberán publicarse en documentos abiertos. Se utilizarán cuentas de demostración con permisos controlados.

---

## 13. Criterios de cierre

El Sprint 6 se considerará terminado cuando:

1. GymAccess esté disponible mediante HTTPS.
2. El frontend y backend estén conectados correctamente.
3. La configuración de producción no utilice valores predeterminados de desarrollo.
4. Los secretos se encuentren protegidos.
5. CORS esté restringido a los orígenes autorizados.
6. Los permisos se validen en el backend.
7. La base de datos de producción sea independiente.
8. Los respaldos se hayan generado y restaurado satisfactoriamente en un entorno de prueba.
9. Se haya realizado la auditoría de seguridad.
10. Las pruebas funcionales y de seguridad tengan resultados documentados.
11. Los defectos críticos estén resueltos.
12. Se haya preparado la documentación final.
13. El video y el paquete de entrega estén organizados.
14. Jira y Notion reflejen el estado real del proyecto.
15. Se haya confirmado que no se realizaron operaciones sobre `gym_db` ni sobre `gym_db_pruebas` durante el despliegue de producción.

Los criterios que no tengan evidencia deberán registrarse como pendientes, sin declararlos aprobados.

---

## 14. Riesgos y consideraciones

| ID | Riesgo | Impacto | Mitigación |
|---|---|---|---|
| R-01 | Exposición de credenciales | Crítico | Utilizar variables protegidas y evitar subir secretos. |
| R-02 | Configuración incorrecta de CORS | Alto | Autorizar únicamente el origen del frontend. |
| R-03 | Acceso no autorizado | Crítico | Revisar autenticación y permisos del backend. |
| R-04 | Pérdida de información | Crítico | Configurar respaldos y comprobar restauración. |
| R-05 | Error en migraciones | Alto | Revisar el historial y aplicar migraciones en orden. |
| R-06 | Exposición de información biométrica | Crítico | Revisar respuestas de API y permisos. |
| R-07 | Fallas de HTTPS | Alto | Validar certificado y configuración. |
| R-08 | Errores en producción | Alto | Realizar pruebas antes de publicar. |
| R-09 | Documentación desactualizada | Medio | Mantener Jira y Notion alineados con el estado real. |
| R-10 | Problemas del proveedor | Medio | Evaluar disponibilidad, costos y condiciones del alojamiento. |

---

## 15. Decisiones pendientes

1. Seleccionar el proveedor de alojamiento.
2. Definir el dominio o subdominio.
3. Determinar el proveedor y configuración de MySQL.
4. Definir la frecuencia y retención de respaldos.
5. Definir el almacenamiento de los modelos de reconocimiento facial.
6. Determinar las cuentas de demostración.
7. Establecer el formato definitivo de la matriz de pruebas.
8. Definir el procedimiento de actualización y recuperación del sistema.
9. Confirmar el presupuesto de alojamiento.

---

## 16. Resultado esperado

Al finalizar el Sprint 6, GymAccess contará con una versión desplegada y configurada para su operación en un entorno público, con medidas de seguridad, base de datos independiente, respaldos, documentación técnica y evidencias de validación.

También se contará con un paquete de entrega académica que refleje el funcionamiento real del sistema y sus resultados.

**Fin de la especificación del Sprint 6.**