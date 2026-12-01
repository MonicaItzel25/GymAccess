# Modelo de datos: Sprint 5 — Privacidad

> **Elaborado el 30 de noviembre de 2026, después de implementar el sprint**, siguiendo las instrucciones de `.opencode/commands/`. Describe lo construido; no es un diseño previo.

Fuente: `database/migrations/009_crear_consentimientos.sql`.

## Entidad `consentimientos`

| Campo | Tipo | Regla |
|---|---|---|
| `id_consentimiento` | INT AUTO_INCREMENT | Clave primaria |
| `tipo` | ENUM `datos_cliente`, `biometrico`, `personal` | Obligatorio |
| `id_cliente` | INT, opcional | Titular cliente; FK `clientes` |
| `id_usuario_titular` | INT, opcional | Titular del personal; FK `usuarios` |
| `version_aviso` | VARCHAR(20) | Versión aceptada |
| `fecha_aceptacion` | DATETIME | Automática |
| `id_usuario_registro` | INT, opcional en la base | La aplicación siempre guarda quién lo registró |
| `fecha_revocacion` | DATETIME, opcional | Nulo mientras está vigente |
| `id_usuario_revocacion` | INT, opcional | Quién revocó |
| `clave_vigente` | Columna generada | Única entre las filas vigentes |

Las claves foráneas usan `ON DELETE RESTRICT ON UPDATE RESTRICT`.

## Reglas

- La aplicación guarda exactamente un titular por fila: `id_cliente` o `id_usuario_titular`.
- Vigente: `fecha_revocacion` nula. Un cliente con consentimiento biométrico vigente puede registrar y usar su rostro.
- La aceptación del personal vale solo para la versión vigente del aviso.

## Estados

| Desde | Acción | Hacia | Efecto |
|---|---|---|---|
| — | Aceptar | Vigente | Fila nueva y auditoría |
| Vigente | Revocar (solo biométrico, administrador) | Revocado | Se anota fecha y responsable, se borra la fila de `rostros` y se audita |
| Revocado | Aceptar de nuevo | Vigente | Fila nueva; la anterior se conserva |

## Entidad relacionada `rostros`

Una fila por cliente. Se escribe solo con consentimiento biométrico vigente, en la misma transacción que su auditoría, y se elimina al revocar. El descriptor nunca se devuelve por la API.
