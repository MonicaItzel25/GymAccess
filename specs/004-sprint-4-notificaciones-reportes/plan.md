# Plan de implementación: Notificaciones, reportes y seguimiento administrativo (Sprint 4)

> **Estado al 30 de noviembre de 2026**: implementado y publicado. Donde este documento hable de propuestas o pendientes anteriores, prevalece [revision-cierre.md](./revision-cierre.md).

**Rama prevista**: `004-sprint-4-notificaciones-reportes` (la rama Git actual sigue siendo `main`)
**Fecha**: 2026-11-04
**Especificación**: [spec.md](./spec.md)

**Entrada**: `specs/004-sprint-4-notificaciones-reportes/spec.md`, decisiones D-01–D-12 confirmadas según su evidencia y directrices técnicas revisadas documentalmente para G-05. La aprobación formal del insumo de S4 (G-01) y del plan (G-05) no consta.

## Resumen

Planificar el módulo administrativo del Sprint 4 usando la arquitectura existente de GymAccess: notificaciones persistentes para vencimientos de membresía, alertas vinculadas a accesos rechazados, atención auditable, reportes derivados de los registros existentes y exportación `.docx`. La zona horaria IANA y la hora de ejecución diaria quedan pendientes de confirmación y configuración; este plan no selecciona valores. La deduplicación se respaldará en persistencia, las renovaciones actualizarán los avisos pendientes dentro de su transacción y los permisos se validarán en el backend. La comparación del dashboard y las decisiones sobre filtros y saldos se documentan en [research.md](./research.md).

Este documento y sus artefactos son diseño, no implementación. No se crearon código ni migraciones, no se instalaron dependencias y no se consultaron bases de datos.

## Contexto técnico

- **Lenguaje y plataforma**: JavaScript ES Modules; backend Node.js + Express, frontend React 18; MySQL mediante `mysql2`. Node.js 24.x queda establecido como runtime objetivo del proyecto mediante `backend/package.json` (`engines.node: ">=24 <25"`) y `.nvmrc` (`24.20.0`). El entorno de desarrollo reportó Node.js v24.20.0, npm 11.19.0 y `C:\Program Files\nodejs\node.exe`.
- **Dependencias existentes**: el manifest declara Express `^4.21.2` y `mysql2` `^3.11.5`; el lockfile y los package manifests instalados revisados resuelven Express 4.22.3 y mysql2 3.24.5. No hay modelo/ruta de notificaciones S4 ni dependencia `.docx` instalada; el manifest y lockfile no contienen `docx`. El lockfile contiene `nanoid` 3.3.20 para otra dependencia; esto no acredita la resolución del árbol que tendría `docx`.
- **Candidatas evaluadas, no instaladas**: `node-cron` 4.6.0 para tarea diaria con zona IANA y prevención de solapamiento. Para exportación se mantiene `docx` 9.5.1 como candidata fijada para validación. Su metadata declara Node >=10, MIT y dependencia `nanoid ^5.1.3`; la metadata consultada para `nanoid` 5.1.6 declara Node `^18 || >=20`, rango que incluye Node 24.20.0. La metadata de `docx` 9.15.2 y `nanoid` 6.0.1 también incluye Node 24 (`^22 || ^24 || >=26`), por lo que ya no se descarta por incompatibilidad con el runtime oficial. La selección de 9.5.1 conserva la evaluación previa, no constituye prueba comparativa ni validación efectiva: no está instalada ni aparece en el lockfile y no se ha generado un archivo DOCX.
- **Persistencia**: MySQL y migraciones versionadas. No se encontró modelo ni tabla de notificaciones S4 en código o migraciones inspeccionadas; no se comprobó el estado de ningún entorno de base de datos. Se diseña una tabla nueva `notificaciones`, cuya migración futura sería la siguiente numerada (`008`) y deberá declarar explícitamente `ENGINE=InnoDB`; no se creó ni aplicó. La migración existente de `auditoria` declara InnoDB.
- **Pruebas**: Vitest y Supertest en backend; Vitest, Testing Library y jsdom en frontend. No se ejecutaron pruebas. Quickstart y tareas posteriores deberán restringir cualquier uso de datos a `gym_db_pruebas`.
- **Objetivo temporal**: la zona IANA local y la hora diaria deben ser explícitas y configurables, pero sus valores siguen pendientes de autorización. No fijar expresión cron ni valor predeterminado hasta recibir esa decisión. La misma zona acordada debe regir el cálculo de días naturales y los rangos `DATETIME` de reportes.
- **Alcance**: US-S4-01 a US-S4-07, FR-001–FR-030. Sin correo/SMS, contabilidad completa ni duplicación de indicadores agregados.
- **Límites**: no cambiar los módulos fuente más allá de los puntos de integración descritos; conservar datos originales; respetar permisos de D-07/D-08; no afirmar verificación de base de datos, pruebas o documentos exportados hasta contar con evidencia.

## Comprobación de la constitución

| Principio | Aplicación al diseño | Estado de planificación |
|---|---|---|
| I. Arquitectura por capas con API REST | UI consume API; servicios aplican reglas; modelos consultan MySQL. La exportación se genera en backend. | Conforme en el diseño; pendiente de revisión formal del plan. |
| II. Backend como única autoridad | `autenticar` y `autorizar(...)` en endpoints; validación en backend, no solo ocultamiento de UI. | Conforme en el diseño; cobertura por probar posteriormente. |
| III. Persistencia migrable y auditable | Tabla/migración nueva; claves foráneas y restricciones únicas; transacciones para renovación/atención auditada. | Diseño propuesto; migración no creada ni aplicada. |
| IV. Seguridad y privacidad | Respuestas de notificación/reportes solo con campos necesarios; no exponer contraseñas, tokens ni biometría. | Conforme en el diseño; pendiente de revisión de contratos y pruebas. |
| V. Alcance estricto y pruebas | Solo S4; no editar migraciones existentes; pruebas en etapa posterior y solo en entorno autorizado. | Conforme con restricciones; pruebas pendientes. |

**Resultado de la comprobación inicial**: no se identifica una violación de constitución en la propuesta. Esto no es aprobación de G-05 ni evidencia de implementación. La comprobación posterior al diseño permanece pendiente de revisión humana.

## Decisiones de diseño

1. **Ciclo de revisión y recuperación**: `node-cron` 4.6.0 es una candidata, no una dependencia aprobada; si se autoriza, iniciarla desde `backend/src/server.js`, no al construir `crearApp()`. La expresión diaria, zona IANA y hora se definirán tras autorización; configurar `noOverlap` si la implementación de la dependencia lo admite, teniendo presente que solo evita solapamiento dentro de un proceso. Al iniciar el servicio, ejecutar una reconciliación de notificaciones de membresía y accesos rechazados, además de cada ciclo diario. Para membresías, aplicar D-11 opción B: si aún no venció, generar tardíamente el aviso próximo omitido; si ya venció y no fue sustituida por una renovación vigente, generar solo el aviso de membresía vencida. Revalidar el periodo bajo el bloqueo transaccional compartido con renovación; no crear avisos del periodo sustituido. Las claves únicas evitan duplicados y una fila existente (incluida una atendida) no se recrea. Si falla la reconciliación, registrar el error técnico y reintentar en el siguiente ciclo/arranque; no prometer ejecución ni durabilidad mientras el proceso esté detenido.
2. **Notificaciones**: agregar una fila por tipo de notificación de membresía, membresía y fecha de vencimiento; respaldar unicidad en MySQL. La alerta de acceso tendrá `id_acceso` único. Los estados aprobados son pendiente, atendida y no aplicable.
3. **Renovación**: incluir la transición de notificaciones pendientes del periodo anterior a no aplicable en la misma transacción que cierra/crea el periodo de membresía; mantener estados atendidos y revertir todo si falla la transacción.
4. **Alertas de acceso**: crear la alerta a partir del identificador persistido de acceso rechazado; nunca alterar el registro de acceso ni convertir un fallo de alerta en cambio de decisión de acceso. Registrar el fallo técnicamente y hacer que el diseño contemple reconciliación idempotente.
5. **Reportes, filtros y totales**: aplicar rangos inclusivos; en `DATE` incluir ambos días y en `DATETIME` el día calendario completo de cada extremo usando la zona IANA configurada. Pagos filtran por `fecha_pago` y presentan importes por separado para `pagado`, `pendiente` y `cancelado`, sin total combinado. Adeudos presentan solo el detalle de saldos actuales por membresía con la regla existente (`max(0, precio_acordado - pagos pagados)`), sin periodo histórico ni suma global. Membresías filtran por `fecha_inicio` como cohorte de inicios (no solapamiento), con tipo y estado actual como filtros; clientes filtran por `fecha_registro`, búsqueda existente y estado actual. No atribuir a estados actuales significado histórico ni sumar `precio_acordado` como ingreso.
6. **Dashboard**: conservar `Inicio.jsx`; no sustituir sus tarjetas. El inventario y la correspondencia de indicadores con reportes detallados se describen en `research.md`.
7. **Word**: `docx` 9.5.1 es una candidata de evaluación, no una selección aprobada; la API propuesta es `Document`/`Paragraph`/`TextRun` y `await Packer.toBuffer(document)`, ejecutada en backend. La generación debe compartir la consulta normalizada de pantalla y construir el Buffer antes de enviar encabezados. Los límites de 5.000 filas y 10 MiB son umbrales provisionales sin medición; su aprobación requiere evidencia de memoria, latencia y tamaño. Si se autorizan como límites, excederlos responde 413 sin truncar ni enviar datos parciales. No instalar ni aprobar una versión hasta autorización e inspección del árbol resuelto, compatibilidad efectiva/API, seguridad y apertura del archivo. No se ha generado un DOCX; H-21 sigue abierto.
8. **Auditoría**: la inspección confirma que `auditoria.service.js` captura excepciones y no las relanza, mientras `auditoria.model.js` usa el pool global y no acepta una conexión. No se deben usar en la atención S4. La infraestructura actual demuestra que `mysql2` puede obtener una conexión (`getConnection`), iniciar transacción y ejecutar consultas por esa conexión (patrón existente en `membresia.model.js`), pero el flujo de notificaciones aún no existe. Propuesta estricta: en una conexión, bloquear la notificación, comprobar que sigue `pendiente`, actualizar estado/actor/hora e insertar la auditoría mediante método estricto en la misma conexión; confirmar solo después de ambas escrituras. La futura migración `008` debe declarar `notificaciones` con `ENGINE=InnoDB`; la migración versionada de `auditoria` ya especifica InnoDB. Si falla cualquiera, rollback y error genérico 500; segundo actor recibe 409; responder éxito únicamente tras commit. No se verificó motor de ningún entorno. El log técnico no es durable ante caída total de DB.
9. **Permisos**: administrador accede al alcance S4; recepcionista solo consulta/atiende avisos de membresía; reportes globales y alertas de acceso son solo para administrador; entrenador/cliente denegados.

## Estrategia de validación futura

Las pruebas quedan planeadas, no ejecutadas. Tras aprobar el plan y generar/revisar tareas en la etapa autorizada, cubrir al menos:

- **Persistencia y migración**: claves únicas, correspondencia tipo/referencias, claves foráneas y transiciones; revisar estáticamente que `notificaciones` y `auditoria` usen InnoDB. No inferir el esquema desplegado del archivo de migración.
- **Concurrencia y fallos**: inserciones idempotentes simultáneas; generación frente a renovación en ambos órdenes; dos atenciones simultáneas (una transición confirmada y un conflicto); fallo de auditoría, actualización o commit (rollback/no éxito); regresión de renovación y auditoría existentes. Ejecutar solo contra el entorno autorizado de pruebas tras verificar su configuración.
- **Recuperación**: aviso omitido con membresía aún vigente, membresía ya vencida, renovación que sustituye el periodo, fila existente/atendida, acceso rechazado sin alerta y reconciliación fallida/reintentada. Verificar que accesos autorizados no creen alertas.
- **Autorización y reportes**: pruebas positivas y negativas por rol tanto en rutas como en descarga directa; filtros y límites temporales, estados actuales, sumas separadas y coherencia entre pantalla y exportación; regresión de los módulos fuente y del dashboard existente.
- **DOCX**: solo tras autorizar la dependencia/versión y comprobar el árbol de Node.js 24.x; validar generación y apertura, contenido/filas frente a la consulta, MIME/headers/nombre sin PII, resultado vacío, errores antes y después de iniciar respuesta, límites finalmente aprobados y medición de memoria/latencia.

Los comandos y datos concretos de prueba corresponden a `/speckit.tasks` después de la aprobación del plan. No ejecutar pruebas, scripts, migraciones ni operaciones de base de datos durante esta revisión.

## Estructura propuesta

### Documentación de la función

```text
specs/004-sprint-4-notificaciones-reportes/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/api.md
├── spec.md
├── checklists/requirements.md
└── tasks.md                 # Borrador manual T001–T063; no equivale a ejecución de /speckit.tasks ni a aprobación de G-06
```

### Puntos de integración futuros (no editados en G-05)

```text
backend/src/
├── app.js                           # montar routers S4
├── server.js                        # iniciar trabajo diario en proceso servidor
├── controllers/                     # notificaciones y reportes
├── services/                        # generación, atención/auditoría y agregación
├── models/                          # persistencia y consultas parametrizadas
├── routes/                          # rutas S4 con autorizaciones específicas
└── validators/                      # filtros y entradas
backend/tests/                       # pruebas futuras, después de /speckit.tasks
frontend/src/
├── App.jsx                          # rutas UI
├── components/Layout.jsx            # menú por rol
├── services/api.js                  # clientes de API
└── pages/                           # pantallas de notificaciones/reportes
database/migrations/
└── 008_crear_notificaciones_sprint4.sql  # propuesta futura; no creada
```

**Estructura seleccionada**: monorepo actual de tres partes (`backend/`, `frontend/`, `database/`) y documentación bajo la carpeta de la feature. Los archivos marcados son puntos candidatos sujetos a tareas; no son cambios efectuados.

## Dependencias, riesgos y condiciones pendientes

- La tarea programada vive en memoria del proceso y no corre durante una caída. La política funcional de catch-up está resuelta: reconciliar al iniciar y en cada ciclo las notificaciones omitidas para periodos aún elegibles, con revalidación de renovación y unicidad persistente. La operación durante la caída no es durable; una reconciliación fallida vuelve a intentarse en el siguiente ciclo/arranque.
- Ejecutar también la reconciliación de accesos rechazados pendientes al iniciar el servidor y junto con cada ciclo diario; consultar registros fuente sin alerta y crear por `id_acceso` de manera idempotente. La reconciliación de membresías sigue D-11/RN-016: generar tardíamente avisos omitidos solo para periodos que continúan elegibles, sin avisos del periodo sustituido y sin recrear ninguna notificación existente.
- El job diario está diseñado para poder ejecutarse en más de una instancia: las escrituras deben ser idempotentes y la base de datos es la autoridad de unicidad. `noOverlap` evita solapamiento solo dentro de una instancia; controlar el costo de reconciliaciones simultáneas y verificar los conflictos de inserción en la etapa de implementación.
- El backend declara Node `>=24 <25`, compatible según metadata con el requisito publicado `>=20` del candidato `node-cron`; `.nvmrc` fija `24.20.0`. Esto no acredita comportamiento en ejecución. No instalar la dependencia sin la autorización correspondiente.
- La decisión funcional aprobada separa pagos por periodo (`fecha_pago`) de adeudos como fotografía actual. El origen no respalda saldos históricos; no presentarlos como saldos de un periodo. Los adeudos se detallan por membresía, sin suma global.
- Los reportes nuevos requieren consultas con filtros permitidos por campo; los listados actuales de pagos, clientes y membresías no filtran por las fechas aquí definidas, por lo que se requiere consulta/ampliación futura. Membresías se filtran por cohorte de `fecha_inicio`; clientes por `fecha_registro`. Límites inclusivos y días completos DATETIME en zona IANA configurada; estados de pago se agregan separadamente, estados de membresía/cliente son actuales.
- La atención debe usar un escritor estricto de auditoría con conexión inyectada, distinto de `auditoria.service.js`, y una transacción compartida. El servicio existente absorbe fallos y el modelo usa el pool global. No puede afirmarse que la atención quede implementada ni que el entorno desplegado use InnoDB sin verificación posterior.
- La exportación DOCX debe limitar consulta/renderizado y respuesta; valores iniciales propuestos: máximo 5.000 filas por documento y 10 MiB de Buffer. Son umbrales preliminares no medidos ni autorizados, y no se aplican hasta aprobarlos. Si se autorizan, validar consumo de memoria, latencia y volumen; rechazar excedentes con HTTP 413 y pedir filtros más acotados, sin truncamiento silencioso.
- La zona IANA y la hora diaria siguen sin decisión. Bloquean fijar configuración operativa y validar límites temporales; no bloquean esta revisión documental del plan.
- El inventario del dashboard está documentado, pero la revisión de solapamiento se considera completada solo para la pantalla de inicio encontrada; no se halló endpoint específico de dashboard ni módulo de reportes detallados.
- Hay numerosos cambios locales ajenos en archivos compartidos. Toda implementación futura deberá inspeccionar diffs antes de editar y aislar commits por alcance.

**Artefactos de G-05**: `research.md`, `data-model.md`, `contracts/api.md` y `quickstart.md` acompañan este plan; `tasks.md` se mantiene como borrador manual de 63 tareas consecutivas y ninguna está marcada como completada. La actualización documental no aprueba G-05 ni G-06: H-21 y H-22 permanecen abiertos hasta contar con evidencia técnica; tampoco resuelve la autorización de zona/hora ni de dependencias y umbrales provisionales. `/speckit.plan` y `/speckit.tasks` no se ejecutaron.
