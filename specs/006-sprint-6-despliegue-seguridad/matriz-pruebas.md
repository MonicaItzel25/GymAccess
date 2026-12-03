# Matriz de pruebas y evidencias (US-S6-06)

**Fecha**: 1 de diciembre de 2026; CP-17 y la comprobación final, 3 de diciembre de 2026. «Producción»: sistema publicado, solo lectura. «Local»: `gym_db_pruebas` o copia limpia.

| ID | Prueba | Entorno | Evidencia | Resultado |
|---|---|---|---|---|
| CP-01 | Abrir la URL pública | Producción | Respuesta 200 | Aprobado |
| CP-02 | HTTPS | Producción | Certificado verificado; 301 desde HTTP | Aprobado |
| CP-03 | Frontend con backend | Producción | Recorrido del 30 nov con sesión y reportes | Aprobado |
| CP-04 | Origen no autorizado | Producción y local | Sin encabezado de autorización de origen | Aprobado |
| CP-05 | Arrancar sin variables críticas | Local | «Falta la variable JWT_SECRET»; `seguridad.contract` | Aprobado |
| CP-06 | Credenciales predeterminadas | Producción | Cuenta y contraseña de las semillas: 401 | Aprobado |
| CP-07 | Ruta protegida sin sesión | Producción | 401 en siete rutas | Aprobado |
| CP-08 | Rol no autorizado | Local | `matriz-denegaciones-s3`, `reportes`, `notificaciones` | Aprobado |
| CP-09 | Biometría por la API | Local | `privacidad`, `rostros` | Aprobado |
| CP-10 | Error sin detalles internos | Producción | Cuerpo mal formado: 400 «La solicitud no es válida» tras publicar | Aprobado |
| CP-11 | Repositorio sin secretos | Repositorio | Búsqueda en archivos e historial | Aprobado |
| CP-12 | Datos inválidos | Producción | 400 con mensaje claro | Aprobado |
| CP-13 | Rutas administrativas | Local | Pruebas de permisos por rol | Aprobado |
| CP-14 | Migraciones sobre base vacía | Producción | La base se creó vacía el 29 nov y se migró en orden hasta la 010 | Aprobado |
| CP-15 | Crear respaldo | Producción (lectura) | 20 tablas, 94 filas | Aprobado |
| CP-16 | Restaurar en entorno aislado | Local | 20 de 20 tablas con las mismas filas; base temporal eliminada | Aprobado |
| CP-17 | Permisos del usuario de conexión | Producción | La aplicación usa el usuario de permisos mínimos `gym_app` (el script `crear-usuario-app` comprueba que no puede cambiar la estructura). El 3 de diciembre, el responsable editó el teléfono de un cliente en el sistema publicado y el dato se conservó tras recargar | Aprobado (S-10) |
| CP-18 | Producción independiente | Producción | Base en la nube con TLS; no usa bases locales | Aprobado |

## Regresión

| Suite | Resultado |
|---|---|
| Backend (66 archivos) | 765 de 765 (3 de diciembre) |
| Frontend (44 archivos) | 341 de 341 (3 de diciembre) |
| Copia limpia: instalar, compilar y arrancar | Correcto |

## Resumen

18 aprobadas y ninguna pendiente.

## Comprobación posterior a la publicación (1 de diciembre)

- Despliegue de Render correcto sobre `main` (a624870) y endpoint de salud en 200.
- Encabezados de seguridad presentes y sin anuncio de la tecnología del servidor.
- Límite de inicio de sesión: la solicitud 20 de la ráfaga respondió 429.
- Rutas protegidas sin sesión: 401. Modelos faciales: 200.
- Inicio de sesión real con la versión nueva y guardado de un cliente confirmados por el responsable el 3 de diciembre de 2026.
