# Guía de validación futura: Sprint 4

> **Estado al 30 de noviembre de 2026**: implementado y publicado. Donde este documento hable de propuestas o pendientes anteriores, prevalece [revision-cierre.md](./revision-cierre.md).

**Plan**: [plan.md](./plan.md) | **Contratos**: [contracts/api.md](./contracts/api.md) | **Modelo**: [data-model.md](./data-model.md)

> Esta guía define validaciones para etapas posteriores. Ninguna se ejecutó en G-05. No ejecutar contra `gym_db`; cualquier futura prueba con datos requiere verificar y usar exclusivamente el entorno autorizado `gym_db_pruebas`.

## Prerrequisitos antes de ejecutar

1. Revisión/aprobación de `plan.md`, artefactos y decisiones aún abiertas.
2. Tareas y casos de prueba generados/revisados en etapa autorizada.
3. Implementación y dependencias explícitamente aprobadas; versión de Node documentada.
    El runtime objetivo del backend es Node.js 24.x (`>=24 <25`); `.nvmrc` fija `24.20.0` y el entorno de desarrollo reportó v24.20.0. Antes de integrar DOCX, obtener autorización de la versión elegida y verificar el runtime efectivo, el lockfile y el árbol de dependencias resultante. `docx` aún no está instalada y no se ha generado un archivo.
   Para pruebas de atención, verificar estáticamente que la migración de `notificaciones` y la tabla `auditoria` usan InnoDB; la migración S4 no existe todavía y no se consultará ningún motor de base de datos durante la planificación.
4. Obtener autorización para la zona IANA y la hora de ejecución diaria, configurarlas explícitamente y verificar que la misma zona se use al revisar vencimientos y al interpretar rangos `DATETIME`. Ningún valor se establece en este plan.
5. Confirmar que backend usa `.env.test` y que `DB_NAME` apunta a `gym_db_pruebas` antes de pruebas que accedan a datos. No usar migrador ni pruebas en esta etapa G-05.

## Escenarios futuros de aceptación

| Escenario | Validación esperada |
|---|---|
| Próximo vencimiento | Con revisión fechada en la zona configurada, membresía activa con fecha_fin a tres días naturales: se crea una notificación pendiente. |
| Idempotencia de membresía | Repetir la revisión y luego atender el aviso: no se crea otro con la misma clave tipo+membresía+vencimiento. |
| Inserción concurrente | Dos revisiones simultáneas para una misma clave producen una sola fila; colisión de clave duplicada se trata como resultado idempotente y otros errores no se ocultan. |
| Renovación atómica | Generador y renovación bloquean la misma membresía y rereleen su estado dentro de la transacción; si genera primero, renovación vuelve no aplicable el aviso pendiente; si renueva primero, el generador no emite aviso del periodo anterior. Una falla revierte las escrituras de esa transacción; avisos atendidos conservan su estado. |
| Acceso rechazado | Rechazo guardado y alerta vinculada al `id_acceso`; autorizado no genera alerta. Simular interrupción entre guardar acceso y generar alerta, reiniciar y confirmar reconciliación posterior sin duplicado. |
| Recuperación diaria | Detener el proceso y reiniciarlo después de la fecha exacta de aviso: si la membresía aún no venció, verificar que se genere tardíamente el aviso próximo; si ya venció, verificar que se genere solo el aviso de membresía vencida. No generar para periodos sustituidos ni duplicar/recrear existentes o atendidas. |
| Atención/auditoría | La transición condicional y el INSERT estricto de auditoría usan la misma conexión/transacción. Dos atenciones simultáneas producen una sola transición y un solo registro de éxito; la segunda recibe 409. Fallo del INSERT de auditoría o de la actualización revierte el cambio, no retorna éxito, responde 500 genérico y genera solo log técnico sanitizado, no prometido como durable ante caída total de DB. Verificar que commit confirmado contiene estado atendido y auditoría, y que rollback deja ambos sin confirmar. |
| Reporte financiero | Pagos se filtran por rango inclusivo de `fecha_pago`; comprobar sumas separadas para `pagado`, `pendiente` y `cancelado`, sin total combinado. Adeudos presentan detalle actual por membresía con regla vigente, sin periodo histórico ni suma global. |
| Reportes operativos | Clientes se filtran por rango inclusivo de `fecha_registro`; membresías por `fecha_inicio` (cohorte de inicios, no solapamiento). Para `DATETIME`, comprobar el día completo en la zona IANA configurada; mostrar estados actuales, nunca estados históricos. Validar conteos/desgloses contra filas fuente y estados vacíos. |
| Dashboard | Verificar que reportes detallados complementan los agregados enumerados en `research.md` sin duplicarlos como indicadores generales. |
| Permisos | Administrador permitido; recepcionista limitada a notificaciones de membresía; alertas de acceso/reportes globales denegados a recepcionista; entrenador/cliente denegados al módulo admin. |
| DOCX | Tras autorizar la versión, comprobar compatibilidad con runtime/lockfile, generación, MIME y encabezados; abrir el archivo y comparar filtros, filas, totales y estado vacío con la respuesta. Solo probar umbrales de 5.000 filas/10 MiB y excedentes con 413 si esos topes fueron aprobados; de lo contrario, medir memoria/latencia para proponer límites. Verificar errores antes de headers y no enviar JSON después de iniciar una descarga. |

## Comandos de prueba

Los comandos de Vitest y Supertest se definirán en `/speckit.tasks` después de aprobar el plan y revisar los archivos de pruebas existentes. No ejecutar durante G-05; preservar la guarda de entorno configurada en el helper de pruebas.
