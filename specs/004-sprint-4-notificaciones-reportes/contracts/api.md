# Contrato propuesto de API: Sprint 4

> **Estado al 30 de noviembre de 2026**: implementado y publicado. Donde este documento hable de propuestas o pendientes anteriores, prevalece [revision-cierre.md](../revision-cierre.md).

**Plan**: [../plan.md](../plan.md) | **Especificación**: [../spec.md](../spec.md)

Contrato de diseño para revisión; no corresponde a endpoints implementados. Todas las operaciones pasan por backend, formato de respuesta del proyecto y middleware `autenticar`/`autorizar(...)`. Los filtros que requieran nuevos parámetros deben validarse con `express-validator` y consultas parametrizadas.

## Convenciones

- Respuesta exitosa con el envoltorio existente `{ "ok": true, "data": ... }`; errores con `{ "ok": false, "message": "..." }` y códigos HTTP apropiados.
- No retornar hashes, tokens, secretos, biometría ni campos financieros/personales no necesarios.
- El frontend nunca accede a MySQL.
- Administrador: alcance S4 completo. Recepcionista: notificaciones de membresía solamente. Entrenador y cliente: sin acceso administrativo.

## Notificaciones — `/api/notificaciones`

| Método y ruta | Roles | Propósito |
|---|---|---|
| `GET /api/notificaciones?tipo=&estado=` | Administrador; recepcionista solo tipos de membresía | Consultar por filtros establecidos en FR-011; no permitir filtrar para ampliar visibilidad. |
| `PATCH /api/notificaciones/:id/atencion` | Administrador; recepcionista solo notificación de membresía | Cambiar pendiente a atendida; el actor se toma de sesión, nunca del body. |

### Validación y respuestas de notificaciones

- `tipo` solo admite `membresia_por_vencer`, `membresia_vencida` o `acceso_rechazado`; `estado` solo admite `pendiente`, `atendida` o `no_aplicable`. Parámetros vacíos se consideran omitidos; valores no admitidos o un `id` no entero positivo responden `400`.
- Una consulta sin filtros devuelve solo los tipos permitidos para el rol autenticado. Si la recepcionista solicita explícitamente un tipo reservado al administrador, responde `403`; los filtros no amplían nunca la visibilidad.
- `GET` responde `200` con `data` como lista, incluso si está vacía. Cada elemento expone `id_notificacion`, `tipo`, `descripcion`, `fecha_generacion`, `estado`, las referencias de origen aplicables y, cuando exista, `id_usuario_atencion` y `fecha_atencion`. La referencia de membresía puede incluir cliente y `fecha_vencimiento`; la de acceso conserva solo los datos disponibles del registro original. No se incluyen campos distintos a los necesarios para la operación.
- `PATCH` no requiere body; cualquier actor o fecha enviados por el cliente se ignoran o rechazan y nunca sustituyen los datos de sesión/reloj del servidor. Responde `200` con la notificación atendida después del commit. Un identificador mal formado responde `400`.

El contrato de atención no admite mutar fechas, relaciones de origen ni tipo. La transición solo procede desde `pendiente`; la actualización y la inserción estricta de auditoría comparten una transacción/conexión. Si una segunda solicitud encuentra la notificación ya atendida o deja de estar pendiente, responde `409` sin repetir auditoría de éxito. Si falla la auditoría, se revierte la transición y no se considera atendida; responde error controlado `500`. La respuesta de éxito solo se envía después de confirmar el commit. Alertas de acceso y sus detalles quedan reservados al administrador. No se expone endpoint público para disparar el job diario.

Este contrato es propuesto, no implementado: la inspección no encontró modelo, ruta ni migración S4 para notificaciones. La transacción compartida requiere que la futura tabla `notificaciones` y la tabla `auditoria` sean InnoDB; la migración existente declara InnoDB solo para `auditoria`, por lo que la futura migración S4 debe declarar explícitamente el mismo motor.

El proceso de backend ejecuta internamente la reconciliación de notificaciones de membresía al iniciar el servicio y en cada ciclo diario: si la membresía todavía no venció, genera tardíamente el aviso próximo omitido aunque haya pasado su fecha exacta; si ya venció y no fue sustituida por renovación, genera únicamente el aviso de membresía vencida. Omite periodos sustituidos y conserva sin recrear las notificaciones existentes o atendidas. Este proceso no se invoca desde una ruta pública.

## Reportes financieros

| Método y ruta propuesta | Roles | Filtros/datos |
|---|---|---|
| `GET /api/reportes/financieros/pagos?desde=&hasta=&cliente=&membresia=&metodo_pago=&estado=` | Administrador | `desde` y `hasta` son obligatorios e inclusivos sobre `fecha_pago`; validar formato y orden. Los filtros opcionales se limitan a columnas/valores existentes. |
| `GET /api/reportes/financieros/adeudos` | Administrador | Detalle de saldos actuales por membresía con la regla existente; no acepta periodo, no ofrece saldos históricos ni suma global. |
| `GET /api/reportes/financieros/pagos/docx?...` | Administrador | Genera el mismo conjunto del reporte de pagos con los mismos filtros normalizados. |
| `GET /api/reportes/financieros/adeudos/docx` | Administrador | Exporta la fotografía actual de adeudos, no un estado histórico ni un periodo de pagos. |

Los valores posibles de `estado` no se amplían: pagos existentes (`pagado`, `pendiente`, `cancelado`). El reporte presenta la suma de `monto` por separado para cada estado; no combina estados en un total único y solo etiqueta el importe de `pagado` como efectivamente pagado. El cálculo del saldo actual de adeudo cuenta solo pagos `pagado`, exactamente como el módulo existente; no se aplica a una fecha pasada. La consulta global y exportación no están disponibles a recepcionista.

## Reportes operativos

| Método y ruta propuesta | Roles | Filtros candidatos basados en fuentes |
|---|---|---|
| `GET /api/reportes/operativos/clientes?buscar=&desde=&hasta=&estado=` | Administrador | Rango inclusivo por `fecha_registro`; búsqueda por nombre/apellido y estado actual (`activo`, `inactivo`) opcionales. |
| `GET /api/reportes/operativos/membresias?desde=&hasta=&tipo=&estado=` | Administrador | Rango inclusivo por `fecha_inicio` (cohorte de inicios, no solapamiento); tipo y estado actual (`activa`, `vencida`, `suspendida`, `cancelada`) opcionales. |
| `GET /api/reportes/operativos/accesos?desde=&hasta=&cliente=&resultado=` | Administrador | Fechas, cliente y resultados existentes (`autorizado`, `rechazado`); conservar cliente nulo y motivo original. |
| `GET /api/reportes/operativos/{clientes|membresias|accesos}/docx?...` | Administrador | Mismos filtros y datos que consulta; el documento puede indicar que no hay resultados. |

### Validación y respuestas de reportes

- `desde` y `hasta` deben usar `YYYY-MM-DD`; ambos son obligatorios para consultas con periodo. Fechas imposibles, rango invertido y valores de filtros fuera de los catálogos de origen responden `400`. El reporte de adeudos no acepta parámetros de periodo.
- Las consultas válidas responden `200` con `{ "ok": true, "data": { "resultados": [...], "filtros": {...}, "periodo": {...} } }` cuando hay periodo. Pagos incluyen `totales_por_estado` separado para `pagado`, `pendiente` y `cancelado`; adeudos incluyen el detalle por membresía y omiten periodo y suma global. Los reportes operativos contienen las filas filtradas y conteos/desgloses derivados de esas mismas filas. Sin coincidencias, `resultados` es `[]` y los conteos/importes correspondientes son cero; no se generan registros ficticios.
- La descarga DOCX válida responde `200` con bytes, no con el envoltorio JSON. Los errores anteriores al inicio de la descarga mantienen el envoltorio JSON y el código aplicable. Una falla posterior a enviar encabezados no debe intentar una segunda respuesta JSON.

Los rangos `desde`/`hasta` incluyen ambos límites. Para `DATE`, comparar ambos días directamente; para `DATETIME`, incluir el día calendario completo en la zona IANA configurada para el sistema. Membresías se seleccionan por cohorte de inicios (`fecha_inicio`), no por solapamiento. Los estados de clientes y membresías son los vigentes al momento de consulta; no se calcula su estado histórico. Los reportes operativos presentan conteos de las filas filtradas y desgloses por tipos/estados existentes, sin totales financieros inventados.

El reporte de adeudos solo presenta el saldo actual por membresía calculado con la regla vigente. No calcula ni incluye una suma global de adeudos.

## Respuesta de exportación DOCX

Los endpoints `.../docx` responden un archivo binario con `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document` y `Content-Disposition: attachment` con nombre ASCII seguro basado solo en tipo de reporte y rango normalizado: `reporte-{tipo}-{desde}-{hasta}.docx`; para adeudos actuales: `reporte-adeudos-{fecha-generacion}.docx`. No incluir nombres, IDs de clientes, correo ni valores de filtros que puedan contener datos personales. Añadir `Cache-Control: no-store` y `X-Content-Type-Options: nosniff`. La misma consulta normalizada alimenta pantalla y exportación. Los documentos de pagos indican importes separados por estado sin total combinado; los operativos usan los mismos rangos inclusivos y campos temporales; el de adeudos contiene solo saldos actuales detallados por membresía, sin suma global ni periodo histórico.

Se mantienen `docx` 9.5.1 y 9.15.2 como candidatas técnicas; ninguna está aprobada ni instalada. El runtime objetivo del backend es Node.js 24.x (`engines.node: ">=24 <25"`; `.nvmrc`: `24.20.0`). La metadata revisada de `nanoid` 6.0.1 (`^22 || ^24 || >=26`), dependencia de `docx` 9.15.2, incluye Node.js 24, por lo que esa versión no se descarta por incompatibilidad con el runtime del proyecto. `docx` 9.5.1 permanece como candidata para evaluación, pero su compatibilidad efectiva con el árbol resuelto, la API y la generación/apertura del archivo aún deben validarse. No se ha generado ni validado ningún DOCX; H-21 sigue pendiente. El diseño propone topes iniciales de 5.000 filas y 10 MiB de Buffer por archivo; son límites provisionales no medidos ni autorizados, y no serán efectivos hasta aprobación. Si se autorizan y se supera cualquiera, rechazar antes de enviar el documento con HTTP `413`, sin truncar silenciosamente. Generar el Buffer antes de enviar encabezados permite devolver error JSON genérico ante fallo de consulta/generación; registrar el detalle solo en logs del servidor. No exponer SQL ni stack trace. Los límites deben validarse con volumen, memoria y latencia reales antes de aprobarlos.

## Errores esperados

- `400`: filtro inválido o rango de fechas invertido.
- `401`: sesión ausente/inválida.
- `403`: rol sin permiso para el tipo de notificación o reporte.
- `404`: notificación no existente.
- `409`: transición no válida o notificación no pendiente.
- `413`: exportación supera un límite de filas o bytes, solo si dichos límites fueron autorizados y configurados.
- `500`: error controlado al consultar/exportar o fallo transaccional de auditoría; mensaje público no expone detalle interno.

## No contrato / fuera de alcance

- No se define endpoint de dashboard S4: no se identificó uno existente y no se duplican tarjetas de `Inicio.jsx`.
- No hay correo, SMS, eliminación de notificaciones, edición libre de notificación, reporte de adeudos históricos ni endpoint de ejecución manual del scheduler.
- Los paths propuestos se revisarán antes de generar tareas; su inclusión aquí no declara implementación.
