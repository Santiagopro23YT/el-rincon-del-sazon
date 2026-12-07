# Historial de cambios

Avances de `el-rincon-del-sazon` promovidos mediante Pull Requests (`<rama>` → `dev` → `qa` → `main`) en [el-rincon-del-sazon](https://github.com/Santiagopro23YT/el-rincon-del-sazon).

## Cobertura de entregables (ADSO — Ficha 3407799)

| Sprint | Entregables | Estado |
|---|---|---|
| **Semana 1 — Análisis y diseño** | SRS, historias de usuario y Product Backlog, MER (MySQL), diagramas UML (casos de uso y clases), prototipo responsive, registro inicial de IA e informe semanal. | Completada |
| **Semana 2 — Backend y base de datos** | Base de datos MySQL (`sql/schema.sql`), API REST en Node.js, autenticación/autorización, CRUD (menú, pedidos, mesas, cocina, administración) y documentación de endpoints. | En progreso |
| **Semana 3 — Frontend e integración** | Interfaz responsive en React, integración con API REST, validaciones y pruebas de integración. | Pendiente |
| **Semana 4 — Pruebas y despliegue** | Pruebas funcionales y de usabilidad, despliegue (MVP), documentación del uso de IA y sustentación. | Pendiente |

## Versiones

- **[0.2.6]** `feat(menu): implementar crud de categorías, productos y disponibilidad` (`feat/menu-crud`) — Implementación de `MySQLCategoriaRepository`, `MySQLProductoRepository`, `CategoriaService`, `ProductoService`, endpoints `/api/categorias` y `/api/productos` con filtros y cambio rápido de disponibilidad (`HU-04` a `HU-06`, `RN-01`, `RN-06`), corrección `SET NAMES utf8mb4` en SQL, pruebas (`13/13`) y 3 capturas en `evidences/tests/03_menu/`.
- **[0.2.5]** `feat(auth): implementar jwt, rbac y crud de usuarios` (`feat/auth-usuarios`) — Implementación de `MySQLUsuarioRepository`, `AuthService`, `UsuarioService`, middlewares JWT/RBAC, endpoints `/api/auth/*` y `/api/usuarios/*` con desactivación lógica (`RN-06`), pruebas automatizadas (`10/10`) y 4 capturas de evidencia en `evidences/tests/02_auth_users/`.
- **[0.2.4]** `docs(tests): incorporar evidencias de docker y health en postman` (`docs/evidencias-health`) — Creación de `evidences/tests/01_docker_health/` con capturas reales tomadas mediante MCP Computer Use (Docker Desktop, `GET /api/health` 200 OK y error `404` en Postman Desktop) y actualización de `README.md` y `registro_ia.md`.
- **[0.2.3]** `feat(backend): implementar base express, pool mysql y adaptador vercel` (`feat/backend-base`) — Inicialización de Express, `mysql2` con soporte SSL para TiDB Cloud Serverless, manejo global de errores HTTP (`400`–`500`), adaptador Serverless (`backend/api/index.js`, `backend/vercel.json`), endpoint `GET /api/health` con verificación real a MySQL y pruebas automatizadas.
- **[0.2.2]** `build(sql): configurar docker compose, esquema mysql y datos semilla` (`build/docker-mysql-schema`) — Incorporación de `.gitignore`, `.env.example`, `sql/schema.sql` (7 tablas 3FN compatibles con MySQL 8.0 y TiDB Cloud), `sql/seed.sql` (datos ficticios con hashes `bcrypt`), `docker-compose.yml` y base `backend/Dockerfile`.
- **[0.2.1]** `docs(evidencias): renombrar a evidences e incorporar informe semana 1` (`docs/informe-semana-1`) — Renombrado de `evidence/` a `evidences/`, creación de `evidences/reports/Samuel_Ramirez_Informe_Semana_1.docx` en formato APA 7 (Arial 12) con todas las evidencias de la Semana 1, adjuntos de ubicación y enlace al repositorio, y actualización de `README.md` y `registro_ia.md`.
- **[0.2.0]** `docs(ia): incorporar registro de uso de ia y cerrar semana 1` (`docs/registro-ia-cierre-s1`) — Creación de `registro_ia.md` en la raíz del repositorio, publicación de ajustes manuales en tablas del SRS y de Historias de Usuario, enlace en `README.md` y cierre de la Semana 1 (Sprint 1).
- **[0.1.7]** `docs(prototipo): incorporar prototipo responsive en penpot pc y móvil` (`docs/prototipo`) — Incorporación de las 12 vistas del prototipo interactivo de Penpot en `evidence/prototype/pc/` (6 vistas escritorio) y `evidence/prototype/movil/` (6 vistas móvil) junto con su enlace público interactivo en `README.md`.
- **[0.1.6]** `docs(uml): incorporar diagramas de clases y reubicar mer` (`docs/uml-clases`) — Incorporación de los 3 diagramas de clases UML 2.5 (`DC-01` a `DC-03`) en `evidence/classDiagram/draw/` y `evidence/classDiagram/png/`, limpieza de plantilla `exampleClass.drawio` sin relleno y reubicación del MER en `evidence/mer/draw/` y `evidence/mer/png/`.
- **[0.1.5]** `docs(uml): incorporar diagramas de casos de uso uml 2.5` (`docs/uml-casos-uso`) — Incorporación de los 5 diagramas de casos de uso UML 2.5 (`CU-01` a `CU-05`) en `evidence/useCases/draw/` y `evidence/useCases/png/`, conservando la plantilla base en `evidence/useCases/exampleCase.drawio`.
- **[0.1.4]** `docs(mer): incorporar modelo entidad relación en drawio y png` (`docs/mer`) — Incorporación del MER para MySQL 8.0 (`evidence/documentation/MER.drawio` y `evidence/documentation/MER.png`) con 7 entidades normalizadas y 6 relaciones `1:N`.
- **[0.1.3]** `docs(docs): incorporar historias de usuario y product backlog` (`docs/historias-usuario-backlog`) — Incorporación del documento Word de Historias de Usuario y Product Backlog (`evidence/documentation/Historias_Usuario_y_Product_Backlog_El_Rincon_del_Sazon.docx`) bajo normas APA 7 y Arial 12.
- **[0.1.2]** `docs(docs): renombrar carpeta de evidencias a inglés` (`docs/renombrar-evidence-documentation`) — Reubicación del SRS en `evidence/documentation/SRS_El_Rincon_del_Sazon.docx` y actualización de enlaces.
- **[0.1.1]** `docs(srs): incorporar documento srs en formato apa 7` (`docs/srs`) — Incorporación del SRS en Word (`evidence/documentation/SRS_El_Rincon_del_Sazon.docx`) bajo normas APA 7 y Arial 12.
- **[0.1.0]** `docs(docs): adaptar documentación base del proyecto` (`docs/base-documental`) — Base documental (`README.md`, `CONTRIBUTING.md`, `docs/COMMITS.md` y `CHANGELOG.md`) y flujo de trabajo inicial para *El Rincón del Sazón* (React / Node.js / MySQL).
