# Modelo de datos propuesto: Sprint 4 — Notificaciones y reportes

**Plan**: [plan.md](./plan.md) | **Investigación**: [research.md](./research.md) | **Especificación**: [spec.md](./spec.md)

Este modelo es diseño para revisión, no una definición aplicada. La base de datos no se consultó y ninguna migración se creó o ejecutó. La inspección estática tampoco encontró modelo/repositorio S4 de notificaciones ni una migración que cree `notificaciones`.

## 1. Fuentes existentes reutilizadas

| Entidad física | Datos aprovechados | Uso S4 |
|---|---|---|
| `clientes` | identificador, nombre, apellido, `fecha_registro` (`DATETIME`), estado (`activo`, `inactivo`) y campos disponibles | búsqueda y reporte por cohorte de registro; estado actual, no histórico. |
| `membresias` | cliente, tipo, `fecha_inicio`/`fecha_fin` (`DATE`), estado (`activa`, `vencida`, `suspendida`, `cancelada`) y `precio_acordado` | reporte por cohorte de inicio y fotografía de adeudo vigente. |
| `pagos` | cliente, membresía, monto, `fecha_pago` (`DATETIME`), método y estado (`pagado`, `pendiente`, `cancelado`) | reporte de pagos por fecha/estado y cálculo existente de adeudo. |
| `accesos` | identificador, cliente nullable, fecha, hora, resultado, motivo | alerta referencial y reporte operativo por periodo/resultado. |
| `usuarios` | identificador del actor y rol autenticado | responsable de atención; no copiar credenciales. |
| `auditoria` | actor, acción, módulo, fecha, resultado y descripción | rastro de la atención administrativa. |

## 2. Entidad nueva propuesta: `notificaciones`

| Campo | Tipo conceptual | Restricciones y propósito |
|---|---|---|
| `id_notificacion` | entero | Clave primaria autoincremental. |
| `tipo` | cadena cerrada en servicio | Códigos: `membresia_por_vencer`, `membresia_vencida`, `acceso_rechazado` (etiquetas funcionales del spec). No aceptar tipo arbitrario enviado por cliente. |
| `descripcion` | texto corto | Texto generado desde datos de origen disponibles; no incluir secretos ni biometría. |
| `fecha_generacion` | fecha/hora | Requerida; momento de creación. |
| `estado` | `ENUM` | Valores establecidos por spec: `pendiente`, `atendida`, `no_aplicable`; por defecto pendiente. |
| `id_membresia` | entero nullable | FK a `membresias`; usado para avisos de membresía. |
| `fecha_vencimiento` | fecha nullable | Fecha que forma parte de la clave idempotente de aviso de membresía. |
| `id_acceso` | entero nullable | FK a `accesos`; para alerta de rechazo. UNIQUE para máximo una alerta por registro. |
| `id_usuario_atencion` | entero nullable | FK a `usuarios`; actor solo cuando se atiende. |
| `fecha_atencion` | fecha/hora nullable | Momento de atención; no aplica a pendientes/no aplicables. |

### Unicidad e integridad propuestas

- UNIQUE (`tipo`, `id_membresia`, `fecha_vencimiento`) respalda deduplicación de notificaciones de membresía aunque se atiendan. Para esos tipos, membresía y vencimiento son obligatorios.
- UNIQUE (`id_acceso`) respalda como máximo una alerta por intento rechazado; será NULL para notificaciones de membresía. Para el tipo de acceso rechazado, `id_acceso` es obligatorio y las referencias de membresía/vencimiento son NULL.
- La categoría y referencias deben cumplir una correspondencia exclusiva: avisos de membresía → `id_membresia` + `fecha_vencimiento`; alerta de acceso → `id_acceso`. Validar en servicio y, si la versión de MySQL confirmada lo permite, reforzar con restricciones declarativas compatibles. No depender de claves únicas con referencias NULL para evitar duplicados de la misma categoría.
- La inserción concurrente se resuelve intentando crear bajo las claves únicas; conflicto de clave duplicada significa que otro proceso ya satisfizo esa notificación y se trata como resultado idempotente. Otros errores sí se propagan. No usar «consultar y después insertar» como única protección.
- La revisión de una membresía y su renovación bloquean la misma fila de `membresias` con `FOR UPDATE`, releyendo el periodo dentro de la transacción. Orden común de bloqueo: membresía y luego notificaciones relacionadas. Restricciones únicas siguen siendo la última barrera entre procesos.
- La reconciliación de membresías al inicio del servicio y en cada ciclo diario enumera los periodos elegibles en la fuente, busca/genera las notificaciones que se omitieron y puede asignarles una `fecha_generacion` tardía (momento efectivo de inserción). Si la membresía aún no venció, puede generar el aviso próximo omitido aunque haya pasado su fecha exacta; si ya venció y no fue sustituida, genera solo la notificación de membresía vencida. Debe revalidar bajo el bloqueo común que el periodo siga vigente/no sustituido antes de insertar; si una renovación ganó la carrera, no se crea la notificación antigua. Si ya existe la clave única, no se inserta ni se cambia su estado, actor, fecha de atención o historial.
- El barrido no necesita una fila por cada día de caída: deriva las claves de notificación pendientes de generación a partir de los periodos elegibles y fechas de vencimiento conservadas en la fuente, y contrasta cada clave con el historial persistido. La unicidad persistente protege reintentos y ejecuciones concurrentes.
- FKs con política de borrado restrictiva coherente con el historial existente; no se elimina físicamente notificación, membresía, acceso ni auditoría mediante funciones S4.
- Las notificaciones referencian fuentes; no replican nombre/importe/resultado cuando se puede consultar mediante joins. La relación con el cliente se obtiene del origen si está disponible.
- Restricciones entre columnas/categorías y transiciones se validan en servicio. No se propone un estado de pago nuevo ni una fórmula alternativa de adeudo.

### Proyección de notificación para el contrato API

La lista de notificaciones expone `id_notificacion`, `tipo`, `descripcion`, `fecha_generacion`, `estado` y solo la referencia de origen que corresponda. Las notificaciones de membresía relacionan membresía, fecha de vencimiento y cliente disponible; las de acceso relacionan el acceso y sus datos existentes. `id_usuario_atencion` y `fecha_atencion` se exponen solo cuando existen. La proyección no copia datos de origen innecesarios ni credenciales; coincide con `contracts/api.md`.

## 3. Transiciones

| Estado previo | Acción | Estado siguiente | Actor/fecha |
|---|---|---|---|
| — | generación automática | `pendiente` | sistema; fecha de generación. |
| `pendiente` | atención autorizada | `atendida` | usuario autenticado y fecha/hora obligatorios; escritura auditada. |
| `pendiente` | renovación sustituye periodo | `no_aplicable` | sin actor de atención; dentro de transacción de renovación. |
| `atendida` | revisión repetida o renovación | `atendida` | conservar actor y fecha originales; no recrear. |
| `no_aplicable` | revisión repetida | `no_aplicable` | no recrear ni cambiar historial. |

La atención se modela como una transición condicional `pendiente`→`atendida`; una segunda solicitud que encuentra otro estado no vuelve a escribir una auditoría de éxito y recibe conflicto 409. El servicio obtiene una conexión, inicia transacción, bloquea la notificación con `SELECT ... FOR UPDATE`, verifica estado pendiente, actualiza con condición `estado = 'pendiente'` y exige una fila afectada. En la misma conexión inserta la auditoría estricta; el `COMMIT` ocurre solo después de ambas escrituras. El éxito HTTP se responde únicamente después de que el commit confirma. Notificación inexistente: 404; estado ya cambiado/condición concurrente fallida: rollback y 409.

El registro de auditoría de éxito usa la tabla existente `auditoria` (`id_usuario`, `accion`, `modulo`, `resultado`, `descripcion`), con actor autenticado, acción `atender_notificacion`, módulo de notificaciones, resultado `exitoso` e identificador de notificación en una descripción acotada sin datos personales innecesarios. El modelo futuro debe aceptar la conexión transaccional y usar `conexion.execute`; no se usa `auditoria.service.js`, que actualmente absorbe errores, ni el modelo actual, que ejecuta por el pool global. Si falla la actualización, inserción de auditoría o confirmación, no se responde éxito; se revierte la transacción cuando la conexión lo permite y se devuelve un error genérico 500. La auditoría se garantiza junto al cambio solo con ambas tablas en un motor transaccional como InnoDB y commit confirmado. La migración existente de `auditoria` especifica InnoDB, pero no existe migración S4 de `notificaciones`; la futura migración debe declarar explícitamente `ENGINE=InnoDB`. Esto no acredita el motor real de ningún entorno, que no se consultó. Un log técnico sanitizado puede registrar el fallo, pero no es durable ante una caída total de la base de datos. H-22 permanece pendiente de implementación y verificación.

## 4. Reportes (sin tablas derivadas)

Los reportes se calculan de las entidades de origen. No se persisten totales derivados ni se modifica el origen.

- **Límites de fecha**: todos los rangos de reporte son inclusivos. En columnas `DATE` se compara `desde <= fecha <= hasta`. En `DATETIME`, incluir el día calendario completo desde `desde` hasta `hasta`, interpretado en la zona IANA configurada para el sistema; implementación debe traducir el rango a límites consistentes sin perder registros del último día.
- **Pagos por periodo**: filtrar mediante `fecha_pago` dentro del rango inclusivo. Presentar separadamente la suma de `monto` de los registros `pagado`, `pendiente` y `cancelado`; no presentar una suma agregada entre estados. La suma `pagado` es el único importe presentado como pagado. Los estados proceden del esquema existente; no crear estados.
- **Adeudos actuales**: fotografía actual por membresía calculada exclusivamente con la regla existente `max(0, precio_acordado - suma(pagos pagado))`. Presentar detalle por membresía, sin filtro temporal, saldo histórico ni suma global del reporte.
- **Clientes**: filtrar el periodo mediante `fecha_registro` (`DATETIME`), con búsqueda existente por nombre/apellido y estado opcional (`activo`, `inactivo`). Conteos/desgloses se refieren al estado actual al consultar, no a un estado histórico.
- **Membresías**: filtrar el periodo por `fecha_inicio` (`DATE`), como cohorte de inicios, no por solapamiento con el periodo. Se admiten filtros disponibles de tipo y estado (`activa`, `vencida`, `suspendida`, `cancelada`). Conteos/desgloses reflejan el estado actual de las filas seleccionadas; no reconstruyen estados históricos ni interpretan `precio_acordado` como ingreso.
- **Accesos**: filtrar por `fecha` y opcionalmente cliente/resultado existente (`autorizado`, `rechazado`); conservar cliente nulo y motivo original sin inventar identidad.

## 5. Migración

El diseño se implementó el 30 de noviembre de 2026 en `database/migrations/010_crear_notificaciones.sql` (la numeración `008` propuesta ya estaba ocupada). Se aplicó en `gym_db_pruebas`; la base en la nube queda pendiente.
