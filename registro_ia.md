# Registro de uso responsable de Inteligencia Artificial

Documentación transversal del uso de herramientas de Inteligencia Artificial durante el desarrollo del proyecto formativo **El Rincón del Sazón — Sistema de pedidos para restaurantes** (Proyecto #5, ADSO — Ficha 3407799, SENA CIES).

- **Aprendiz:** Samuel Santiago Ramirez Fierro
- **Repositorio:** [el-rincon-del-sazon](https://github.com/Santiagopro23YT/el-rincon-del-sazon)

## 1. Modelo, rol agéntico y herramientas integradas

| Componente | Configuración / Detalle | Rol en el proyecto |
|---|---|---|
| **Modelo de IA** | **Gemini 4 Neon** (modo de razonamiento **High**) | Operado como **agente autónomo** mediante Antigravity CLI, capaz de analizar archivos locales, planificar entregas, ejecutar scripts de generación/validación, gestionar Git/GitHub y verificar resultados visuales antes de publicar. |
| **MCP Penpot** | Conexión **Streamable HTTP** (`https://design.penpot.app/mcp/stream`) | Diseño directo dentro de Penpot: creación de proyecto y archivo, biblioteca local de 12 colores, 12 pantallas responsive (6 escritorio `1440×900` y 6 móvil `390×844`), flujos interactivos (`navigate-to`) y exportación visual (`export_shape`). |
| **MCP Computer Use** | **Ghosthand** (`computer-use` por stdio en Antigravity CLI) | Operación automatizada y supervisada de **Docker Desktop** y **Postman Desktop** para ejecutar peticiones reales contra la API local y capturar evidencias visuales en `evidences/tests/`. |
| **Pruebas E2E en navegador** | **Playwright CLI** (`playwright-cli` en Chromium headless) | Ejecución de flujos interactivos reales por rol, verificación de `0` errores de consola y captura exacta de vistas responsive en escritorio (`1440×900`) y móvil (`390×844`). |
| **Automatización documental** | Python (`python-docx`, `Pillow`, `pypdfium2`) + Microsoft Word | Construcción de documentos Word bajo normas APA 7 y Arial 12, actualización automática de tablas de contenido en Word e inspección visual página por página. |
| **Modelado de diagramas** | Generación y validación XML `.drawio` + `app.diagrams.net` | Diseño de MER, casos de uso y diagramas de clases sobre plantillas base suministradas por el aprendiz, con revisión y exportación manual a `.png`. |
| **Control de versiones** | Git + GitHub CLI (`gh`) | Ejecución supervisada del flujo de ramas y 3 Pull Requests (`<rama>` → `dev` → `qa` → `main`) bajo Conventional Commits. |
| **Despliegue Cloud** | **Vercel CLI (`68.9.0`)** + **TiDB Cloud Serverless** | Inicialización de base de datos MySQL gestionada sobre TLS 1.2 (`db:init`), despliegue de backend Express y frontend Vite en producción, diagnóstico y corrección de `Root Directory` en proyectos monorepo. |

## 2. Uso de IA durante la Semana 1 (Sprint 1 — Análisis y diseño)

| Entregable | Cómo se utilizó el agente de IA | Validación y ajustes del aprendiz |
|---|---|---|
| **Base documental y flujo Git** | Adaptación de `README.md`, `CONTRIBUTING.md`, `docs/COMMITS.md` y `CHANGELOG.md` al alcance del restaurante (React / Node.js / MySQL) conservando las reglas de commits y 3 PRs. | Revisión de cambios archivo por archivo y aprobación del flujo de publicación en GitHub. |
| **Documento SRS (Word APA 7)** | Redacción estructurada de planteamiento del problema, objetivos, alcance, 12 `RF`, 6 `RN`, 7 `RNF`, cronograma y referencias en `evidences/documentation/SRS_El_Rincon_del_Sazon.docx` con actualización automática de TOC en Word. | Definición de criterios (portada sin instructor, fecha 1 de diciembre de 2026, Arial 12, carpeta `evidences/documentation/`) y **ajustes manuales directos en las tablas del documento Word** validados por el aprendiz. |
| **Historias de Usuario y Product Backlog (Word APA 7)** | Estructuración de 5 épicas, Product Backlog priorizado (15 historias, 54 puntos) y criterios de aceptación *Dado/Cuando/Entonces* en `evidences/documentation/Historias_Usuario_y_Product_Backlog_El_Rincon_del_Sazon.docx`. | Elección de documento unificado, revisión del contenido y **ajustes manuales directos en las tablas** realizados y validados por el aprendiz. |
| **Modelo Entidad-Relación (MER)** | Diseño del archivo `MER.drawio` (7 entidades MySQL 8.0 normalizadas 1FN–3FN y 6 relaciones `1:N`) respetando la plantilla inicial del aprendiz. | Solicitud de retiro total de colores de relleno, exportación manual a `MER.png` desde `app.diagrams.net` y reorganización en `evidences/mer/draw/` y `evidences/mer/png/`. |
| **Diagramas de Casos de Uso (UML 2.5)** | Diseño iterativo de `CU-01` a `CU-05` sobre la plantilla `exampleCase.drawio` y las referencias proporcionadas, contrastando contra `RF-01`–`RF-12` sin ampliar el alcance. | Corrección de la primera propuesta exigiendo cumplimiento estricto de UML 2.5 (acciones específicas en lugar de casos genéricos, flujos alternativos en notas UML, uso estricto de `«include»`/`«extend»`), separación en `draw/` y `png/` y exportación manual a `.png`. |
| **Diagramas de Clases (UML 2.5 — POO y SOLID)** | Diseño de `DC-01` (modelo de dominio) y `DC-02`/`DC-03` (servicios y repositorios aplicando SRP, ISP y DIP) sin clases fuera del alcance. | Solicitud de limpieza de relleno oscuro en `exampleClass.drawio`, validación previa de `DC-01` antes de generar `DC-02` y `DC-03`, y exportación manual a `.png`. |
| **Prototipo de interfaces responsive (Penpot)** | Uso del **MCP de Penpot** por parte del agente para crear la identidad visual, construir 6 vistas PC (`1440×900`) y 6 vistas Móvil (`390×844`), conectar navegación interactiva e inspeccionar visualmente cada pantalla exportada. | Auditoría contra los requisitos de `recursos/`, solicitud de limpieza de códigos técnicos visibles (`RF/RN`), creación de enlace público compartido en Penpot, separación en `evidences/prototype/pc/` y `evidences/prototype/movil/` y paridad funcional completa 6×6 entre PC y móvil. |
| **Informe de Avance — Semana 1 (Word APA 7)** | Redacción integral del informe semanal con toda la evidencia visual y documental de la Semana 1, adjuntos de ubicación en repositorio y enlace final a GitHub en `evidences/reports/Samuel_Ramirez_Informe_Semana_1.docx`, con TOC actualizable e inspección visual página por página en PDF. | Definición de carpeta `evidences/reports/`, nomenclatura `Samuel_Ramirez_Informe_Semana_1.docx`, solicitud de eliminación de referencias/líneas decorativas, TOC nativa actualizable y **ajustes manuales finales en Word** validados por el aprendiz. |

## 3. Prompts principales utilizados en la Semana 1

A continuación se documentan los prompts más relevantes que guiaron el trabajo con el agente **Gemini 4 Neon (High)**:

1. **Contextualización inicial:** análisis de la carpeta de recursos (`datos_mios.txt`, `asignaciones.md`, `proyectos.txt`, `trabajo.txt`) y del estado del repositorio local/remoto para fijar alcance, ficha y entregables.
2. **Adaptación de documentación y flujo Git:** adaptación de `README.md`, `CONTRIBUTING.md`, `docs/COMMITS.md` y `CHANGELOG.md` al stack React / Node.js / MySQL preservando las reglas de Conventional Commits y los 3 PRs.
3. **Generación de SRS y Historias de Usuario en APA 7:** solicitud de documentos Word aplicando normas APA 7, portada estudiantil sin instructor, tabla de contenido automática y tipografía Arial 12.
4. **Diseño de MER sobre plantilla propia:** construcción de las 7 entidades y relaciones `1:N` directamente sobre `MER.drawio` sin colores de relleno para exportación manual desde `app.diagrams.net`.
5. **Estandarización UML 2.5 de Casos de Uso:** corrección de notación UML 2.5 (generalización entre actores, sustitución de casos genéricos por acciones específicas, errores documentados como flujos alternativos y contraste estricto con el SRS sin modificarlo).
6. **Diseño de Diagramas de Clases POO/SOLID:** validación paso a paso empezando por el modelo de dominio (`DC-01`) y luego la arquitectura de servicios y repositorios (`DC-02`, `DC-03`) sobre plantilla sin relleno.
7. **Configuración de Penpot MCP y prototipado responsive:** configuración del servidor MCP de Penpot en Antigravity CLI, diseño de las pantallas PC y móvil con paridad 6×6, navegación interactiva y separación en `evidences/prototype/pc/` y `evidences/prototype/movil/`.
8. **Informe de Avance de la Semana 1 (APA 7) y reorganización de evidencias:** renombrado de `evidence/` a `evidences/`, creación de `evidences/reports/Samuel_Ramirez_Informe_Semana_1.docx` con toda la evidencia visual y documental de la Semana 1, adjuntos de ubicación en el repositorio y enlace final a GitHub, validado visualmente en PDF.

## 4. Uso de IA durante la Semana 2 (Sprint 2 — Backend y base de datos)

| Entregable | Cómo se utilizó el agente de IA | Validación y ajustes del aprendiz |
|---|---|---|
| **Docker Compose y esquema MySQL (`sql/`)** | Diseño de `docker-compose.yml` (`mysql:8.0` + `node:22-alpine`), `backend/Dockerfile`, `sql/schema.sql` (7 tablas 3FN, `utf8mb4`) y `sql/seed.sql` (datos ficticios con hashes `bcrypt` reales). | Selección de **TiDB Cloud Serverless** como base de datos gestionada gratuita para producción en **Vercel** (tras verificar la descontinuación del plan gratuito MySQL en Aiven) y validación de imágenes Docker. |
| **Backend base Express y adaptador Vercel** | Creación de la arquitectura modular en `backend/src/` (`env`, `db` con soporte `DB_SSL` TLS 1.2, `AppError`, `errorHandler`, `health`) y adaptador Serverless `backend/api/index.js` + `backend/vercel.json`. | Aprobación del plan paso a paso, organización de `evidences/tests/` por módulos y revisión de las capturas de Docker Desktop y `/api/health`. |
| **Autenticación JWT, RBAC y usuarios (`HU-01`–`HU-03`)** | Implementación de `MySQLUsuarioRepository`, `AuthService`, `UsuarioService`, middlewares JWT/RBAC, pruebas `auth_usuarios.test.js` y capturas en `evidences/tests/02_auth_users/`. | Validación de respuestas `401` genérico, `403` por rol y desactivación lógica `RN-06` sin eliminación física. |
| **Menú: categorías, productos y disponibilidad (`HU-04`–`HU-06`)** | Implementación de repositorios, servicios, filtros (`?categoriaId=`, `?search=`, `?disponible=`), validación `precio > 0`, cambio rápido de disponibilidad y corrección `SET NAMES utf8mb4` detectada durante la inspección visual en Postman. | Revisión en vivo de acentos UTF-8 en MySQL Docker y evidencias en `evidences/tests/03_menu/`. |
| **Mesas y pedidos transaccionales (`HU-07`–`HU-08`)** | Implementación de `MySQLMesaRepository`, `MySQLPedidoRepository` con transacción SQL atómica (`FOR UPDATE`), bloqueo `RN-01`, cálculo de totales en servidor `RN-02` y ocupación automática `RN-05`. | Verificación de pruebas `16/16` y capturas en `evidences/tests/04_tables_orders/`. |
| **Edición/cancelación, cocina FIFO y reportes (`HU-09`–`HU-13`)** | Extensión de pedidos (`RN-03`, `RN-05`), `CocinaService` (tablero FIFO y máquina de estados `RN-04`) y `MySQLReporteRepository`/`ReporteService` exclusivos de Administrador preservando platos desactivados (`RN-06`). | Validación de pruebas `19/19`, ejecución en MySQL 8.0 real y capturas en `evidences/tests/05_kitchen_reports/`. |
| **Documentación API (Word APA 7) y Postman CLI** | Generación de `evidences/documentation/Documentacion_API_El_Rincon_del_Sazon.docx` (APA 7, Arial 12, TOC actualizable e inspección visual de las 12 páginas en PDF), `docs/API.md` y la colección `El_Rincon_del_Sazon.postman_collection.json` ejecutada al 100% con Postman CLI (`38/38` peticiones, `60/60` aserciones). | Solicitud explícita del aprendiz de entregar la documentación de la API en formato Word dentro de `evidences/documentation/` en coherencia con el SRS y las Historias de Usuario. |

## 5. Prompts principales utilizados en la Semana 2

1. **Planificación del Sprint 2 y estrategia cloud:** diseño por pasos de la Semana 2 combinando Docker Compose local (`mysql:8.0` + `node:22-alpine`), despliegue objetivo en Vercel y evaluación de TiDB Cloud Serverless vs. Aiven.
2. **Integración de MCP Computer Use y Postman CLI:** configuración del servidor MCP `computer-use` (Ghosthand) y definición de estrategia híbrida (Postman Desktop + capturas por módulo en `evidences/tests/` + ejecución integral final en Postman CLI).
3. **Implementación incremental por módulos (`v0.2.2` a `v0.2.8`):** ejecución controlada paso a paso en worktrees aislados desde `origin/dev`, con pruebas automatizadas (`node --test` + `supertest`), validación en Docker y promoción por 3 Pull Requests.
4. **Documentación formal de la API REST y cierre de Semana 2:** generación de `Documentacion_API_El_Rincon_del_Sazon.docx` en `evidences/documentation/` bajo normas APA 7 y Arial 12, colección Postman CLI ejecutable y cierre documental en `v0.3.0`.

## 6. Uso de IA durante la Semana 3 (Sprint 3 — Frontend e integración)

| Entregable | Cómo se utilizó el agente de IA | Validación y ajustes del aprendiz |
|---|---|---|
| **Base React 19, sistema visual cálido y Docker/Vercel (`v0.3.2`)** | Creación desde cero de `frontend/` (React 19, Vite 6, Tailwind CSS v4, React Router 7, Lucide Icons, Sonner), cliente HTTP (`src/api/client.js`), utilidades COP, `AppShell` responsive, `frontend/Dockerfile` multi-etapa con Nginx y `frontend/vercel.json`. | Decisión explícita del aprendiz de **construir el diseño desde cero** (sin replicar el prototipo de Penpot), elección del estilo *Editorial gastronómico cálido* y validación de capturas PC/móvil en `evidences/tests/06_frontend_base/`. |
| **Autenticación JWT, RBAC y gestión de usuarios (`v0.3.3`)** | Implementación de `AuthContext.jsx`, guardas `RequireAuth`/`RequireRoles` (pantalla `403`), `LoginPage.jsx` con accesos ficticios demo y redirección segura por rol, y `UsuariosPage.jsx` con CRUD completo y `RN-06`. | Verificación del redireccionamiento seguro entre sesiones en terminales compartidos y capturas en `evidences/tests/07_ui_auth_users/`. |
| **Gestión del menú y disponibilidad rápida (`v0.3.4`)** | Implementación de `menu.api.js` y `MenuPage.jsx` con filtros en tiempo real, interruptor rápido *Disponible/Agotado* (`HU-06`), modales CRUD para Administrador y vista solo lectura para Mesero/Cocinero. | Revisión de permisos diferenciados por perfil y evidencias en `evidences/tests/08_ui_menu/`. |
| **Salón de mesas y constructor de pedidos POS (`v0.3.5`)** | Implementación de `mesas.api.js`, `pedidos.api.js` y `MesasPedidosPage.jsx` con mapa interactivo de mesas, protección `RN-05`, bloqueo de productos agotados `RN-01`, cálculo en servidor `RN-02` y edición limitada a estado `pendiente` `RN-03`. | Validación interactiva del flujo Mesero en Docker Compose y capturas en `evidences/tests/09_ui_tables_orders/`. |
| **Tablero FIFO de cocina y reportes gerenciales (`v0.3.6`)** | Implementación de `cocina.api.js`, `reportes.api.js`, `CocinaPage.jsx` (Kanban-FIFO 3 columnas PC / pestañas móvil, auto-actualización 10s, transición secuencial `RN-04`) y `ReportesPage.jsx` (exclusivo Admin, `HU-12`/`HU-13`, etiqueta `Desactivado (RN-06)`). | Corrección de etiqueta de pestaña móvil (`Preparando`), ajuste de capturas móviles sin solapamiento de barra fija y validación del flujo completo Cocinero → Mesero → Admin en `evidences/tests/10_ui_kitchen_reports/`. |
| **Pruebas automatizadas e integración full-stack (`v0.3.7`)** | Retiro de `ModulePlaceholder.jsx`, suite unitaria `frontend/tests/unit.test.js` (`10/10`), suite de integración `frontend/tests/integration_e2e.test.js` (`6/6` contra Docker Compose), auditoría Playwright (`0` errores de consola) y verificación de build limpio para Vercel. | Confirmación de cobertura de `RN-01` a `RN-06`, build `vite build` limpio en `4.15 s` y evidencia integral en `evidences/tests/11_frontend_integration/`. |
| **Informe de Avance — Semana 3 (Word APA 7, `v0.4.0`)** | Generación de `evidences/reports/Samuel_Ramirez_Informe_Semana_3.docx` bajo normas APA 7 y Arial 12, TOC nativa actualizada vía Microsoft Word, 17 evidencias visuales PC/móvil y anexos clicables de GitHub, auditado página a página en PDF. | Verificación de paginación balanceada (19 páginas), cumplimiento APA 7 sin líneas decorativas y cierre formal de la Semana 3. |

## 7. Prompts principales utilizados en la Semana 3

1. **Planificación del Sprint 3 y rediseño desde cero:** solicitud de plan por pasos para el frontend React indicando expresamente no seguir el prototipo de Penpot y definir una identidad visual editorial gastronómica cálida desde cero.
2. **Construcción incremental por módulos (`v0.3.2` a `v0.3.6`):** ejecución controlada en worktrees aislados desde `origin/dev`, verificando cada módulo con Docker Compose y Playwright CLI en escritorio (`1440×900`) y móvil (`390×844`) antes de promover por 3 Pull Requests.
3. **Pruebas de integración full-stack y preparación Vercel (`v0.3.7`):** implementación de pruebas unitarias y E2E contra el stack completo, auditoría de cero errores en consola y validación de compilación limpia de producción.
4. **Cierre documental e Informe de Avance Semana 3 (`v0.4.0`):** actualización de `registro_ia.md`, `README.md` y `CHANGELOG.md`, junto con la generación y revisión visual en PDF de `Samuel_Ramirez_Informe_Semana_3.docx`.

## 8. Uso de IA durante la Semana 4 (Sprint 4 — Pruebas, despliegue MVP y cierre)

| Entregable | Cómo se utilizó el agente de IA | Validación y ajustes del aprendiz |
|---|---|---|
| **Regresión integral y auditoría de usabilidad (`v0.4.1`)** | Ejecución automatizada de las 3 capas (`19/19` backend, `38/38` Postman CLI / `60/60` aserciones, `10/10` unitarias frontend, `6/6` E2E) más auditoría Playwright CLI en `21` combinaciones ruta×viewport (`1440×900`, `768×1024`, `390×844`) y estrés UI móvil (`evidences/tests/12_usability_functional/`). | Revisión de capturas en tablet, móvil y escritorio confirmando `0` desbordamientos y detección de mejoras de accesibilidad y CORS. |
| **Pulido MVP y preparación cloud (`v0.4.2`)** | Corrección de `aria-pressed` y etiqueta desambiguada en `LoginPage.jsx`, habilitación de `trust proxy`, `GET /` y soporte CORS wildcard (`https://*.vercel.app`) en `backend/src/app.js` (+2 pruebas, `21/21`), y creación de `backend/scripts/init-cloud-db.js` (`db:init`). | Validación de las `21/21` pruebas backend, `10/10` unitarias frontend y compilación limpia `vite build` (`4.08 s`). |
| **Plan y Reporte de Pruebas APA 7 (`v0.4.3`)** | Generación de `evidences/documentation/Plan_y_Reporte_de_Pruebas_El_Rincon_del_Sazon.docx` (9 páginas auditadas en PDF, Arial 12, TOC nativa actualizada en Word, matriz `RF-01`–`RF-12` y `RN-01`–`RN-06` y 4 capturas de usabilidad). | Revisión visual página a página eliminando notas huérfanas y verificando trazabilidad total. |
| **Despliegue MVP en TiDB Cloud + Vercel (`v0.4.4`)** | Ejecución de `db:init` sobre TiDB Cloud Serverless (`7` tablas TLS 1.2), despliegue de `el-rincon-del-sazon-api` y `el-rincon-del-sazon` en Vercel, verificación en vivo con Playwright CLI (`Conectado (production)`, `0` errores) y captura de `evidences/tests/13_production_vercel/`. | Provisión de credenciales TiDB Cloud y sesión Vercel CLI por parte del aprendiz; solicitud de verificación adicional de Vercel que detectó y corrigió el ajuste de `Root Directory` (`backend` y `frontend`) para habilitar autodespliegue continuo desde GitHub. |
| **Guía de Sustentación y Cambios en Vivo (`v0.4.5`)** | Redacción de `docs/SUSTENTACION.md` con guion de demostración (6–8 min), tabla exacta de archivos para cambios en vivo (regla #7) y respuestas técnicas de la rúbrica. | Validación de coherencia con la arquitectura implementada y el MVP en producción. |
| **Cierre documental e Informe Semana 4 (`v1.0.0`)** | Actualización final de `docs/DESPLIEGUE.md`, `registro_ia.md`, `README.md` y `CHANGELOG.md` (`v1.0.0`), y generación de `evidences/reports/Samuel_Ramirez_Informe_Semana_4.docx` auditado en PDF incluyendo la corrección de `Root Directory` en Vercel. | Revisión final del informe y verificación del autodespliegue automático en verde en Vercel tras el cierre en `main`. |

## 9. Prompts principales utilizados en la Semana 4

1. **Planificación del Sprint 4:** organización en 6 pasos cubriendo pruebas funcionales/usabilidad, correcciones, reporte formal de pruebas, despliegue real en TiDB Cloud + Vercel, guía de sustentación y cierre `v1.0.0`.
2. **Pruebas integrales, pulido y reporte de calidad (`v0.4.1`–`v0.4.3`):** ejecución de regresión multi-capa, estrés de UI con datos extremos, ajustes de accesibilidad/CORS y generación de `Plan_y_Reporte_de_Pruebas_El_Rincon_del_Sazon.docx`.
3. **Despliegue real en TiDB Cloud + Vercel y diagnóstico de autodespliegue (`v0.4.4`):** inicialización SQL sobre TLS 1.2, publicación de backend y frontend vía Vercel CLI, verificación en vivo del estado de producción y corrección de `Root Directory` (`backend`/`frontend`) solicitada tras auditoría de estado.
4. **Guía de sustentación y cierre final del proyecto (`v0.4.5`–`v1.0.0`):** creación de `docs/SUSTENTACION.md`, actualización integral de documentación con el ajuste de Vercel y generación del informe final `Samuel_Ramirez_Informe_Semana_4.docx`.

## 10. Compromiso de uso responsable y dominio técnico

- Todo entregable generado con asistencia del agente fue revisado, validado y ajustado bajo el criterio del aprendiz antes de su publicación en `main`.
- Ningún token privado (claves de Penpot MCP, API keys de Postman CLI, credenciales de TiDB Cloud, tokens de Vercel o secretos `.env`) se almacena dentro del repositorio Git.
- En el prototipo, base de datos semilla, interfaz web, despliegue MVP y documentación se utilizan únicamente datos ficticios.
- El aprendiz comprende cada decisión de requisitos, modelado relacional, arquitectura UML, backend Express/MySQL, frontend React/Tailwind, despliegue en Vercel/TiDB Cloud y pruebas para sustentarla y realizar modificaciones en vivo.

## 11. Estado final del registro de IA por sprint

| Sprint | Estado del registro de IA |
|---|---|
| **Semana 1 — Análisis y diseño** | Documentado y completado. |
| **Semana 2 — Backend y base de datos** | Documentado y completado. |
| **Semana 3 — Frontend e integración** | Documentado y completado. |
| **Semana 4 — Pruebas y despliegue** | Documentado y completado. |
