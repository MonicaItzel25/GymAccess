# Aplicación instalable (PWA) y código QR

GymAccess se puede **instalar como aplicación** en el celular o en la computadora, y tiene un **código QR** que abre el sistema publicado. Sirve para exponer el proyecto: se escanea el QR, se abre el sistema y, si se desea, se instala.

- Dirección publicada: <https://gymaccess-2pt1.onrender.com>
- Código QR: `docs/qr/gymaccess-qr.png` (con logo), `docs/qr/gymaccess-qr-sin-logo.png` (más fácil de leer en impresiones pequeñas) y `docs/qr/gymaccess-qr.svg` (vectorial, para imprimir en grande).

## 1. Cómo se instala

| Dispositivo | Pasos |
|---|---|
| **Android (Chrome o Edge)** | Abrir la dirección. Pulsar **Instalar aplicación** en el pie de la pantalla de inicio de sesión, o el menú ⋮ → «Instalar aplicación». |
| **Computadora (Chrome o Edge)** | Abrir la dirección. Pulsar **Instalar aplicación** en el pie de página, o el ícono de instalar al final de la barra de direcciones. |
| **iPhone o iPad (Safari)** | Abrir la dirección → botón Compartir → **Agregar a pantalla de inicio**. Safari no muestra el botón propio de la aplicación. |

Una vez instalada se abre en su propia ventana, sin barra del navegador, con el ícono de GymAccess. Tiene dos accesos directos (mantener pulsado el ícono): **Punto de acceso** y **Autorizar ingreso**.

## 2. Qué incluye

- **Manifiesto** (`frontend/public/manifest.webmanifest`): nombre, colores, íconos normales y «maskable», y los accesos directos.
- **Service worker** (`frontend/public/sw.js`): guarda en el dispositivo solo recursos estáticos (archivos de la aplicación, imágenes, íconos y los modelos de reconocimiento facial) para que carguen más rápido.
- **Página sin conexión** (`frontend/public/offline.html`): si no hay internet al abrir la aplicación, se muestra un aviso con botón **Reintentar**.
- **Botón «Instalar aplicación»**: aparece en el pie de página solo cuando el navegador permite instalar y la aplicación aún no está instalada.

### Reglas de privacidad del service worker

- **Nunca** intercepta ni guarda las respuestas de la API (`/api/...`): ahí viajan la sesión, los datos personales y los descriptores faciales.
- No simula datos ni sesión sin conexión: la aplicación necesita internet para consultar y guardar.
- Solo atiende solicitudes del mismo origen y de lectura (GET).

### Publicar una versión nueva

Los archivos de `/assets/` llevan huella en su nombre, así que cada despliegue los renueva solo. Si se cambia la **lógica** de `sw.js`, hay que subir la constante `VERSION` (por ejemplo `gymaccess-v2`): al activarse, la versión nueva borra las cachés antiguas.

## 3. Verificación realizada

- Pruebas automáticas: manifiesto, íconos (tamaño real de cada PNG), service worker simulado (no intercepta `/api/`, escrituras ni otros orígenes; página sin conexión; caché de estáticos; limpieza de versiones) y entrega desde el backend (tipos de contenido y encabezados).
- En Microsoft Edge: el service worker se registra con alcance `/`, crea su caché con los archivos básicos y el manifiesto se lee con sus tres íconos.
- El QR se decodificó con un lector y devuelve exactamente la dirección publicada, también reducido a un cuarto de tamaño.

## 4. Consejos para la exposición

1. **Abre el sistema unos minutos antes.** El servicio gratuito de Render se «duerme» si nadie lo usa y la primera carga puede tardar casi un minuto.
2. Prepara cuentas de demostración de cada rol y datos de ejemplo (un cliente con rutina activa y objetivos).
3. El reconocimiento facial pide permiso de cámara; funciona porque el sitio usa HTTPS.
4. Imprime el QR en tamaño de al menos 5 cm. Si no se lee, usa `gymaccess-qr-sin-logo.png`.
5. Lleva el sistema ya instalado en el celular de respaldo por si falla la red del salón.

## 5. Regenerar el código QR

Si cambia la dirección publicada, se genera de nuevo con cualquier generador de QR con **corrección de errores nivel H** (lo que permite el logo central). Los archivos actuales se hicieron con la biblioteca `segno` (Python) a 1080 px, con 4 módulos de margen, y el logo ocupa el 20 % del ancho. Después de cambiarlo, **comprueba con un celular** que abre la dirección correcta.
