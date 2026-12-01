# Guía de validación: Sprint 6

## Requisitos

Node.js 24, MySQL local, `backend/.env.test` (`gym_db_pruebas`) y, para los respaldos, `backend/.env.production`.

## Pruebas

```bash
# Desde backend/ — vacían gym_db_pruebas
npm test
# Desde frontend/
npx vitest run && npm run build
```

## Respaldo y restauración

```bash
npm run respaldo
node --env-file=.env.test ../database/verificar-respaldo.mjs <archivo>
```

Resultado esperado: mismas tablas y cantidades de filas.

## Respaldo semanal

En el Programador de tareas de Windows, crea una tarea semanal que ejecute `npm run respaldo` en la carpeta `backend/`.

## Sistema publicado

Comprobar HTTPS, redirección, encabezados y rutas protegidas. Casos en [matriz-pruebas.md](./matriz-pruebas.md).
