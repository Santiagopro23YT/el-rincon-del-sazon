# El Rincón del Sazón — Sistema de pedidos para restaurantes

Proyecto formativo **#5** (Nivel Básico) del programa **Tecnólogo en Análisis y Desarrollo de Software (ADSO)** — SENA, Centro de la Industria, la Empresa y los Servicios (CIES).

- **Aprendiz:** Samuel Santiago Ramirez Fierro
- **Ficha:** 3407799
- **Repositorio:** [el-rincon-del-sazon](https://github.com/Santiagopro23YT/el-rincon-del-sazon)
- **MVP desplegado (Frontend Vercel):** [https://el-rincon-del-sazon.vercel.app](https://el-rincon-del-sazon.vercel.app)
- **API REST en producción (Vercel + TiDB Cloud):** [https://el-rincon-del-sazon-api.vercel.app/api/health](https://el-rincon-del-sazon-api.vercel.app/api/health)

## Descripción y alcance

Aplicación web para la gestión integral de pedidos en un restaurante, enfocada en el control de menú, mesas, toma de pedidos y seguimiento de estados de preparación en cocina. El proyecto se desarrolla bajo un enfoque Scrum de cuatro semanas con apoyo documentado de Inteligencia Artificial.

### Módulos principales

| Módulo | Alcance funcional |
|---|---|
| **Menú** | Gestión de categorías, platos/productos, precios y disponibilidad. |
| **Pedidos** | Registro de pedidos por mesa, detalle de ítems, totales y estados. |
| **Cocina** | Visualización de comandas activas y actualización de estados de preparación (`pendiente`, `en preparación`, `listo`, `entregado`). |
| **Administración** | Autenticación y roles de usuario, gestión de mesas y reportes básicos de operación. |

### Funcionalidades adicionales y valor agregado (más allá del alcance base)

Además de cumplir con el 100 % de los requisitos y entregables solicitados en el proyecto formativo, el aprendiz incorporó por iniciativa propia mejoras operativas, visuales y de seguridad propias de un entorno de producción real:

- **Resumen del Turno en vivo (`/`):** vista ejecutiva en tiempo real para el Administrador con ventas del día, ocupación de mesas, alertas inmediatas de pedidos listos en pase y control de platos agotados.
- **Tablero KDS con semáforo SLA en vivo:** temporizador monoespaciado por comanda (`<10 min` neutro, `10–19 min` azafrán, `>=20 min` carmesí), cola local por etapa y pausa automática del polling cuando la pestaña está oculta.
- **Sistema visual «Comandero & Mesón» e identidad propia:** auditoría heurística dual-agent (Impeccable `35/35` hallazgos resueltos), paleta semántica de 7 tintas, *bottom-sheet* móvil en salón, logo institucional (`logo.png` / `favicon.png`) y prototipo Penpot alineado 1:1 en 14 vistas.
- **Endurecimiento de seguridad e integridad transaccional (`v1.2.0`):** `JWT_SECRET` obligatorio (`>= 32` caracteres) y rotado en producción, CORS restringido por lista blanca exacta sin comodines, limitación de intentos de login (`429 Too Many Requests` + `Retry-After`), revocación persistente de sesiones JWT en tabla `revoked_tokens`, revalidación `FOR UPDATE` anti-TOCTOU dentro de las transacciones SQL de pedidos/estados y retiro de cuentas demo en producción.
- **Calidad automatizada y despliegue continuo:** suites multi-capa (`29/29` backend, `38/38` Postman CLI, `10/10` unitarias frontend, `7/7` E2E full-stack) y CI/CD en Vercel monorepo + TiDB Cloud Serverless sobre TLS 1.2.

## Stack tecnológico

- **Frontend:** React (interfaz responsive).
- **Backend:** Node.js (API REST con autenticación, autorización y CRUD).
- **Base de datos:** MySQL.
- **Herramientas de apoyo:** GitHub, Postman, Penpot y herramientas de IA con uso responsable documentado.

## Plan de trabajo (4 semanas — Scrum)

| Semana | Sprint | Entregables principales |
|---|---|---|
| **1** | Análisis y diseño | SRS, historias de usuario y Product Backlog, MER (MySQL), diagramas UML (casos de uso y clases) y prototipo de interfaces. |
| **2** | Backend y base de datos | Esquema MySQL, API REST en Node.js, autenticación/autorización, CRUD y documentación de endpoints. |
| **3** | Frontend e integración | Interfaces en React, integración con API REST, validaciones y pruebas de integración. |
| **4** | Pruebas y despliegue | Pruebas funcionales y de usabilidad, correcciones, despliegue (MVP), documentación de uso de IA y sustentación. |

## Documentación del repositorio

- **Informes semanales:**
  - [Informe de Avance — Semana 1](evidences/reports/Samuel_Ramirez_Informe_Semana_1.docx)
  - [Informe de Avance — Semana 2](evidences/reports/Samuel_Ramirez_Informe_Semana_2.docx)
  - [Informe de Avance — Semana 3](evidences/reports/Samuel_Ramirez_Informe_Semana_3.docx)
  - [Informe de Avance — Semana 4 y Cierre MVP](evidences/reports/Samuel_Ramirez_Informe_Semana_4.docx)
- [Especificación de Requisitos de Software (SRS)](evidences/documentation/SRS_El_Rincon_del_Sazon.docx)
- [Historias de Usuario y Product Backlog](evidences/documentation/Historias_Usuario_y_Product_Backlog_El_Rincon_del_Sazon.docx)
- [Documentación Técnica de la API REST (Word APA 7)](evidences/documentation/Documentacion_API_El_Rincon_del_Sazon.docx) · [Referencia rápida (Markdown)](docs/API.md)
- [Plan y Reporte de Pruebas Funcionales y de Usabilidad (Word APA 7)](evidences/documentation/Plan_y_Reporte_de_Pruebas_El_Rincon_del_Sazon.docx)
- [Guía de despliegue MVP (Vercel + TiDB Cloud + Docker)](docs/DESPLIEGUE.md)
- [Guía de sustentación y modificaciones en vivo](docs/SUSTENTACION.md)
- **Base de datos y contenedores:** [Esquema MySQL (`sql/schema.sql`)](sql/schema.sql) · [Datos semilla (`sql/seed.sql`)](sql/seed.sql) · [Docker Compose (`docker-compose.yml`)](docker-compose.yml) · [Plantilla de entorno (`.env.example`)](.env.example)
- [Modelo Entidad-Relación (MER — imagen)](evidences/mer/png/MER.png) · [Editable draw.io](evidences/mer/draw/MER.drawio)
- **Diagramas de casos de uso (UML 2.5):**
  - [CU-01 Autenticación y usuarios](evidences/useCases/png/CU01_Autenticacion_y_Usuarios.png) · [draw.io](evidences/useCases/draw/CU01_Autenticacion_y_Usuarios.drawio)
  - [CU-02 Gestión del menú](evidences/useCases/png/CU02_Gestion_del_Menu.png) · [draw.io](evidences/useCases/draw/CU02_Gestion_del_Menu.drawio)
  - [CU-03 Mesas y pedidos](evidences/useCases/png/CU03_Mesas_y_Pedidos.png) · [draw.io](evidences/useCases/draw/CU03_Mesas_y_Pedidos.drawio)
  - [CU-04 Tablero de cocina](evidences/useCases/png/CU04_Tablero_de_Cocina.png) · [draw.io](evidences/useCases/draw/CU04_Tablero_de_Cocina.drawio)
  - [CU-05 Reportes administrativos](evidences/useCases/png/CU05_Reportes_Administrativos.png) · [draw.io](evidences/useCases/draw/CU05_Reportes_Administrativos.drawio)
- **Diagramas de clases (UML 2.5 — POO y SOLID):**
  - [DC-01 Modelo de dominio](evidences/classDiagram/png/DC01_Modelo_de_Dominio.png) · [draw.io](evidences/classDiagram/draw/DC01_Modelo_de_Dominio.drawio)
  - [DC-02 Servicios y repositorios (Auth y Menú)](evidences/classDiagram/png/DC02_Servicios_Auth_y_Menu.png) · [draw.io](evidences/classDiagram/draw/DC02_Servicios_Auth_y_Menu.drawio)
  - [DC-03 Servicios y repositorios (Operación y Reportes)](evidences/classDiagram/png/DC03_Servicios_Pedidos_Cocina_y_Reportes.png) · [draw.io](evidences/classDiagram/draw/DC03_Servicios_Pedidos_Cocina_y_Reportes.drawio)
- **Prototipo de interfaces responsive (Penpot — 14 vistas *"Comandero & Mesón"*):** [Abrir prototipo interactivo en Penpot](https://design.penpot.app/?screen=viewer&file-id=5b5434ad-cdfe-80c3-8009-0eb488c847ee&page-id=5b5434ad-cdfe-80c3-8009-0eb488c847ef&section=interactions&index=0&share-id=c099aef3-88a1-437c-a861-42e45a203ad9)
  - **Versión PC (`1440×900`, 7 vistas):** [Login](evidences/prototype/pc/01_Inicio_de_Sesion.png) · [Resumen del Turno](evidences/prototype/pc/02_Resumen_del_Turno.png) · [Mesas y Pedidos](evidences/prototype/pc/03_Mesas_y_Pedidos.png) · [Cocina KDS](evidences/prototype/pc/04_Tablero_de_Cocina.png) · [Menú](evidences/prototype/pc/05_Gestion_del_Menu.png) · [Reportes](evidences/prototype/pc/06_Reportes_Administrativos.png) · [Equipo y Usuarios](evidences/prototype/pc/07_Equipo_y_Usuarios.png)
  - **Versión Móvil (`390×844`, 7 vistas):** [Login](evidences/prototype/movil/01_Inicio_de_Sesion_Movil.png) · [Resumen del Turno](evidences/prototype/movil/02_Resumen_del_Turno_Movil.png) · [Mesas y Pedidos](evidences/prototype/movil/03_Mesas_y_Pedidos_Movil.png) · [Cocina KDS](evidences/prototype/movil/04_Tablero_de_Cocina_Movil.png) · [Menú](evidences/prototype/movil/05_Gestion_del_Menu_Movil.png) · [Reportes](evidences/prototype/movil/06_Reportes_Administrativos_Movil.png) · [Equipo y Usuarios](evidences/prototype/movil/07_Equipo_y_Usuarios_Movil.png)
- **Evidencias de pruebas (`evidences/tests/`):**
  - **Docker y salud de API (`01_docker_health`):** [Contenedores Docker](evidences/tests/01_docker_health/01_docker_compose_servicios.png) · [GET /api/health (200)](evidences/tests/01_docker_health/02_postman_api_health_200.png) · [Ruta inexistente (404)](evidences/tests/01_docker_health/03_postman_ruta_404.png)
  - **Auth, RBAC y Usuarios (`02_auth_users`):** [Login Admin (200)](evidences/tests/02_auth_users/01_postman_login_admin_200.png) · [Sin token (401)](evidences/tests/02_auth_users/02_postman_usuarios_sin_token_401.png) · [Mesero RBAC (403)](evidences/tests/02_auth_users/03_postman_usuarios_mesero_403.png) · [Listar usuarios Admin (200)](evidences/tests/02_auth_users/04_postman_usuarios_admin_200.png)
  - **Menú: Categorías y Productos (`03_menu`):** [Filtro de platos (200)](evidences/tests/03_menu/01_postman_productos_filtro_200.png) · [Precio inválido (400)](evidences/tests/03_menu/02_postman_producto_precio_invalido_400.png) · [Disponibilidad rápida (200)](evidences/tests/03_menu/03_postman_producto_disponibilidad_200.png)
  - **Mesas y Pedidos (`04_tables_orders`):** [Listado de mesas (200)](evidences/tests/04_tables_orders/01_postman_mesas_listado_200.png) · [Registro transaccional de pedido (201)](evidences/tests/04_tables_orders/02_postman_pedido_creado_201.png) · [Bloqueo RN-01 producto agotado (409)](evidences/tests/04_tables_orders/03_postman_pedido_producto_agotado_409.png)
  - **Cocina y Reportes (`05_kitchen_reports`):** [Tablero FIFO cocina (200)](evidences/tests/05_kitchen_reports/01_postman_cocina_comandas_fifo_200.png) · [Salto de estado RN-04 (409)](evidences/tests/05_kitchen_reports/02_postman_estado_salto_invalido_409.png) · [Reporte de ventas (200)](evidences/tests/05_kitchen_reports/03_postman_reporte_ventas_admin_200.png) · [Platos más solicitados RN-06 (200)](evidences/tests/05_kitchen_reports/04_postman_reporte_platos_admin_200.png)
  - **Colección automatizada Postman CLI (`postman/`):** [El_Rincon_del_Sazon.postman_collection.json](evidences/tests/postman/El_Rincon_del_Sazon.postman_collection.json) (38 peticiones · 60/60 aserciones)
  - **Frontend Base (`06_frontend_base`):** [Vista escritorio 1440×900](evidences/tests/06_frontend_base/01_frontend_base_pc.png) · [Vista móvil 390×844](evidences/tests/06_frontend_base/02_frontend_base_movil.png)
  - **UI Auth y Usuarios (`07_ui_auth_users`):** [Login PC](evidences/tests/07_ui_auth_users/01_login_pc.png) · [Login móvil](evidences/tests/07_ui_auth_users/02_login_movil.png) · [Usuarios Admin PC](evidences/tests/07_ui_auth_users/03_usuarios_admin_pc.png) · [Usuarios Admin móvil](evidences/tests/07_ui_auth_users/04_usuarios_admin_movil.png)
  - **UI Gestión del Menú (`08_ui_menu`):** [Menú Admin PC](evidences/tests/08_ui_menu/01_menu_admin_pc.png) · [Menú Admin móvil](evidences/tests/08_ui_menu/02_menu_admin_movil.png) · [Carta Mesero solo lectura PC](evidences/tests/08_ui_menu/03_menu_mesero_pc.png)
  - **UI Mesas y Pedidos (`09_ui_tables_orders`):** [Constructor de comanda PC](evidences/tests/09_ui_tables_orders/01_constructor_comanda_pc.png) · [Salón y pedidos PC](evidences/tests/09_ui_tables_orders/02_mesas_pedidos_pc.png) · [Salón móvil](evidences/tests/09_ui_tables_orders/03_mesas_pedidos_movil.png)
  - **UI Cocina FIFO y Reportes (`10_ui_kitchen_reports`):** [Tablero FIFO Cocina PC](evidences/tests/10_ui_kitchen_reports/01_cocina_fifo_pc.png) · [Tablero FIFO Cocina móvil](evidences/tests/10_ui_kitchen_reports/02_cocina_fifo_movil.png) · [Reportes Admin PC](evidences/tests/10_ui_kitchen_reports/03_reportes_admin_pc.png) · [Reportes Admin móvil](evidences/tests/10_ui_kitchen_reports/04_reportes_admin_movil.png)
  - **Integración Frontend Full-Stack (`11_frontend_integration`):** [Panel de Inicio — 5 módulos activos PC](evidences/tests/11_frontend_integration/01_panel_inicio_modulos_activos_pc.png) · Suite `frontend/tests/` (`10/10` unitarias · `6/6` E2E full-stack · `0` errores de consola)
  - **Pruebas Funcionales y de Usabilidad (`12_usability_functional`):** [Vista Tablet 768×1024 Mesas](evidences/tests/12_usability_functional/01_usabilidad_tablet_768_mesas.png) · [Bloqueo RBAC 403 Mesero](evidences/tests/12_usability_functional/02_usabilidad_rbac_403_mesero.png) · [Validación rango de fechas Reportes](evidences/tests/12_usability_functional/03_usabilidad_validacion_fechas_reportes.png) · [Estrés UI móvil Menú](evidences/tests/12_usability_functional/04_usabilidad_stress_movil_menu.png)
  - **Despliegue MVP en Producción (`13_production_vercel`):** [Inicio conectado a Vercel + TiDB Cloud PC](evidences/tests/13_production_vercel/01_produccion_vercel_inicio_pc.png) · [Salón de Mesas en producción PC](evidences/tests/13_production_vercel/02_produccion_vercel_mesas_pc.png) · [Menú en producción móvil](evidences/tests/13_production_vercel/03_produccion_vercel_movil.png)
  - **Rediseño Visual "Comandero & Mesón" y Logo (`14_redesign_comandero_meson`):** [Login con logo PC](evidences/tests/14_redesign_comandero_meson/01_login_logo_pc.png) · [Resumen del Turno PC](evidences/tests/14_redesign_comandero_meson/02_resumen_turno_pc.png) · [Salón de Mesas PC](evidences/tests/14_redesign_comandero_meson/03_mesas_pedidos_pc.png) · [Cocina KDS con SLA PC](evidences/tests/14_redesign_comandero_meson/04_cocina_kds_sla_pc.png) · [Menú con interruptores PC](evidences/tests/14_redesign_comandero_meson/05_menu_switches_pc.png) · [Reportes y cierre PC](evidences/tests/14_redesign_comandero_meson/06_reportes_cierre_pc.png) · [Equipo y Usuarios PC](evidences/tests/14_redesign_comandero_meson/07_equipo_usuarios_pc.png) · [Mesas móvil + bottom-sheet](evidences/tests/14_redesign_comandero_meson/08_movil_mesas_bottomsheet.png) · [Menú móvil con header fijo al hacer scroll](evidences/tests/14_redesign_comandero_meson/09_movil_menu_scroll_header.png)
  - **Endurecimiento de Seguridad e Integridad `v1.2.0` (`15_security_hardening`):** [Login producción sin demos PC](evidences/tests/15_security_hardening/01_login_sin_demos_pc.png) · [Login producción sin demos móvil](evidences/tests/15_security_hardening/02_login_sin_demos_movil.png) · [Bloqueo fuerza bruta 429 en UI](evidences/tests/15_security_hardening/03_login_rate_limit_429_pc.png) · Suites `29/29` backend + `7/7` E2E full-stack
- [Registro de uso responsable de IA](registro_ia.md)
- [Guía de flujo de trabajo y Pull Requests](CONTRIBUTING.md)
- [Convenciones de commits](docs/COMMITS.md)
- [Historial de cambios](CHANGELOG.md)
