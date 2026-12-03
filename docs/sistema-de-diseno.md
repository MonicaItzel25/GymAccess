# Sistema de diseño de GymAccess

Este documento describe el sistema de diseño del frontend: sus tokens, sus componentes, las reglas que se siguen y cómo se verificó. El código está en `frontend/src/styles/`.

## 1. Estructura de los estilos

El CSS se carga en este orden (`frontend/src/main.jsx`):

| Archivo | Contenido |
|---|---|
| `tokens.css` | Fuente única de colores, tipografía, espaciado, radios, elevación, controles y movimiento (variables CSS). |
| `estilos.css` | Estilos de cada pantalla (inicio de sesión, inicio, dashboard, seguimiento, etc.). Consume los tokens. |
| `componentes.css` | Definición única de base, tarjetas, formularios, botones, tablas, mensajes, insignias, vacíos y esqueleto de carga. |
| `navegacion.css` | Menú lateral, barra superior y marca. |
| `cristal.css` | Capa de cristal (glasmorfismo): vidrio translúcido, halo que sigue al cursor, luces de fondo y animaciones de entrada. Se carga al final. |

Regla de mantenimiento: **los colores y medidas se toman de `tokens.css`**; no se escriben valores sueltos en los componentes. El posicionamiento responsive del menú (fijo, plegable, panel móvil) vive solo en `estilos.css` dentro de sus `@media`; no debe repetirse en `navegacion.css`.

## 2. Tokens

- **Superficies:** `--fondo`, `--superficie`, `--superficie-2`, `--superficie-3`, `--borde`, `--borde-fuerte`.
- **Texto:** `--texto-fuerte`, `--texto`, `--texto-2`, `--texto-3` (todos con contraste mayor o igual a 4,5:1 sobre las superficies).
- **Marca:** `--marca` (acentos, íconos, bordes), `--marca-clara` (enlaces y texto de acento), `--boton` y `--boton-hover` (relleno de botón con texto blanco), `--marca-tinte` y `--marca-tinte-fuerte`.
- **Estados:** `--ok`, `--aviso`, `--error`, `--info`, `--neutro`, cada uno con su tinte.
- **Tipografía:** Barlow Condensed (títulos) y Barlow (texto), escala `--t-1` a `--t-7` (14, 16, 18, 22, 28, 36 y 48 px).
- **Espaciado:** rejilla de 4 px (`--e-1` a `--e-7`).
- **Radios:** `--r-s` (6), `--r-m` (10), `--r-l` (14) y `--r-pildora`.
- **Elevación:** el contenido usa solo borde; la sombra (`--sombra-flotante`) se reserva para lo que flota.
- **Controles:** `--alto-control` (44 px) y `--alto-control-compacto` (36 px, tablas con puntero fino).

### Decisión de color: botón principal accesible

El texto blanco sobre el naranja de marca `#f05a24` tiene un contraste de 3,39:1 y no cumple WCAG 2.2 AA (4,5:1). Por eso:

- el **relleno de los botones** usa `--boton` (`#d4440d`, 4,53:1) y `--boton-hover` (`#c2410c`, 5,18:1);
- el naranja de marca `#f05a24` se conserva para íconos, bordes, foco y acentos sobre fondo oscuro, donde alcanza 5,4:1.

## 3. Componentes

- **Tarjeta (`.tarjeta`):** superficie sólida con borde, sin sombra ni desenfoque.
- **Botón:** variantes principal, `.secundario` y `.peligro`; estados reposo, hover, foco visible, activo (reducción de escala), deshabilitado y cargando (`aria-busy="true"` muestra un indicador junto al texto).
- **Campos:** estados reposo, hover, foco (borde de marca y anillo), deshabilitado, solo lectura y no válido (`aria-invalid="true"`).
- **Tabla (`.tabla`):** encabezado en superficie propia, filas compactas, botones de 36 px con puntero fino y de 44 px al tacto. En el teléfono se desplaza dentro de su tarjeta.
- **Mensajes (`.mensaje`, `-error`, `-exito`):** tintes de estado con texto de contraste suficiente.
- **Insignia de estado (`EstadoBadge`):** el texto del estado más un punto de color, para no depender solo del color. Tonos: correcto (activo, pagado, autorizado, vigente), aviso (pendiente, suspendida), error (vencida, cancelado, rechazado) y neutro (inactivo, cerrado).
- **Vacío (`.panel-vacio`) y carga (`.esqueleto`).**
- **Navegación:** estado activo con fondo tintado que se desliza entre opciones y ícono de acento.

## 4. Reglas de diseño aplicadas

- Mayúscula inicial en todos los títulos y etiquetas (sin texto en mayúsculas sostenidas).
- Una sola elevación por elemento: borde para el contenido, sombra solo en lo que flota.
- Sin texto con degradado, sin halos que sigan al cursor, sin barras de acento en tarjetas y sin elevar tarjetas que no se pueden pulsar.
- Cristal (desenfoque de fondo) en tarjetas, indicadores, menú y barra superior de la zona autenticada, definido solo en `cristal.css`; en teléfonos el desenfoque es más ligero y sin soporte del navegador se usa la superficie sólida.
- Halo de luz que sigue al cursor (`utils/resplandorPuntero.js`), solo con puntero fino y sin movimiento reducido.
- Movimiento solo con `transform` y `opacity`, reducido o desactivado con `prefers-reduced-motion`.
- Objetivos táctiles de 44 px en controles y en enlaces de los paneles con puntero táctil.

## 5. Verificación

Se auditaron 12 pantallas (administrador, recepción, entrenador y cliente) en cinco anchos: 320, 360, 768, 1024 y 1440 px, sobre un servidor de prueba con datos de ejemplo.

| Revisión | Resultado |
|---|---|
| Desbordamiento horizontal | Ninguno en los 60 casos |
| Contenido que empieza arriba (sin espacio vacío) | 60 de 60 |
| Contraste de texto renderizado (WCAG AA) | 0 fallos en más de 1.100 textos medidos en 13 pantallas |
| Objetivos táctiles menores de 44 px | De hasta 7 por pantalla a 0 o 1 |
| Pruebas del frontend | 322 de 322 |

La medición de contraste omite los textos sobre degradados y los dibujos decorativos del carrusel de inicio de sesión.

## 6. Métricas del CSS

Medidas sobre `estilos.css` de `main` frente a los cuatro archivos actuales.

| Medida | Antes | Después |
|---|---|---|
| Reglas CSS | 896 | 850 |
| Usos de variables (`var(--...)`) | 157 | 434 |
| Colores hexadecimales distintos | 63 | 45 (de ellos, los 30 de `tokens.css`; fuera de los tokens quedan los de las ilustraciones del carrusel y las gráficas) |
| Desenfoques de fondo | 17 | 6 (solo inicio de sesión) |
| Degradados | 36 | 25 |
| Textos con degradado | 6 | 0 |
| Textos en mayúsculas sostenidas | 21 | 0 |
| Sombras (`box-shadow`) | 21 | 10 |
| Líneas de CSS | 4.825 (un archivo) | 5.176 en cuatro archivos |

Las líneas aumentaron porque el analizador reformatea cada declaración en su propia línea y se sumaron los tokens y las capas de componentes; lo que bajó es la cantidad de reglas superpuestas (la capa base se redefinía hasta 9 veces) y el uso de valores sueltos. Quedan **pendientes de unificar** los tamaños de letra (42 valores distintos) y los degradados de gráficas y escenas.

## 7. Pendientes conocidos

- **Confirmaciones:** cinco acciones (revocar consentimiento biométrico, finalizar asignación, guardar cambios de un cliente, cambiar el estado de una membresía y cerrar un objetivo) todavía usan el cuadro nativo `window.confirm`. Un diálogo propio y accesible requiere reescribir las pruebas que lo simulan.
- **Desactivar una rutina** no pide confirmación.
- **Revisión con lector de pantalla** (NVDA o VoiceOver): no se realizó; solo hay medición automática y revisión de teclado y contraste.
- **Fuentes de las ilustraciones:** los colores propios de las escenas animadas del inicio de sesión siguen definidos dentro de cada escena.
