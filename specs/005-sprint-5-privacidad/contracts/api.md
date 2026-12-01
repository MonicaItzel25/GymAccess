# Contrato de API: Sprint 5 — Privacidad

> **Elaborado el 30 de noviembre de 2026, después de implementar el sprint**, siguiendo las instrucciones de `.opencode/commands/`. Describe lo construido; no es un diseño previo.

Respuestas: `{ "ok": true, "data": ... }` o `{ "ok": false, "message": "..." }`.

| Método y ruta | Roles | Cuerpo | Éxito | Errores |
|---|---|---|---|---|
| `GET /api/privacidad/aviso` | Público | — | 200 `{ version, fecha, texto }` | — |
| `GET /api/privacidad/mi-aceptacion` | Con sesión | — | 200 `{ requerida, version }`; clientes: `requerida: false` | 401 |
| `POST /api/privacidad/mi-aceptacion` | Administrador, recepción, entrenador | `{ version }` | 201 | 400 versión no vigente · 403 |
| `POST /api/clientes` | Administrador, recepción | Datos y `consentimiento: { version }` | 201 | 400 sin consentimiento · 409 correo repetido |
| `GET /api/clientes/:id/consentimientos/estado` | Administrador, recepción | — | 200 `{ datos_cliente, biometrico }` | 403 · 404 |
| `POST /api/clientes/:id/consentimientos` | Administrador, recepción | `{ tipo, version }` | 201 | 400 · 404 · 409 ya vigente |
| `GET /api/clientes/:id/consentimientos` | Administrador | — | 200 historial | 403 · 404 |
| `POST /api/clientes/:id/consentimientos/biometrico/revocacion` | Administrador | — | `{ rostro_eliminado }` | 403 · 404 · 409 sin vigente |
| `POST /api/clientes/:id/rostro` | Administrador, recepción | `{ descriptor_facial }` | Metadatos, sin descriptor | 404 · 409 sin consentimiento |

**Aviso pendiente**: el personal que no aceptó la versión vigente recibe `403` con `codigo: "AVISO_PENDIENTE"` en todo salvo sesión, privacidad y salud.

Un fallo al guardar la auditoría responde `500` y no se guarda nada.
