# Especificación de la función: Despliegue, seguridad de producción y cierre (Sprint 6)

**Rama de la función**: `006-sprint-6-despliegue-seguridad`

**Creada**: 2026-12-01

**Estado**: Aclarada; en implementación

**Entrada**: [docs/sprint-6.md](../../docs/sprint-6.md). Parte del sprint ya se construyó antes de esta especificación; la sección «Punto de partida» lo declara.

## Aclaraciones

### Sesión 2026-12-01

- Q: ¿Cómo se harán los respaldos de la base en la nube? → A: Semanalmente y antes de cambios, con un comando en el equipo del responsable; fuera del repositorio; se conservan 30 días (D-01).
- Q: ¿Se aplica en la nube un usuario de base con permisos mínimos? → A: Sí, con autorización previa y posibilidad de volver al anterior (D-02).
- Q: ¿Qué se hace con las dependencias vulnerables? → A: Actualizar solo las que no cambian versiones incompatibles y documentar el resto (D-03).
- Q: ¿Cómo se agregan las protecciones web? → A: Con código propio, sin librerías nuevas (D-04).
- Q: ¿Se corrigen en el servidor los avisos que exigen un cambio mayor? → A: Sí: actualizar la librería de contraseñas y quitar del servidor la de reconocimiento facial (D-05, amplía D-03).
- Q: ¿Cómo cambian o recuperan su contraseña las personas? → A: Cada persona cambia la suya escribiendo la actual (D-06). La recuperación y el restablecimiento por el administrador quedan fuera.

## Punto de partida (revisado el 1 de diciembre de 2026)

| Aspecto | Situación comprobada |
|---|---|
| Acceso público | Disponible con conexión cifrada; las visitas sin cifrar se redirigen |
| Base de producción | Propia y separada de las locales, con las migraciones aplicadas |
| Despliegue | Compilación e inicio documentados; se publica al actualizar la rama principal |
| Respaldos | Solo copias manuales antes de algunas migraciones; sin restauración comprobada |
| Usuario de la base | Sin usuario propio con permisos mínimos |
| Arranque seguro | El sistema arranca aunque falten variables críticas |
| Protecciones web | Sin encabezados de seguridad; se anuncia la tecnología del servidor |
| Dependencias | 7 avisos de vulnerabilidad en el servidor (1 crítico, 3 altos, 1 medio, 2 bajos) |
| Entrega | Documentos y tablero actualizados en parte; sin video ni cuentas de demostración |

## Escenarios de usuario y pruebas

### Historia de usuario 1 - Acceso público seguro (US-S6-01) (Prioridad: P1)

Como administrador, quiero acceder a GymAccess mediante una dirección pública cifrada para usarlo desde internet y habilitar la cámara del navegador.

**Por qué esta prioridad**: sin acceso público no hay demostración.

**Prueba independiente**: abrir la dirección pública y recorrer el inicio de sesión.

**Escenarios de aceptación**:

1. **Dado** la dirección pública, **Cuando** se abre, **Entonces** la aplicación responde con conexión cifrada y certificado válido.
2. **Dado** una visita sin cifrar, **Cuando** se solicita, **Entonces** se redirige a la versión cifrada.
3. **Dado** cualquier visitante, **Cuando** explora la aplicación, **Entonces** no ve rutas internas ni datos de configuración.

---

### Historia de usuario 2 - Base de producción y respaldos (US-S6-02) (Prioridad: P1)

Como administrador de sistemas, quiero una base independiente con respaldos comprobados para recuperar la información ante una falla.

**Por qué esta prioridad**: perder los datos es el mayor daño posible.

**Prueba independiente**: crear un respaldo y restaurarlo en un entorno aislado.

**Escenarios de aceptación**:

1. **Dado** la base de producción, **Cuando** se crea un respaldo, **Entonces** se genera un archivo protegido, fuera del repositorio.
2. **Dado** un respaldo, **Cuando** se restaura en un entorno aislado, **Entonces** se recuperan las tablas y la cantidad de registros esperada.
3. **Dado** el procedimiento, **Cuando** alguien lo consulta, **Entonces** conoce frecuencia, ubicación, responsable y conservación.
4. **Dado** la conexión de la aplicación, **Cuando** se revisa su usuario, **Entonces** solo tiene los permisos necesarios.

---

### Historia de usuario 3 - Configuración segura (US-S6-03) (Prioridad: P1)

Como administrador de sistemas, quiero configurar credenciales y restricciones para evitar que la información quede expuesta.

**Por qué esta prioridad**: el sistema ya está en internet.

**Prueba independiente**: intentar arrancar sin una variable crítica y revisar las respuestas públicas.

**Escenarios de aceptación**:

1. **Dado** que falta una variable crítica, **Cuando** se inicia el sistema, **Entonces** se niega a arrancar y dice cuál falta, sin mostrar valores.
2. **Dado** una solicitud desde un origen no autorizado, **Cuando** llega, **Entonces** el navegador no puede usar su respuesta.
3. **Dado** un error interno, **Cuando** ocurre, **Entonces** el mensaje es genérico.
4. **Dado** el repositorio, **Cuando** se revisa, **Entonces** no contiene secretos reales.
5. **Dado** una credencial predeterminada de desarrollo, **Cuando** se usa en producción, **Entonces** el acceso se rechaza.

---

### Historia de usuario 4 - Compilación y despliegue reproducibles (US-S6-04) (Prioridad: P2)

Como desarrollador, quiero comandos documentados para repetir el despliegue.

**Por qué esta prioridad**: ya funciona; falta confirmar que la guía esté completa.

**Prueba independiente**: seguir la guía desde cero en una copia limpia.

**Escenarios de aceptación**:

1. **Dado** la guía, **Cuando** se sigue en una copia limpia, **Entonces** la aplicación compila y arranca.
2. **Dado** la guía, **Cuando** se consulta, **Entonces** lista requisitos y variables sin valores reales.

---

### Historia de usuario 5 - Auditoría de seguridad y calidad (US-S6-05) (Prioridad: P1)

Como desarrollador, quiero revisar el código y la configuración para identificar vulnerabilidades y deuda antes de entregar.

**Por qué esta prioridad**: no puede declararse listo con riesgos críticos abiertos.

**Prueba independiente**: ejecutar la revisión y obtener un informe con hallazgos, severidad y resolución.

**Escenarios de aceptación**:

1. **Dado** el código, **Cuando** se audita, **Entonces** se revisan consultas, validaciones, permisos, sesiones, contraseñas, datos biométricos y errores.
2. **Dado** un hallazgo, **Cuando** se registra, **Entonces** tiene severidad y resolución o pendiente declarado.
3. **Dado** un riesgo crítico abierto, **Cuando** se dictamina, **Entonces** el sistema no se declara listo para producción.

---

### Historia de usuario 6 - Matriz de pruebas y evidencias (US-S6-06) (Prioridad: P2)

Como responsable del proyecto, quiero una matriz de pruebas con resultados para comprobar el entorno desplegado.

**Por qué esta prioridad**: respalda la entrega.

**Prueba independiente**: revisar que los casos CP-01 a CP-18 tengan resultado y evidencia.

**Escenarios de aceptación**:

1. **Dado** la matriz, **Cuando** se revisa, **Entonces** cada caso tiene resultado, evidencia y, si falla, un defecto registrado.
2. **Dado** una prueba con datos, **Cuando** se ejecuta, **Entonces** usa solo el entorno autorizado.

---

### Historia de usuario 7 - Paquete de entrega final (US-S6-07) (Prioridad: P2)

Como estudiante responsable, quiero reunir documentación y evidencias para presentar el sistema.

**Por qué esta prioridad**: es la entrega académica.

**Prueba independiente**: comprobar que cada elemento del paquete existe y abre.

**Escenarios de aceptación**:

1. **Dado** el paquete, **Cuando** se revisa, **Entonces** incluye dirección de acceso, evidencias y estado real del sistema.
2. **Dado** las cuentas de demostración y el video, **Cuando** se comparten, **Entonces** no exponen credenciales ni datos reales.

---

### Casos límite

- El plan gratuito suspende el servicio: la primera visita tarda.
- Un respaldo falla o queda incompleto: no se da por válido sin verificar su contenido.
- La restauración nunca se hace sobre la base de producción ni sobre la base real local.
- Cambiar el usuario de la base con un permiso de menos puede dejar la aplicación sin funcionar: debe poder revertirse.
- Actualizar una dependencia puede romper el reconocimiento facial: debe comprobarse antes de publicar.

## Requisitos

### Requisitos funcionales

- **FR-001**: El sistema DEBE estar disponible en una dirección pública cifrada y redirigir las visitas sin cifrar.
- **FR-002**: El sistema DEBE negarse a arrancar en producción si falta una variable crítica, indicando su nombre y nunca su valor.
- **FR-003**: El sistema DEBE permitir el uso desde el navegador solo a orígenes autorizados.
- **FR-004**: El sistema DEBE responder los errores internos con un mensaje genérico.
- **FR-005**: El sistema DEBE enviar protecciones web estándar y no anunciar la tecnología del servidor.
- **FR-006**: El sistema DEBE limitar los intentos repetidos en las operaciones sensibles sin sesión.
- **FR-007**: DEBE poder crearse un respaldo de producción fuera del repositorio, semanalmente y antes de cada cambio en la base, conservado 30 días (D-01).
- **FR-008**: La restauración de un respaldo DEBE comprobarse en un entorno aislado.
- **FR-009**: La aplicación DEBE conectarse a la base de producción con un usuario que solo pueda leer y escribir datos, pudiendo volver al anterior (D-02).
- **FR-010**: Las dependencias vulnerables DEBEN actualizarse cuando no exija un cambio incompatible; el resto queda documentado (D-03).
- **FR-011**: DEBE existir un informe de auditoría de seguridad y calidad.
- **FR-012**: DEBE existir una matriz de pruebas con los casos CP-01 a CP-18 y la regresión.
- **FR-013**: La guía de despliegue DEBE permitir reproducir la publicación.
- **FR-014**: El paquete de entrega DEBE reflejar el estado real, sin secretos ni datos personales innecesarios.

Las protecciones de FR-005 y FR-006 se construyen sin librerías nuevas (D-04).

### Reglas de negocio

Se aplican RN-S6-01 a RN-S6-15 de [docs/sprint-6.md](../../docs/sprint-6.md).

### Entidades clave

- **Respaldo**: copia protegida de la base, con fecha, ubicación y verificación.
- **Hallazgo de auditoría**: problema con severidad, estado y resolución.
- **Caso de prueba**: identificador, resultado esperado, resultado real y evidencia.

## Criterios de éxito

### Resultados medibles

- **SC-001**: El 100% de las visitas se atienden con conexión cifrada.
- **SC-002**: El 100% de los arranques sin una variable crítica se rechazan.
- **SC-003**: Al menos un respaldo se restaura con las mismas tablas y cantidades de registros.
- **SC-004**: Cero secretos reales en el repositorio.
- **SC-005**: Los 18 casos de prueba tienen resultado registrado.
- **SC-006**: Ningún riesgo crítico queda sin resolución o sin dictamen explícito.

## Supuestos

- Se mantiene el alojamiento actual en planes gratuitos.
- No se crean tablas nuevas.
- Cualquier cambio en la base de producción o en la configuración del alojamiento requiere autorización y respaldo previo.
- Las demostraciones usan datos ficticios.

## Fuera del alcance

Aplicación móvil, modo sin conexión, pagos en línea, varias sucursales, balanceo, alta disponibilidad, escalamiento automático, monitoreo avanzado y módulos nuevos.

## Ampliación: US-S6-08 Cambiar mi contraseña (P2)

Como persona usuaria de GymAccess, quiero cambiar mi contraseña para proteger mi cuenta.

**Escenarios de aceptación**

1. **Dado** que tengo sesión con cualquier rol, **cuando** escribo mi contraseña actual y una nueva válida, **entonces** se actualiza y solo la nueva permite iniciar sesión.
2. **Dado** que escribo mal la actual, **cuando** envío el cambio, **entonces** se rechaza sin cerrar mi sesión.
3. **Dado** que fallo 5 veces la actual, **cuando** vuelvo a intentarlo, **entonces** la cuenta queda bloqueada 15 minutos.

**Requisito**

- **FR-015**: El sistema DEBE permitir que cada persona cambie únicamente su propia contraseña, exigiendo la actual, aplicando la política de contraseñas (8 a 72 caracteres, con mayúscula y número, distinta de la actual) y auditando el resultado sin registrar contraseñas.

**Límites**: no hay recuperación de contraseña olvidada; las sesiones ya abiertas siguen vigentes hasta vencer (8 horas).
