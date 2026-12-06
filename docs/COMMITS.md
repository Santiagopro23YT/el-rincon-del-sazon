# Convenciones de commits

Formato Conventional Commits con tipo en inglés y descripción en español (minúsculas, infinitivo, máximo 72 caracteres y sin punto final):

```text
tipo(alcance): descripción breve
```

| Tipo | Uso |
|---|---|
| `feat` | Nueva funcionalidad o endpoint. |
| `fix` | Corrección de error. |
| `docs` | Documentación, MER, sustentaciones o evidencias. |
| `refactor` | Reorganización manteniendo comportamiento (POO / SOLID). |
| `build` | Dependencias, `docker-compose.yml`, `.env.example` o entorno. |
| `chore` | Mantenimiento general. |

Alcances sugeridos: `docs`, `srs`, `uml`, `mer`, `prototipo`, `sql`, `backend`, `frontend`, `api`, `auth`, `menu`, `pedidos`, `mesas`, `cocina`, `admin`, `reportes`, `tests`, `ia`, `evidencias`, `config`. Si requiere detalle, añade un cuerpo breve tras una línea en blanco.

## Autoría y publicación

- Autor exclusivo: **@Santiagopro23YT** (`Santiagopro23YT <89999870+Santiagopro23YT@users.noreply.github.com>`). Prohibido incluir `Co-authored-by`.
- Prohibido hacer commits directos en `main` o `qa`; revisa `git branch --show-current` y `git diff --staged` antes de publicar. Flujo completo en [CONTRIBUTING.md](../CONTRIBUTING.md).
