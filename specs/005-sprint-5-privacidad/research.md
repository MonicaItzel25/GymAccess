# Investigación: Sprint 5 — Privacidad

> **Elaborado el 30 de noviembre de 2026, después de implementar el sprint**, siguiendo las instrucciones de `.opencode/commands/`. Describe lo construido; no es un diseño previo.

| # | Decisión | Motivo | Alternativas descartadas |
|---|---|---|---|
| R-01 | El aviso se versiona como archivos de texto (`v1.md`, `v2.md`…) | El historial queda en Git y no requiere pantalla de edición (D-04) | Guardarlo en la base de datos |
| R-02 | Una tabla `consentimientos` para clientes y personal | Un solo historial y una regla de vigencia | Columnas en `clientes` y `usuarios` |
| R-03 | La revocación se anota en la fila; no se borra | Conserva la evidencia de la autorización anterior | Borrar el consentimiento |
| R-04 | Columna generada `clave_vigente` con índice único | La base impide dos aceptaciones vigentes iguales, incluso con solicitudes simultáneas | Comprobar solo en el servicio |
| R-05 | El descriptor facial se elimina al revocar | Es dato sensible y deja de tener finalidad | Marcarlo como inactivo |
| R-06 | El acceso solo compara rostros con consentimiento vigente | Un rostro anterior sin autorización no se usa (D-02) | Borrar los rostros anteriores |
| R-07 | Consentimiento, rostro y auditoría en una transacción con bloqueo | Una revocación simultánea no puede dejar un rostro guardado | Comprobar antes de escribir, sin bloqueo (versión anterior, con fallo) |
| R-08 | Middleware para exigir la aceptación del personal | Cubre todas las rutas sin repetir la regla | Validar en cada controlador |

## Pendientes que requieren al responsable

- Domicilio y medio de contacto del responsable.
- Plazo de conservación de los datos personales.
- Plazo y procedimiento para responder solicitudes de acceso, rectificación, cancelación u oposición.
- Tratamiento de datos de personas menores de edad.
- Revisión legal del aviso.
