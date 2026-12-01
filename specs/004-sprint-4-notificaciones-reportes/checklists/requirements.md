# Lista de calidad de requisitos — Sprint 4

> **Estado al 30 de noviembre de 2026**: implementado y publicado. Donde este documento hable de propuestas o pendientes anteriores, prevalece [revision-cierre.md](../revision-cierre.md).

**Especificación**: `specs/004-sprint-4-notificaciones-reportes/spec.md`
**Etapa**: `/speckit.checklist`
**Resultado de reevaluación documental integral (2026-11-04)**: 20 de 20 criterios del checklist cumplen al contrastarlos nuevamente con `spec.md` después de D-10, D-11, D-12 y las aclaraciones de esta sesión. La reevaluación fue manual; no se invocó el comando `/speckit.checklist`. Este resultado no equivale a aprobación formal de G-02 ni acredita implementación, pruebas o comparación ejecutada con el dashboard.

**Cambios revisados**: D-10 precisa pagos por periodo seleccionado y adeudos como fotografía actual; D-11 define la reconciliación al inicio y en ciclos diarios, con su tratamiento tardío precisado en esta sesión; D-12 resuelve filtros inclusivos y agregaciones permitidas. También se revisaron los criterios de aceptación de concurrencia/auditoría y la métrica de permisos. Se revisaron integralmente C01–C20 contra el estado actual del spec.

La revisión es documental. Las casillas marcadas reflejan consistencia visible en el spec; no acreditan implementación, revisión de código, pruebas ni funcionamiento en una base de datos.

**Límite de aprobación**: el insumo `docs/sprint-4.md` figura como borrador y no acredita aprobación formal. La consistencia de C01–C20 no sustituye la confirmación de la fuente oficial requerida por G-01 ni la aprobación formal de G-02.

## Alcance y claridad

- [x] C01. El spec contiene las siete historias US-S4-01 a US-S4-07 documentadas como alcance propuesto; la aprobación formal del insumo permanece pendiente en G-01.
- [x] C02. Cada historia identifica el rol, la necesidad y el beneficio esperado.
- [x] C03. Las historias contienen escenarios de aceptación en formato Dado / Cuando / Entonces.
- [x] C04. Se conservan las decisiones de notificaciones internas, vencimiento a tres días naturales, exportación `.docx` y permisos financieros aprobados; no se inventan fechas ni evidencias.
- [x] C05. D-01 fija la zona IANA local mediante configuración explícita y D-02 determina revisión diaria a hora configurable.
- [x] C06. Los asuntos técnicos pendientes están separados de las decisiones funcionales resueltas y no amplían el alcance.

## Trazabilidad y consistencia de las aclaraciones

- [x] C07. D-03 se verifica en US-S4-01, escenario 3: las notificaciones pendientes del periodo sustituido pasan a «No aplicable», permanecen en historial y las atendidas conservan estado.
- [x] C08. D-04 se verifica en US-S4-01, escenario 6: una notificación atendida no se recrea para la misma clave tipo + membresía + vencimiento.
- [x] C09. D-05 se verifica en US-S4-03, escenario 5: procesar otra vez un acceso rechazado ya atendido no crea otra alerta.
- [x] C10. D-06, FR-014, RN-007 y US-S4-04 conservan el historial y no establecen purga automática de notificaciones atendidas.
- [x] C11. D-07 es coherente con los escenarios, FR-024/FR-025, RN-011 y la matriz: la recepcionista no consulta ni atiende alertas de acceso rechazado.
- [x] C12. D-08 es coherente con US-S4-06, FR-024/FR-025, RN-011 y la matriz: los reportes operativos globales quedan reservados al administrador.
- [x] C13. D-09, FR-017/FR-019, RN-014 y US-S4-06, escenario 7, exigen reportes detallados, filtrables y exportables que complementen los agregados sin duplicarlos, y requieren comparar el dashboard existente antes de implementar.
- [x] C14. D-10/D-12 y FR-015/FR-016 separan pagos por periodo (`fecha_pago`) de adeudos actuales detallados por membresía; reutilizan la regla vigente, no reconstruyen deuda histórica ni agregan una suma global de adeudos.

## Testabilidad, seguridad y límites

- [x] C15. Los reportes financieros requieren concordancia con registros; separan importes por cada estado de pago existente sin total combinado y prohíben presentar pagos como utilidad neta sin datos de gastos/costos.
- [x] C16. Se especifican rangos inclusivos, tratamiento de `DATE` y día completo de `DATETIME` según zona IANA configurada, filtro de membresías por cohorte `fecha_inicio`, filtro de clientes por `fecha_registro`, rechazo de rangos invertidos, exportación y ausencia de resultados; los adeudos no aceptan periodo histórico.
- [x] C17. Los requisitos funcionales se identifican con FR y se relacionan con las historias correspondientes.
- [x] C18. Las aclaraciones D-01 a D-12 se relacionan con requisitos funcionales y reglas de negocio identificables; D-10 y D-12 registran las precisiones aprobadas durante la revisión G-05.
- [x] C19. La matriz de permisos, las restricciones de información y la autorización en backend están expresadas en requisitos y reglas.
- [x] C20. El spec delimita la reutilización de fuentes existentes y señala verificaciones técnicas que no se afirman como realizadas.

## Verificaciones posteriores

- Comparar los indicadores agregados del dashboard existente con los reportes operativos detallados definidos aquí y documentar el resultado antes de implementar. Este punto sigue abierto como dependencia de revisión técnica; no invalida que el criterio de calidad documental C13 ya esté especificado.
- Verificar la cobertura de estos criterios mediante pruebas en etapas posteriores; el checklist no constituye evidencia de ejecución de pruebas.

## Observaciones de la reevaluación

- **D-11 / recuperación tardía**: aclarado en la sesión 2026-11-04 de `spec.md`: generar tardíamente el aviso omitido si la membresía aún no venció; si ya venció y no fue sustituida, generar solo la notificación de membresía vencida. La verificación de esta política en implementación sigue pendiente.
- **H-22 / atención y auditoría**: US-S4-04 ahora expresa los resultados observables de concurrencia, conflicto, rollback ante fallo de auditoría y confirmación de éxito después de completar la operación. Los mecanismos transaccionales detallados permanecen en el contrato y modelo. H-22 continúa abierto hasta implementación y verificación; esta precisión documental no acredita la garantía efectiva.
- **Criterios de éxito y permisos**: los escenarios US-S4-04, US-S4-06 y US-S4-07 expresan las denegaciones aprobadas. SC-005 mide los intentos de la recepcionista de consultar reportes financieros, consultar/atender alertas de acceso rechazado y consultar/exportar reportes operativos globales; SC-006 conserva la denegación para entrenadores y clientes.
- La fuente oficial/aprobada del sprint sigue pendiente de confirmación en G-01; `docs/aseguramiento-calidad-sprint-4.md` registra la evidencia y la decisión pendiente.
