# Contrato: Sprint 6

## Respuestas web

| Aspecto | Valor |
|---|---|
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `no-referrer` |
| `Permissions-Policy` | `camera=(self), microphone=(), geolocation=()` |
| `Content-Security-Policy` | `frame-ancestors 'none'; object-src 'none'; base-uri 'self'` |
| `Strict-Transport-Security` | Solo en producción |
| `X-Powered-By` | Ausente |
| Origen cruzado | Sin `Access-Control-Allow-Origin` |

## Límite de solicitudes (producción)

| Ruta | Máximo por minuto y dirección | Exceso |
|---|---|---|
| `POST /api/auth/login` | 20 | 429 con `Retry-After` |
| `POST /api/acceso/intento` | 60 | 429 con `Retry-After` |

## Comandos (desde `backend/`)

| Comando | Efecto | Escribe en producción |
|---|---|---|
| `npm run respaldo` | Crea un respaldo y borra los propios de más de 30 días | No |
| `npm run respaldo:verificar -- <archivo>` | Restaura en `gym_db_restauracion` local, compara y la elimina | No |
| `npm run usuario:app` | Crea el usuario de la aplicación | Sí: requiere autorización |
