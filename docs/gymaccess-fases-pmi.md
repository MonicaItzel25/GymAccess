# GymAccess - Backlog en las 5 fases del PMI, con fechas

> **Proyecto:** GymAccess, Sistema de Gestión de Acceso y Control Financiero para Gimnasio con Reconocimiento Facial. **Corte:** 2026-11-30.
> **Sistema desplegado:** https://gymaccess-2pt1.onrender.com · **Repositorio:** https://github.com/MonicaItzel25/GymAccess · **Tablero:** proyecto `GYM02` en Jira.
> **Calendario:** acta de constitución el **7 de octubre de 2026**, revisión del alojamiento el **30 de noviembre** y **entrega definitiva el jueves 3 de diciembre**.
> **Formato:** estilo Jira. Cada fase del PMI es una **épica** con su ventana de fechas y cada entregable es una **historia de usuario** con sus criterios de aceptación.
> **Estado:** ✅ Listo · 🔄 En curso · ⬜ Por hacer · ❓ Por decidir.
> **Fechas:** las del 14 de octubre al 30 de noviembre salen del historial real de commits y de las fechas de los archivos del repositorio; las del 1 al 7 de octubre y las posteriores al 30 de noviembre son planificadas.

**Línea de tiempo**

| Periodo | Fechas | Fase / trabajo | Estado |
|---|---|---|---|
| Octubre | 1 al 7 oct | PMI-E1 Inicio (acta firmada el 7 oct) | ✅ |
| Octubre | 8 al 14 oct | PMI-E2 Planificación: contexto, reglas y especificación del Sprint 1 | ✅ |
| Octubre | 14 al 15 oct | Sprint 1: base, autenticación, usuarios y clientes (MVP) | ✅ |
| Octubre | 16 al 18 oct | Sprint 2: membresías, pagos, adeudos, accesos y auditoría | ✅ |
| Octubre | 18 oct | PMI-E4 Monitoreo: validación manual del Sprint 1 (MVP) | ✅ |
| Octubre | 18 al 19 oct | Especificación, plan, tareas y migración del Sprint 3 | ✅ |
| Noviembre | 4 al 5 nov | Especificación, plan y tareas del Sprint 4 | ✅ |
| Noviembre | 11 al 20 nov | Reporte integral: interesados, arquitectura, presupuesto y aseguramiento de calidad del Sprint 4 | ✅ |
| Noviembre | 25 al 30 nov | Sprint 3: entrenadores, rutinas, objetivos, progreso, dashboard, auditoría e historial de versiones | ✅ |
| Noviembre | 25 nov | Propuestas de los sprints 5 (privacidad) y 6 (despliegue) | ✅ |
| Noviembre | 29 al 30 nov | Sprint 6 (parcial): despliegue en Render y TiDB Cloud con HTTPS | 🔄 |
| Noviembre | 30 nov | Sprint 5: privacidad y consentimientos, publicado | ✅ |
| Noviembre | 30 nov | Sprint 4: notificaciones, reportes y exportación a Word, publicado | ✅ |
| Noviembre | 30 nov | Rediseño: inicio de sesión, menú, bienvenida y aviso de privacidad | ✅ |
| Noviembre | 30 nov | Revisión del sistema alojado | ✅ |
| Diciembre | 1 al 3 dic | Auditoría final, cierre y **entrega definitiva** (3 dic) | 🔄 |
| Diciembre | 4 al 5 dic | **Holgura** (reserva) | ⬜ |

```text
Oct ──────────────────────────────── Nov ─────────────────────────────── Dic
1     7  8   14 15  18 19              4 5      11      20      25 27 29 30 1   3 4 5
[Inicio][Planif.][S1][S2][Spec S3]......[Spec S4][Reporte y QA S4][S3][S5][S4][S6 parcial][Cierre][Holgura]
```

**Resumen por fase**

| Épica | Fase PMI | Fechas | Historias | Estado |
|---|---|---|---|---|
| PMI-E1 | Inicio | 1 al 7 oct | PMI-1 a PMI-3 | ✅ |
| PMI-E2 | Planificación | 8 oct al 5 nov | PMI-4 a PMI-7 | ✅ |
| PMI-E3 | Ejecución | 14 oct al 30 nov | PMI-8 a PMI-13 | 🔄 |
| PMI-E4 | Monitoreo y control | 18 oct al 3 dic | PMI-14 a PMI-16 | 🔄 |
| PMI-E5 | Cierre | 30 nov al 3 dic | PMI-17 a PMI-19 | 🔄 |

**Roles:** gestor del proyecto (la alumna), docente, administrador, recepcionista, entrenador y cliente.

---

## PMI-E1 · Inicio (Initiation) · 1 al 7 oct · ✅

### PMI-1 · Acta de constitución
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 1 al 7 oct · **Estado:** ✅ Hecho
- **Historia:** Como gestora del proyecto, quiero un acta de constitución con el propósito, los objetivos y el alcance inicial para acordar con el docente qué se construye.
- **Criterios de aceptación:**
  - Describe el problema: el gimnasio no concentra en un solo sistema a sus clientes, membresías, pagos y accesos, y el control manual genera errores de captura y accesos sin pago.
  - Fija el objetivo: centralizar usuarios, clientes, membresías, pagos y accesos, con reconocimiento facial como mecanismo de identificación.
  - Define el alcance del MVP (Sprint 1) y de las funcionalidades posteriores.
  - Queda firmada el 7 de octubre de 2026.

### PMI-2 · Registro de interesados
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 1 al 7 oct · **Estado:** ✅ Hecho
- **Historia:** Como gestora del proyecto, quiero un registro de interesados con su interés e influencia para saber a quién sirve cada funcionalidad.
- **Criterios de aceptación:**
  - Incluye al dueño del gimnasio (patrocinador y administrador), al equipo de desarrollo, al recepcionista y a los clientes, cada uno con su interés y su influencia.
  - Distingue los cuatro roles del sistema: administrador, recepcionista, entrenador y cliente.

### PMI-3 · Concepción arquitectónica
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 1 al 7 oct · **Estado:** ✅ Hecho
- **Historia:** Como gestora del proyecto, quiero definir el stack y el uso de IA generativa para estructurar el desarrollo desde el inicio.
- **Criterios de aceptación:**
  - Aplicación web de tres capas: frontend en React con Vite, API REST en Node.js 24 con Express y ES Modules, y base de datos MySQL (local en desarrollo, TiDB Cloud en producción).
  - Seguridad con bcrypt, JWT con expiración de 8 horas y bloqueo de 15 minutos tras 5 intentos fallidos.
  - Reconocimiento facial con face-api.js, solo para clientes registrados y nunca para vigilancia.
  - Desarrollo con IA generativa y Spec Kit (specify → plan → tasks → analyze → implement).

---

## PMI-E2 · Planificación (Planning) · 8 oct al 5 nov · ✅

### PMI-4 · Especificación del sistema
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 8 al 14 oct (Sprint 1); 18 al 19 oct (Sprint 3); 4 al 5 nov (Sprint 4); 25 nov (propuestas de los sprints 5 y 6) · **Estado:** ✅ Hecho (sprints 1 a 5); ⬜ Sprint 6 en propuesta
- **Historia:** Como gestora del proyecto, quiero especificar cada sprint antes de construirlo para que la IA implemente lo pedido y no lo que inventó.
- **Criterios de aceptación:**
  - Cada sprint tiene en `specs/` su especificación, plan, investigación, modelo de datos, contratos de API, quickstart y lista de tareas.
  - El proyecto tiene reglas fijas en `docs/reglas.md`, `docs/project-context.md` y `AGENTS.md`.
  - Las dudas se aclaran antes de planear: el Sprint 4 registra las decisiones D-01 a D-12.

### PMI-5 · Alcance y Product Backlog
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 8 oct al 5 nov; actualizado el 25 nov · **Estado:** ✅ Hecho
- **Historia:** Como gestora del proyecto, quiero un enunciado de alcance y un backlog de épicas e historias para controlar qué entra y qué no.
- **Criterios de aceptación:**
  - **Entra:** autenticación y roles, usuarios, clientes, membresías y tipos de membresía, pagos con protección de duplicados, adeudos, registro facial, validación y autorización manual de acceso, historial de accesos, auditoría, dashboard, entrenadores, asignaciones, ejercicios, rutinas, objetivos y progreso.
  - **Propuesto después del MVP:** notificaciones y reportes con exportación a Word (Sprint 4), privacidad y consentimientos (Sprint 5), y despliegue con HTTPS y respaldos (Sprint 6).
  - **Queda fuera:** aplicación móvil, varias sucursales, nómina, inventarios, contabilidad completa, facturación electrónica, pagos bancarios integrados, tienda, clases grupales, vigilancia continua, registro público de cuentas y recuperación de contraseña por correo.

### PMI-6 · Presupuesto integral
- **Tipo:** Historia · **Prioridad:** Media · **Fechas:** 11 al 17 nov · **Estado:** ✅ Hecho
- **Historia:** Como gestora del proyecto, quiero un presupuesto con mano de obra, IA, alojamiento y reserva de riesgos para justificar el costo del proyecto.
- **Criterios de aceptación:**
  - La reserva de riesgos es el 15% del subtotal.
  - Los precios en dólares se convierten a $18.54 MXN por dólar (13 nov 2026).
  - La tabla es lo planeado. El despliegue real usa los planes gratuitos de Render y TiDB Cloud Starter, por lo que el alojamiento planeado ($240.62) no se ha gastado.
  - Las horas son estimadas porque no hubo registro de horas desde el inicio.

| Categoría | Cálculo | Subtotal (MXN) |
|---|---|---|
| Mano de obra (gestión) | 40 h × $150 | $6,000.00 |
| Mano de obra (pruebas) | 30 h × $150 | $4,500.00 |
| Herramientas de IA (Claude Pro) | 2 meses × 20 USD (≈ $370.76 al mes) | $741.52 |
| Alojamiento (Hostinger VPS KVM 1, plan A) | 2 meses × 6.49 USD (≈ $120.31 al mes) | $240.62 |
| **Subtotal** | | **$11,482.14** |
| Reserva de riesgos | $11,482.14 × 15% | $1,722.32 |
| **Costo total** | | **$13,204.46** |

### PMI-7 · Plan de gestión de riesgos
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 11 al 20 nov · **Estado:** ✅ Hecho
- **Historia:** Como gestora del proyecto, quiero identificar los riesgos con su probabilidad, impacto y respuesta para actuar antes de que afecten la entrega.
- **Criterios de aceptación:**
  - Cada riesgo tiene probabilidad (A, M o B), impacto, respuesta, plazo y estado.
  - Cubre los riesgos base: recursos, operación, desempeño, claridad, alcance, costo y tiempo.

| No. | Riesgo | Prob. | Impacto | Respuesta | Plazo | Estado |
|---|---|---|---|---|---|---|
| 1 | Las pruebas o migraciones modifican la base real `gym_db` | M | Pérdida de datos reales | Base separada `gym_db_pruebas`, guarda en las pruebas e inicializador de producción que rechaza servidores locales. Las migraciones aún contienen `USE gym_db;` | Desde el Sprint 3 (25 nov) | Mitigado |
| 2 | Contratiempos operativos: versiones de Node, Docker y WSL | M | No se puede avanzar ni demostrar | Fijar Node 24 en `.nvmrc` y documentar el entorno | Antes de cada sprint | Mitigado |
| 3 | Bajo desempeño del código generado por IA | M | Errores en pagos, accesos o permisos | Pruebas automáticas y validación manual por sprint | Cada sprint | Mitigado |
| 4 | Falta de claridad en lo que se pide a la IA | A | Se implementa algo distinto de lo pedido | Aclarar decisiones antes de planear (D-01 a D-12) y reglas en `AGENTS.md` | Antes de programar | Mitigado |
| 5 | Corrupción del alcance: se especificaron 6 sprints y no todos se construyeron a tiempo | A | El cierre no incluye lo especificado | Se cerró el Sprint 3, se desplegó y se publicaron los sprints 5 y 4; queda parte del Sprint 6 | 3 dic | Reducido |
| 6 | Costos y tiempo sin registro de horas | M | Se subestima el costo | Reserva del 15% y registro de horas desde el 26 nov | Continuo | Abierto |
| 7 | Exportación a Word sin dependencia validada (H-21) y auditoría fuera de la transacción (H-22) | M | Reportes que no abren o atenciones sin rastro | `docx` 9.5.1 validado con Microsoft Word; atención y auditoría en una transacción | 30 nov | Reducido: falta probar fallos de actualización y confirmación, y la revisión formal |
| 8 | El plan gratuito suspende el servicio o agota cuotas | M | La demostración falla o tarda | Abrir la aplicación antes de presentarla y revisar los paneles | Antes de la entrega | Abierto |
| 9 | TiDB no usa bloqueos de rango: dos altas simultáneas podrían dejar dos membresías vigentes | B | Datos inconsistentes | Registrar desde una sola sesión; corregir bloqueando la ficha del cliente | Siguiente iteración | Abierto |
| 10 | Datos biométricos expuestos en Internet sin respaldo legal completo | M | Incumplimiento y daño a personas | Publicados aviso, consentimientos y revocación; faltan domicilio, contacto y revisión legal | Antes de uso real | Reducido |
| 11 | Dependencias con vulnerabilidades conocidas (7 en producción según `npm audit`) | M | Explotación de un paquete vulnerable | Revisar y actualizar en la revisión de seguridad | Antes de uso real | Abierto |
| 12 | Documentos Word grandes agotan la memoria del plan gratuito | B | La aplicación se reinicia | Límite de 5,000 filas y tabla ligera (unos 393 MiB en la medición local) | Continuo | Reducido |

---

## PMI-E3 · Ejecución (Execution) · 14 oct al 30 nov · 🔄

> Cada historia es un sprint y enlaza sus historias de usuario en `specs/`.

### PMI-8 · Sprint 1: base, autenticación, usuarios y clientes (MVP)
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 14 al 15 oct · **Estado:** ✅ Hecho · **Producto:** `specs/001-sprint1-base-auth` (27 de 33 tareas marcadas; abiertas T014 y T029 a T033, de verificación y registro)
- **Historia:** Como administrador, quiero iniciar sesión y gestionar usuarios, roles y clientes para empezar a operar el gimnasio.
- **Criterios de aceptación:**
  - Inicio de sesión con JWT, bloqueo tras 5 intentos fallidos y errores genéricos.
  - Gestión de usuarios y roles, con protección del único administrador activo.
  - Registro de clientes con auditoría del usuario que hace el cambio.
  - Las cuentas con rol cliente exigen una ficha de cliente.
  - Rediseño de la pantalla de inicio de sesión con pruebas de componente.

### PMI-9 · Sprint 2: membresías, pagos, accesos y auditoría
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 16 al 18 oct · **Estado:** ✅ Hecho · **Producto:** `specs/002-sprint-2-membresias-pagos-reconocimiento-acceso`
- **Historia:** Como recepcionista, quiero asignar membresías, registrar pagos y controlar el acceso para que solo entren clientes al corriente.
- **Criterios de aceptación:**
  - Tipos de membresía y asignación con precio acordado.
  - Pagos con protección de duplicados y consulta de adeudos.
  - Autorización manual de ingreso en recepción e historial de intentos de acceso.
  - Auditoría de operaciones relevantes y dashboard con estadísticas reales por rol.
  - Registro facial y validación de acceso con face-api.js: implementado; el 30 nov se registró un rostro y se autorizó un acceso en producción.
  - Pendiente: T067, prueba manual de humo.

### PMI-10 · Sprint 3: entrenadores, rutinas y dashboard administrativo
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 25 al 30 nov · **Estado:** ✅ Hecho (122 de 122 tareas) · **Producto:** `specs/003-sprint-3-entrenadores-rutinas-dashboard` · **Evidencia:** [PR #1](https://github.com/MonicaItzel25/GymAccess/pull/1), [PR #2](https://github.com/MonicaItzel25/GymAccess/pull/2) y [PR #5](https://github.com/MonicaItzel25/GymAccess/pull/5)
- **Historia:** Como entrenador, quiero consultar a mis clientes asignados, crear sus rutinas y registrar su progreso para dar seguimiento a su entrenamiento.
- **Criterios de aceptación:**
  - Entrenadores, asignaciones, catálogo de ejercicios y rutinas.
  - Objetivos, progreso, «Mi rutina» y «Mi progreso».
  - Un entrenador no puede ver ni modificar el progreso de clientes no asignados (cubierto por pruebas).
  - Dashboard administrativo, personal asignado y pantalla de auditoría.
  - Historial de versiones de las rutinas (FR-015).

### PMI-11 · Sprint 4: notificaciones y reportes
- **Tipo:** Historia · **Prioridad:** Media · **Fechas:** 30 nov · **Estado:** ✅ Funciones publicadas (44 de 63 tareas; faltan pruebas adicionales y revisiones) · **Producto:** `specs/004-sprint-4-notificaciones-reportes` · **Evidencia:** [PR #12](https://github.com/MonicaItzel25/GymAccess/pull/12), [PR #15](https://github.com/MonicaItzel25/GymAccess/pull/15)
- **Historia:** Como administrador, quiero avisos de membresías por vencer o vencidas, alertas de accesos rechazados y reportes exportables para actuar a tiempo y tomar decisiones.
- **Criterios de aceptación:**
  - Notificaciones de membresías próximas a vencer y vencidas, y alertas de accesos rechazados.
  - Consulta y atención de notificaciones con auditoría en la misma transacción.
  - Reportes de pagos, adeudos, clientes, membresías y accesos con filtros y exportación a Word.
  - Observación: en producción se comprobó que las rutas exigen sesión y que se generaron alertas; falta recorrer los reportes en el sistema publicado.

### PMI-12 · Sprint 5: privacidad y protección de datos biométricos
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 30 nov · **Estado:** ✅ Hecho · **Producto:** `specs/005-sprint-5-privacidad` · **Evidencia:** [PR #5](https://github.com/MonicaItzel25/GymAccess/pull/5) y [PR #6](https://github.com/MonicaItzel25/GymAccess/pull/6)
- **Historia:** Como administrador, quiero avisos de privacidad y registro de consentimientos para proteger los datos personales y biométricos de los clientes.
- **Criterios de aceptación:**
  - Aviso de privacidad público, consentimiento en el alta y consentimiento expreso antes del rostro.
  - Aceptación del personal, revocación con eliminación del dato biométrico y consulta de consentimientos.
  - Observación: el aviso es una propuesta académica; faltan domicilio, contacto y revisión legal. Su presentación se mejoró sin cambiar el texto ([PR #11](https://github.com/MonicaItzel25/GymAccess/pull/11)).

### PMI-13 · Sprint 6: despliegue y seguridad de producción
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 29 al 30 nov · **Estado:** 🔄 En curso (parcial) · **Producto:** `docs/despliegue-render-tidb.md` · **Evidencia:** [PR #3](https://github.com/MonicaItzel25/GymAccess/pull/3) y https://gymaccess-2pt1.onrender.com
- **Historia:** Como gestora del proyecto, quiero desplegar el sistema con HTTPS, base de datos de producción y respaldos para que el gimnasio lo use fuera del entorno local.
- **Criterios de aceptación:**
  - Hecho: acceso público con HTTPS, y compilación y despliegue documentados.
  - Parcial: base de producción propia con las 10 migraciones; faltan respaldos automáticos y un usuario con permisos mínimos.
  - Parcial: secretos fuera del repositorio y administrador con credenciales propias; falta revisar el resto de la configuración segura.
  - Pendiente: auditoría de seguridad, video y paquete de entrega final.

---

## PMI-E4 · Monitoreo y control (Monitoring & Controlling) · 18 oct al 3 dic · 🔄

### PMI-14 · Auditoría de calidad del MVP
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 18 oct · **Estado:** 🔄 Casi hecho
- **Historia:** Como gestora del proyecto, quiero auditar el Sprint 1 para demostrar que cumple sus requisitos.
- **Criterios de aceptación:**
  - Cada requisito tiene su criterio verificable, su prueba, su resultado, su prioridad y sus observaciones (`specs/001-sprint1-base-auth/validacion-manual.md`).
  - Las pruebas automáticas pasan: el 30 nov, 681 de 681 del backend y 224 de 224 del frontend (incluyen todos los sprints construidos).
  - Pendiente: registrar la verificación manual T029 y T030.

### PMI-15 · Auditoría de calidad de la fase 2 (avance al 20 de noviembre)
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 18 oct al 29 nov · **Estado:** 🔄 En curso
- **Historia:** Como gestora del proyecto, quiero auditar los sprints 2 y 3 con los mismos rubros para comprobar que lo nuevo no rompió lo anterior.
- **Criterios de aceptación:**
  - Validación manual del Sprint 2 (`validacion-manual.md`) y de la US5 del Sprint 3 (`validacion-manual-us5.md`).
  - Aseguramiento de calidad documental del Sprint 4 con puertas G-01 a G-08, decisiones, riesgos, trazabilidad y hallazgos (`docs/aseguramiento-calidad-sprint-4.md`, 20 nov).
  - Hallazgos pendientes de cierre: H-21 (exportación DOCX, con evidencia) y H-22 (auditoría transaccional, parcialmente probada).

### PMI-16 · Auditoría de calidad de la fase 3 (cierre, 30 de noviembre)
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 27 al 30 nov · **Estado:** 🔄 En curso · **Producto:** `docs/aseguramiento-calidad-cierre.md`
- **Historia:** Como gestora del proyecto, quiero auditar las últimas integraciones para cerrar el semestre con lo construido verificado.
- **Criterios de aceptación:**
  - Cada criterio de los sprints 3 y 4 queda con prueba y resultado.
  - Los defectos se registran con su prioridad.

---

## PMI-E5 · Cierre (Closing) · 30 nov al 3 dic · 🔄

### PMI-17 · Entrega final del software
- **Tipo:** Historia · **Prioridad:** Alta · **Fechas:** 30 nov al 3 dic · **Estado:** 🔄 En curso · **Evidencia:** https://gymaccess-2pt1.onrender.com
- **Historia:** Como gestora del proyecto, quiero entregar el sistema con las fases concluidas para que el docente lo evalúe.
- **Criterios de aceptación:**
  - El sistema funciona desplegado en Internet con los sprints entregados.
  - El resto del Sprint 6 se declara como pendiente.
  - Rediseño entregado: inicio de sesión, menú lateral por secciones y bienvenida del administrador ([PR #7](https://github.com/MonicaItzel25/GymAccess/pull/7), [PR #9](https://github.com/MonicaItzel25/GymAccess/pull/9), [PR #10](https://github.com/MonicaItzel25/GymAccess/pull/10), [PR #13](https://github.com/MonicaItzel25/GymAccess/pull/13), [PR #14](https://github.com/MonicaItzel25/GymAccess/pull/14)).
  - El reporte final enlaza repositorio, tablero y sistema desplegado.

### PMI-18 · Viabilidad y deuda técnica
- **Tipo:** Historia · **Prioridad:** Media · **Fechas:** 30 nov · **Estado:** 🔄 En curso
- **Historia:** Como gestora del proyecto, quiero un dictamen de viabilidad y de deuda técnica para decir si el sistema está listo para producción.
- **Criterios de aceptación:**
  - Deuda: sin respaldos automáticos de producción; aviso de privacidad sin domicilio, contacto ni revisión legal; sin revisión de seguridad formal (incluye dependencias vulnerables); pruebas adicionales del Sprint 4; posible doble membresía simultánea en TiDB.
  - Dictamen propuesto: **apto para demostración académica; no apto para operar con datos reales** hasta completar el aviso con revisión legal, los respaldos y la revisión de seguridad.

### PMI-19 · Lecciones aprendidas
- **Tipo:** Historia · **Prioridad:** Media · **Fechas:** 30 nov · **Estado:** 🔄 Borrador por confirmar
- **Historia:** Como gestora del proyecto, quiero reflexionar sobre el ciclo completo para dejar documentado qué funcionó y qué mejorar.
- **Criterios de aceptación:**
  - Registra aciertos y mejoras de la gestión con IA, del alcance, de la calidad y de los costos.
  - La alumna confirma el texto antes de la entrega.

| Qué funcionó | Qué mejorar |
|---|---|
| Especificar con Spec Kit antes de programar redujo el retrabajo | Llevar un registro de horas y costos desde el principio |
| Fijar reglas del proyecto (ES Modules, no tocar `gym_db`) mantuvo el estilo | Controlar el alcance: se especificaron más sprints de los que se podían construir |
| Separar la base de pruebas protegió los datos reales | Construir cada sprint justo después de especificarlo, sin dejar huecos |
| Las decisiones por escrito (D-01 a D-12) evitaron que la IA inventara | Fijar las versiones de dependencias desde el inicio |
| Las pruebas automáticas permitieron desplegar sin romper lo anterior | Probar el despliegue antes del último día |

---

**Holgura · 4 al 5 de diciembre (no es parte de las 5 fases ni del cierre)**

> La holgura es una reserva de tiempo aparte, posterior a la entrega definitiva del 3 de diciembre.

- **Regla:** no forma parte del plan de trabajo.
- **Excepción:** solo para corregir defectos críticos detectados en la entrega.
- **Nunca:** funciones nuevas fuera del backlog.
