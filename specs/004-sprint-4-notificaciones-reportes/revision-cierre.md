# Revisión de cierre: Sprint 4

**Fecha de revisión**: 30 de noviembre de 2026 · **Estado**: aprobado por el responsable del proyecto el 30 de noviembre de 2026

## 1. Evidencia de ejecución

| Comprobación | Entorno | Resultado |
|---|---|---|
| Pruebas del backend (57 archivos) | `gym_db_pruebas` | 698 de 698 |
| Pruebas del frontend (28 archivos) | Local | 224 de 224 |
| Recorrido de las siete historias en navegador | Backend y frontend reales, `gym_db_pruebas` | 12 de 12 comprobaciones |
| Documentos Word de los cinco reportes | Microsoft Word | Abren; filas y resumen presentes; sin correos |
| Consultas de reportes y notificaciones | TiDB Cloud, solo lectura | Sin errores; `notificaciones` y `auditoria` en InnoDB |
| Recorrido en el sistema publicado | Render y TiDB Cloud, navegador | Cinco reportes consultados y descargados (abren en Word y coinciden); una notificación atendida y visible en el historial |

## 2. Implementación frente al contrato

- Rutas implementadas como en `contracts/api.md`; solo el administrador usa `/api/reportes`.
- Límite de exportación: 5,000 filas. No se aplica el límite propuesto de 10 MiB.
- El documento se genera completo antes de enviar encabezados, por lo que no existe un fallo posterior a ellos; los fallos previos responden JSON sin detalles.
- La revisión diaria corre a las 06:00 y al arrancar, con temporizador propio.

## 3. Revisión de seguridad (T060)

| Aspecto | Resultado |
|---|---|
| Permisos en el backend | Probados por rol: 401 sin sesión y 403 sin permiso |
| Consultas | Los valores van parametrizados; los fragmentos interpolados son constantes del código |
| Datos mínimos | Reportes sin correo, teléfono, dirección, contraseñas ni datos biométricos |
| Descargas | `no-store`, `nosniff` y nombre sin datos personales |
| Datos de origen | Consultar y exportar no los modifica |
| Registros del servidor | La atención registra solo el código del fallo. El manejador general anota la URL y el mensaje: una búsqueda por nombre podría aparecer en el registro si falla (riesgo bajo, abierto) |
| Dependencias | `npm audit`: 7 vulnerabilidades en producción, ninguna en `docx` (abierto, Sprint 6) |

## 4. Hallazgos

**H-21 (exportación Word)**: dependencia fijada, contenido, encabezados, límite, errores, apertura en Word y medición de memoria. Evidencia completa.

**H-22 (atención y auditoría)**: motor transaccional, misma conexión, dos atenciones simultáneas, fallo de auditoría, de actualización y de confirmación, con reversión y sin éxito aparente. Evidencia completa. Un registro del servidor no es durable ante una caída total de la base.

**Corregido en esta revisión**: la atención registraba el mensaje original del error, que podía incluir SQL; la generación de avisos usa ahora lectura confirmada para ver una renovación simultánea.

## 5. Límites

- Las pruebas de escritura se ejecutan en MySQL local, no en TiDB.
- En el plan gratuito, el servicio se suspende por inactividad: la revisión de las 06:00 puede no ocurrir y se recupera al arrancar.
- Varias descargas simultáneas cercanas a 5,000 filas podrían superar los 512 MB.

## 6. Aprobación

El 30 de noviembre de 2026 el responsable del proyecto aprobó el cierre del Sprint 4, con H-21 y H-22 cerrados.

Actualización posterior: el análisis de consistencia se ejecutó después del cierre; ver [analisis.md](./analisis.md).

Observaciones aceptadas al aprobar: el análisis aún no se había ejecutado; los avisos de membresía no se probaron en el sistema publicado porque no había membresías por vencer ni vencidas; H-24 (dependencias) pasa al Sprint 6.
