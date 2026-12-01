# Despliegue en Render y TiDB Cloud

Un solo servicio web en Render entrega el frontend y la API. La base de datos
está en TiDB Cloud (compatible con MySQL). La base local no se usa ni se copia:
producción empieza vacía.

## Requisitos

- Cuenta en [TiDB Cloud](https://tidbcloud.com) y una instancia **Starter**.
- Cuenta en [Render](https://render.com) conectada con GitHub.
- Los cambios de despliegue fusionados en `main`.

## 1. Datos de conexión de TiDB

1. En la instancia, abre **Connect**.
2. Genera la contraseña y guárdala.
3. Anota el host, el puerto (4000) y el usuario.

Elige, si está disponible, la región de Oregón (`us-west-2`), la misma de
`render.yaml`.

## 2. Preparar la base (una vez, desde tu equipo)

1. Copia `backend/.env.production.example` como `backend/.env.production`.
2. Completa los datos de TiDB, tu correo de administrador y una contraseña
   nueva. Git ignora este archivo; no lo compartas.
3. Ejecuta:

```bash
cd backend
npm ci
npm run init:produccion
```

El comando aplica las migraciones y crea el administrador. Solo acepta un
servidor remoto con TLS, rechaza las contraseñas publicadas en el repositorio y
puede repetirse sin duplicar nada. **No ejecutes `npm run migrar` contra la
nube**: sus semillas contienen credenciales públicas.

## 3. Crear el servicio en Render

1. **New > Blueprint** y elige el repositorio `GymAccess`.
2. Render lee `render.yaml` y pide `DB_HOST`, `DB_USER` y `DB_PASSWORD`.
3. Aplica los cambios y espera a que termine la compilación.

## 4. Comprobar

| Comprobación | Resultado esperado |
|---|---|
| `https://<tu-servicio>.onrender.com/api/health` | `{"ok":true,"data":{"status":"up"}}` |
| Página principal | Pantalla de inicio de sesión |
| Inicio de sesión con tu administrador | Acceso al panel |
| Recargar en una ruta interna | La misma pantalla, sin error 404 |
| Alta de tipo de membresía, cliente, membresía y pago | Se guardan |
| Captura de rostro y prueba de acceso | La cámara funciona sobre HTTPS |
| Entrenador, asignación y rutina | Se guardan |

Después de preparar producción, crea los tipos de membresía desde la aplicación.

## 5. Respaldos

Desde `backend/`, con `.env.production` completo:

```bash
npm run respaldo
npm run respaldo:verificar -- "<archivo creado>"
```

- **Cuándo**: cada semana y antes de cualquier cambio en la base. En Windows, usa el Programador de tareas.
- **Dónde**: `<tu carpeta personal>/gymAccess-respaldos`, fuera del repositorio. Se puede cambiar con `BACKUP_DIR`.
- **Responsable**: quien administra el despliegue.
- **Conservación**: 30 días; el comando borra solo sus propios archivos más antiguos.
- **Verificación**: restaura en una base local temporal (`gym_db_restauracion`, requiere `.env.test`), compara cada tabla y la elimina.
- Los archivos contienen datos personales y biométricos y **no van cifrados**: no los subas ni los compartas.

## 6. Usuario de la aplicación con permisos mínimos

Modifica producción: haz antes un respaldo.

1. Añade `APP_DB_PASSWORD` (16 caracteres o más) a `backend/.env.production`.
2. Ejecuta `npm run usuario:app`. Crea el usuario, le da solo lectura y escritura de datos y comprueba que no pueda cambiar la estructura.
3. En Render, cambia `DB_USER` y `DB_PASSWORD` por los del usuario nuevo y guarda.
4. Comprueba el inicio de sesión y un alta.
5. **Para volver atrás**: restaura en Render los valores anteriores.

Las migraciones se siguen ejecutando con el usuario administrador desde tu equipo.

## 7. Protecciones

El servidor no arranca si falta una variable crítica; en producción envía encabezados de seguridad, solo admite el mismo origen y limita los intentos sin sesión. No hay variable de orígenes: la aplicación y la API comparten dirección.

## Limitaciones del plan gratuito

- Render suspende el servicio tras un periodo sin visitas; la primera petición
  tarda alrededor de un minuto. Abre la aplicación antes de una demostración.
- Render desaconseja el plan gratuito para producción real.
- TiDB aplica cuotas mensuales; al agotarse rechaza conexiones nuevas.
- TiDB no usa bloqueos de rango como MySQL: dos altas simultáneas de membresía
  para un cliente sin membresía vigente podrían crear dos. Evita registrar la
  misma membresía desde dos sesiones a la vez.
- Si una migración falla a medias, corrige la causa y empieza con la base
  vacía antes de repetir.
- El endpoint de intento de acceso funciona sin sesión (diseño del kiosco) y
  queda accesible desde Internet. No registres rostros reales sin
  consentimiento.

## Problemas frecuentes

| Síntoma | Revisión |
|---|---|
| La compilación falla | Registro de compilación en Render |
| Error de conexión | `DB_HOST`, `DB_USER`, `DB_PASSWORD` y que la instancia esté activa |
| Falla una migración | El mensaje indica cuál; TiDB no admite todo lo de MySQL |
| Fechas desfasadas | `TZ` y `DB_TIME_ZONE` |
