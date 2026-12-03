# Cuentas de demostración

El script `database/sembrar-cuentas-demo.mjs` agrega datos ficticios para la demostración:
2 recepcionistas, 7 entrenadores y 10 clientes con acceso. Los correos terminan en
`.demo@gmail.com` y las contraseñas se generan al azar (12 caracteres, con mayúscula,
minúscula y número). El script genera un PDF con los correos y las contraseñas.

- Solo **agrega** datos: no borra ni modifica registros. Si un correo ya existe, lo omite y no
  cambia su contraseña.
- El PDF contiene contraseñas: guárdalo **fuera del repositorio** y no lo compartas.
- Contra una base distinta de `gym_db_pruebas` exige `CONFIRMAR_PRODUCCION=si`. Haz un
  respaldo antes (`npm run respaldo`).

## Uso (desde `backend/`)

```bash
# Base de pruebas
node --env-file=.env.test ../database/sembrar-cuentas-demo.mjs ruta/cuentas.pdf

# Producción
CONFIRMAR_PRODUCCION=si node --env-file=.env.production ../database/sembrar-cuentas-demo.mjs ruta/cuentas.pdf
```
