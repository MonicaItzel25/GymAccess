# Auditoría de seguridad y calidad (US-S6-05)

**Fecha**: 1 de diciembre de 2026 · **Alcance**: backend, frontend, configuración y sistema publicado (solo lectura). Revisión del asistente; no es una auditoría externa.

## Dictamen

**Apto para demostración académica. No listo para producción real**: queda un aviso crítico de dependencias sin resolver (S-06), no hay usuario de base con permisos mínimos y el aviso de privacidad no tiene revisión legal.

## Comprobaciones

| Aspecto | Resultado |
|---|---|
| Consultas | Valores parametrizados; los nombres de columna dinámicos se filtran con una lista permitida |
| Validación de entradas | Reglas por ruta; cuerpo mal formado respondía con detalle interno (S-05) |
| Rutas protegidas | Autenticación y rol en el servidor; sin sesión solo inicio de sesión, intento de acceso, aviso y salud |
| Sesiones y contraseñas | JWT con 8 horas; bcrypt con 10 rondas; bloqueo tras 5 intentos |
| Datos biométricos | No se devuelven; requieren consentimiento; se eliminan al revocar |
| Secretos | Solo archivos de ejemplo versionados; la contraseña, el usuario y el servidor de producción no aparecen en el historial. El secreto de sesión se genera en el alojamiento y no se comparó |
| Conexión | HTTPS con certificado válido y redirección |

## Hallazgos

| ID | Hallazgo | Severidad | Estado | Resolución |
|---|---|---|---|---|
| S-01 | El sistema arrancaba sin variables críticas | Media | Corregido, por publicar | Validación al arrancar |
| S-02 | Se anunciaba la tecnología del servidor | Baja | Corregido, por publicar | Encabezado desactivado |
| S-03 | Sin encabezados de seguridad | Media | Corregido, por publicar | Encabezados propios. Residual bajo: la política de contenido no restringe scripts |
| S-04 | Sin límite de solicitudes en rutas sin sesión | Media | Corregido, por publicar | 20 y 60 por minuto y dirección; en memoria |
| S-05 | Un cuerpo mal formado devolvía el error del analizador | Media | Corregido, por publicar | Mensaje genérico |
| S-06 | `tar` (vía `bcrypt` → `node-pre-gyp`) | Crítica según `npm audit` | **Abierto** | Se usa al instalar, no al atender solicitudes. Se corrige con `bcrypt` 6 (cambio de versión mayor) |
| S-07 | `node-fetch` (vía `face-api.js` y `node-pre-gyp`) | Alta | Abierto | La corrección propuesta baja la versión de reconocimiento facial. El servidor solo usa una función de esa librería |
| S-08 | `react-router` en el frontend | Media | Abierto | Requiere la versión mayor 7 |
| S-09 | `body-parser` y `qs` | Alta y media | Corregido, por publicar | Actualización compatible |
| S-10 | La aplicación usa el usuario administrador de la base | Media | Pendiente de autorización | Script listo: `npm run usuario:app` |
| S-11 | Los respaldos no van cifrados | Media | Abierto, declarado | Guardarlos en una carpeta personal protegida |
| S-12 | El registro de errores anota la dirección completa, que puede incluir una búsqueda por nombre | Baja | Abierto | — |
| S-13 | El intento de acceso funciona sin sesión | Baja | Aceptado por diseño del kiosco | Mitigado con consentimiento y límite |
| S-14 | Dos altas simultáneas podrían crear dos membresías vigentes en TiDB | Media | Abierto, declarado | Bloquear la ficha del cliente en una iteración posterior |

## Dependencias

| Parte | Antes | Después (producción) |
|---|---|---|
| Backend | 7 avisos | 5: 1 crítico, 2 altos, 2 bajos |
| Frontend | 5 avisos | 5: 1 alto, 2 medios, 2 bajos; sin corrección compatible |
