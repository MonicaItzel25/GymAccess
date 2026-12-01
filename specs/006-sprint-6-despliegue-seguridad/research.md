# Investigación: Sprint 6

| # | Decisión | Motivo | Alternativas descartadas |
|---|---|---|---|
| R-01 | Variables críticas validadas al arrancar; en producción, secreto de sesión de 32 caracteres o más | Falla temprano y sin mostrar valores | Fallar en la primera petición |
| R-02 | Sin encabezados de origen cruzado: solo el mismo origen usa la API | La aplicación y la API comparten dirección; es la restricción más estricta | Lista de orígenes configurable sin uso real |
| R-03 | Encabezados propios; la política de contenido solo restringe marcos, objetos y base | Una política de scripts estricta puede romper el reconocimiento facial y no se puede probar con cámara real | `helmet`; política de contenido completa |
| R-04 | Límite en memoria por dirección en inicio de sesión e intento de acceso, activo en producción | Hay una sola instancia | `express-rate-limit`; almacén compartido |
| R-05 | La dirección del visitante se toma del encabezado del proveedor de borde | El servicio está detrás de un proxy | Usar la dirección del proxy (agruparía a todos) |
| R-06 | Respaldo lógico en JSON con estructura y filas, en una transacción de lectura | No requiere herramientas externas | `mysqldump` o exportación del proveedor |
| R-07 | La restauración se verifica en una base local nueva y se elimina al terminar | No toca producción ni las bases locales existentes | Restaurar sobre una base existente |
| R-08 | Usuario de aplicación con SELECT, INSERT, UPDATE y DELETE sobre la base; las migraciones siguen con el usuario administrador | Mínimo privilegio sin cambiar el proceso de migración | Permisos por tabla |
