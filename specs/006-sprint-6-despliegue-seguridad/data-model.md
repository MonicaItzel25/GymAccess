# Modelo de datos: Sprint 6

No se crean ni modifican tablas.

## Archivo de respaldo (fuera de la base)

| Campo | Contenido |
|---|---|
| `fecha` | Momento de creación |
| `base` | Nombre de la base |
| `tablas.<nombre>.estructura` | Sentencia de creación |
| `tablas.<nombre>.filas` | Registros |

Nombre: `gymaccess-produccion-AAAAMMDD-HHMMSS.json`. Contiene datos personales, contraseñas protegidas y datos biométricos: **no se sube ni se comparte**. Se conservan 30 días.

## Usuario de base de datos de la aplicación

Permisos: `SELECT`, `INSERT`, `UPDATE`, `DELETE` sobre la base de producción. Sin crear, alterar ni borrar estructuras.
