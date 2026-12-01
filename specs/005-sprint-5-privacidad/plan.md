# Plan de implementación: Sprint 5 — Privacidad

**Especificación**: [spec.md](./spec.md) | **Fecha**: 2026-11-30 | **Estado**: aprobado el 2026-11-30

## Contexto técnico

Se mantiene React + Vite, Node.js + Express (ES Modules) y MySQL/TiDB. Sin dependencias nuevas.

## Cumplimiento de la constitución

| Principio | Cómo se cumple |
|---|---|
| II. Backend como autoridad | Los consentimientos se exigen en el servicio, no solo en la interfaz |
| III. Persistencia | Migración nueva `009`; no se edita ninguna anterior; transacciones en alta y revocación |
| IV. Datos sensibles | Autorización documentada antes del rostro; descriptores fuera de respuestas y auditoría |
| V. Pruebas | Pruebas antes del código y regresión completa |

## Modelo de datos (migración `009_crear_consentimientos.sql`)

Tabla `consentimientos`:

| Campo | Tipo | Nota |
|---|---|---|
| `id_consentimiento` | INT AUTO_INCREMENT, PK | |
| `tipo` | ENUM(`datos_cliente`,`biometrico`,`personal`) | |
| `id_cliente` | INT NULL, FK `clientes` | Titular cliente |
| `id_usuario_titular` | INT NULL, FK `usuarios` | Titular del personal |
| `version_aviso` | VARCHAR(20) | |
| `fecha_aceptacion` | DATETIME | |
| `id_usuario_registro` | INT, FK `usuarios` | Quién lo registró |
| `fecha_revocacion` | DATETIME NULL | |
| `id_usuario_revocacion` | INT NULL, FK `usuarios` | |
| `clave_vigente` | columna generada almacenada | Titular, tipo y versión si no está revocado; índice único |

Exactamente un titular por fila, validado por la aplicación. Revocar no borra la fila; sí elimina la fila de `rostros`. Las claves foráneas usan `ON DELETE RESTRICT ON UPDATE RESTRICT` por la columna generada. La migración `008` es del Sprint 3; la del Sprint 4 pasará a ser la `010`.

## Contrato de API

| Método y ruta | Roles | Respuestas principales |
|---|---|---|
| `GET /api/privacidad/aviso` | público | `{ version, fecha, texto }` |
| `GET /api/privacidad/mi-aceptacion` | personal | `{ requerida, version }` |
| `POST /api/privacidad/mi-aceptacion` | personal | `{ version }`; 400 si no es la vigente |
| `POST /api/clientes` | admin, recepción | Exige `consentimiento: { version }`; 400 sin él |
| `GET /api/clientes/:id/consentimientos/estado` | admin, recepción | `{ datos_cliente, biometrico }` booleanos |
| `POST /api/clientes/:id/consentimientos` | admin, recepción | `{ tipo, version }`; 409 si ya está vigente |
| `GET /api/clientes/:id/consentimientos` | admin | Historial completo |
| `POST /api/clientes/:id/consentimientos/biometrico/revocacion` | admin | Elimina el rostro; 409 si no hay vigente |
| `POST /api/clientes/:id/rostro` | admin, recepción | 409 sin consentimiento biométrico |

El personal sin aceptación vigente recibe 403 con `codigo: "AVISO_PENDIENTE"` en todo lo demás, salvo sesión y privacidad. El punto de acceso identifica solo rostros con consentimiento biométrico vigente.

## Artefactos del plan

[research.md](./research.md) · [data-model.md](./data-model.md) · [contracts/api.md](./contracts/api.md) · [quickstart.md](./quickstart.md). Se elaboraron después de implementar.

## Estructura

```text
backend/src/content/aviso-privacidad/v1.md
backend/src/{models,services,controllers,routes,validators}/privacidad*
backend/src/middlewares/privacyNotice.js
frontend/src/pages/AvisoPrivacidad.jsx
frontend/src/components/{ConsentimientoCampo,AceptacionAviso}.jsx
database/migrations/009_crear_consentimientos.sql
```

## Riesgos

| Riesgo | Respuesta |
|---|---|
| Muchas pruebas actuales crean clientes y usuarios sin consentimiento | Los ayudantes de prueba registran el consentimiento por defecto |
| Al publicar, los rostros ya guardados dejan de abrir | Registrar el consentimiento desde la ficha; autorización manual mientras tanto |
| Publicar el código antes de migrar la base de producción | Migrar primero, con permiso; después fusionar |
| El texto del aviso no está revisado legalmente | Marcarlo como propuesta académica |
