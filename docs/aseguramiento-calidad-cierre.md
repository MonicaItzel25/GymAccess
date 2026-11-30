# Aseguramiento de la calidad - Cierre del proyecto

**Proyecto:** GymAccess · **Corte:** 30 de noviembre de 2026

| Enlace | Dirección |
|---|---|
| Sistema desplegado | https://gymaccess-2pt1.onrender.com |
| Repositorio | https://github.com/MonicaItzel25/GymAccess |
| Tablero | Proyecto `GYM02` en Jira |

## 1. Resultado general

Los sprints 1 y 2 y las historias del Sprint 3 están construidos y pasan las pruebas automáticas. El Sprint 6 está parcial: el sistema está publicado con HTTPS. Los sprints 4 y 5 y el requisito FR-015 no se construyeron.

**Dictamen:** apto para demostración académica. No apto para operar con datos reales mientras falten privacidad, respaldos y revisión de seguridad.

## 2. Evidencia de ejecución

| Comprobación | Fecha | Entorno | Resultado |
|---|---|---|---|
| Pruebas del backend (52 archivos) | 29 nov | Local, `gym_db_pruebas` | 589 de 589 |
| Pruebas del frontend (20 archivos) | 29 nov | Local | 174 de 174 |
| Compilación del frontend | 29 nov | Local | Correcta, con aviso por el tamaño del archivo principal |
| Recorrido en navegador (Sprint 3 y corrección de rutinas) | 29 nov | Local | 57 de 57 |
| Migraciones en producción | 29 nov | TiDB Cloud | 7 de 7; 16 tablas y 18 llaves foráneas |
| Comprobación del sistema publicado | 30 nov | Render | Salud, páginas, modelos faciales, rechazo sin sesión y redirección a HTTPS correctos |

Las pruebas automáticas se ejecutan contra MySQL local, no contra TiDB. GitHub no ejecuta verificaciones automáticas.

## 3. Matriz de calidad

Las pruebas citadas están en `backend/tests/` y `frontend/src/`. «Producción» indica una comprobación en el sistema publicado.

| ID | Requisito | Criterio verificable | Prueba | Resultado | Prioridad | Observaciones |
|---|---|---|---|---|---|---|
| Q-01 | Inicio de sesión | JWT, bloqueo tras 5 intentos y error genérico | `auth.contract`, `auth.integration` | Aprobado | Alta | Inicio de sesión correcto en producción |
| Q-02 | Usuarios y roles | Protege al único administrador activo | `usuarios`, `usuarios-rol` | Aprobado | Alta | Cuenta de entrenador creada en producción |
| Q-03 | Clientes | Alta y edición con auditoría | `clientes`, `clientes-edicion` | Aprobado con defecto | Alta | GYM02-15: falla el alta sin correo desde la pantalla |
| Q-04 | Membresías | Tipos y asignación con precio acordado; una sola vigente | `membresias`, `tipos-membresia` | Aprobado en local | Alta | Alta en producción correcta; riesgo de concurrencia en TiDB |
| Q-05 | Pagos y adeudos | Rechaza pagos duplicados | `pagos`, `adeudos` | Aprobado | Alta | Un pago registrado en producción |
| Q-06 | Registro facial y acceso | Solo clientes registrados; historial de intentos | `rostros`, `acceso` | Aprobado | Alta | En producción: rostro registrado y acceso autorizado. No se probó un rechazo con cámara |
| Q-07 | Auditoría | Registra las operaciones relevantes; solo lectura | `auditoria`, `auditoria-integridad-s3` | Aprobado | Alta | Operaciones de producción registradas |
| Q-08 | Entrenadores y asignaciones | Una asignación vigente por cliente | `entrenadores`, `asignaciones` | Aprobado | Alta | Verificado en producción |
| Q-09 | Ejercicios y rutinas | Una rutina activa; editar conserva ejercicios desactivados | `ejercicios`, `rutinas`, `rutinas-desactivados` | Aprobado en local | Alta | En producción: ejercicios y una rutina creados; la activación no se probó |
| Q-10 | Objetivos y progreso | Solo clientes asignados | `objetivos-progresos` | Aprobado | Alta | En producción: un objetivo y un progreso registrados |
| Q-11 | Consulta del cliente | Solo ve su información | `mi-entrenamiento`, `clientes-mio` | Aprobado en local | Alta | Sin prueba en producción |
| Q-12 | Dashboard y personal asignado | Cifras según las reglas de cada módulo | `dashboard`, recorrido en navegador | Aprobado en local | Media | El dashboard responde en producción |
| Q-13 | Permisos | Cada rol es rechazado donde no corresponde | `matriz-denegaciones-s3` | Aprobado | Alta | El servidor valida los permisos |
| Q-14 | Acceso público | URL con HTTPS y rutas internas operativas | `despliegue`, comprobación remota | Aprobado | Alta | El plan gratuito suspende el servicio por inactividad |
| Q-15 | Base de producción | Base propia, TLS y migraciones en orden | `despliegue`, consulta de estructura | Aprobado parcial | Alta | Faltan respaldos y usuario con permisos mínimos |

## 4. Defectos

| ID | Defecto | Prioridad | Estado |
|---|---|---|---|
| GYM02-35 | No se podía editar una rutina con un ejercicio desactivado | Alta | Corregido ([PR #2](https://github.com/MonicaItzel25/GymAccess/pull/2)) |
| GYM02-15 | No se puede registrar un cliente sin correo desde la pantalla | Media | Abierto; se evita capturando el correo |
| — | El fondo de la barra lateral termina a media página en páginas largas | Baja | Abierto |

## 5. Pendientes declarados

| Pendiente | Situación |
|---|---|
| Sprint 4: notificaciones y reportes | Especificado, 0 de 63 tareas; hallazgos H-21 y H-22 abiertos |
| Sprint 5: privacidad y consentimientos | Propuesta |
| Sprint 6: respaldos, configuración segura, auditoría de seguridad y paquete final | Parcial |
| FR-015: historial de versiones de rutinas | Diseñado; requiere una migración |
| T114 (Sprint 3): alinear la documentación | Abierta |
| Sprint 1 (T014, T029 a T033) y Sprint 2 (T067): verificaciones y registro | Sin marcar |

## 6. Riesgos de la versión publicada

- El intento de acceso funciona sin sesión (diseño del kiosco) y es accesible desde Internet.
- No hay aviso de privacidad ni consentimiento para datos biométricos: usar datos ficticios o con autorización.
- TiDB no usa bloqueos de rango: no registrar la misma membresía desde dos sesiones a la vez.
