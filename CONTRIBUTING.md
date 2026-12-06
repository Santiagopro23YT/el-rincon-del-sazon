# Guía de flujo de trabajo

Para arquitectura, instalación y endpoints del proyecto, consulta el [README](README.md).

## Ramas y flujo obligatorio (3 Pull Requests)

| Rama | Propósito | Regla |
|---|---|---|
| `dev` | Integración de cambios. | Solo mediante PR desde rama `<tipo>/<nombre>` creada desde `origin/dev`. |
| `qa` | Validación previa a producción. | **Sin commits directos.** Solo PR desde `dev`. |
| `main` | Versión estable aprobada. | **Sin commits directos.** Solo PR desde `qa`. |

1. Crea una copia aislada desde `origin/dev` (`git worktree add ../el-rincon-del-sazon-<rama> -b <tipo>/<rama> origin/dev`) y haz commits según [COMMITS.md](docs/COMMITS.md).
2. Abre PR #1 (`<rama>` → `dev`) y fusiona eliminando la rama de trabajo.
3. Abre PR #2 (`dev` → `qa`), valida MySQL, `sql/schema.sql`, los endpoints del backend en Node.js, la interfaz en React y las evidencias en [docs/](docs/), y fusiona.
4. Abre PR #3 (`qa` → `main`), fusiona y elimina el worktree (`git worktree remove ../el-rincon-del-sazon-<rama>`).

## Verificación local y Pull Requests

- Verifica Node.js LTS, MySQL activo, `sql/schema.sql` aplicado, el backend API REST (`GET /api/health`) respondiendo correctamente y el frontend React operativo según el avance del sprint.
- Usa solo datos ficticios en ejemplos o capturas y excluye `.env`, `node_modules/`, `dist/`, `build/` y `*.log` de `git status`.
- En **Issues** indica módulo afectado, pasos, resultado esperado y código HTTP.
- En **Pull Requests** usa únicamente dos secciones: **Objetivo** (frase con alcance y rama destino) y **Cambios incorporados** (puntos breves), sin listas de pendientes ni verificaciones.
