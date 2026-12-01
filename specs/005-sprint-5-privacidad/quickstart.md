# Guía de validación: Sprint 5 — Privacidad

> **Elaborado el 30 de noviembre de 2026, después de implementar el sprint**, siguiendo las instrucciones de `.opencode/commands/`. Describe lo construido; no es un diseño previo.

## Requisitos

- Node.js 24 y MySQL local.
- `backend/.env.test` con `DB_NAME=gym_db_pruebas`. **Las pruebas vacían esa base; nunca usar la real.**
- Migraciones aplicadas hasta la `010`.

## Pruebas automáticas

```bash
# Desde backend/
npx vitest run privacidad rostros-revocacion     # con --env-file de pruebas: npm test
# Desde frontend/
npx vitest run Privacidad AvisoTexto
```

## Recorrido manual (datos ficticios)

| # | Paso | Resultado esperado |
|---|---|---|
| 1 | Abrir `/aviso-privacidad` sin sesión | Texto, versión y fecha |
| 2 | Entrar con una cuenta del personal por primera vez | Pide aceptar el aviso |
| 3 | Registrar un cliente sin marcar el consentimiento | No se permite |
| 4 | Registrar un rostro sin consentimiento biométrico | No captura y lo explica |
| 5 | Registrar el consentimiento y el rostro | Se guarda sin mostrar el descriptor |
| 6 | Revocar como administrador | El rostro se elimina; el historial se conserva |
| 7 | Intentar acceder con ese rostro | No se identifica |

Contrato: [contracts/api.md](./contracts/api.md) · Datos: [data-model.md](./data-model.md)
