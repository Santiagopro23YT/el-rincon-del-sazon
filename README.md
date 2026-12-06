# El Rincón del Sazón — Sistema de pedidos para restaurantes

Proyecto formativo **#5** (Nivel Básico) del programa **Tecnólogo en Análisis y Desarrollo de Software (ADSO)** — SENA, Centro de la Industria, la Empresa y los Servicios (CIES).

- **Aprendiz:** Samuel Santiago Ramirez Fierro
- **Ficha:** 3407799
- **Repositorio:** [el-rincon-del-sazon](https://github.com/Santiagopro23YT/el-rincon-del-sazon)

## Descripción y alcance

Aplicación web para la gestión integral de pedidos en un restaurante, enfocada en el control de menú, mesas, toma de pedidos y seguimiento de estados de preparación en cocina. El proyecto se desarrolla bajo un enfoque Scrum de cuatro semanas con apoyo documentado de Inteligencia Artificial.

### Módulos principales

| Módulo | Alcance funcional |
|---|---|
| **Menú** | Gestión de categorías, platos/productos, precios y disponibilidad. |
| **Pedidos** | Registro de pedidos por mesa, detalle de ítems, totales y estados. |
| **Cocina** | Visualización de comandas activas y actualización de estados de preparación (`pendiente`, `en preparación`, `listo`, `entregado`). |
| **Administración** | Autenticación y roles de usuario, gestión de mesas y reportes básicos de operación. |

## Stack tecnológico

- **Frontend:** React (interfaz responsive).
- **Backend:** Node.js (API REST con autenticación, autorización y CRUD).
- **Base de datos:** MySQL.
- **Herramientas de apoyo:** GitHub, Postman, Figma y herramientas de IA con uso responsable documentado.

## Plan de trabajo (4 semanas — Scrum)

| Semana | Sprint | Entregables principales |
|---|---|---|
| **1** | Análisis y diseño | SRS, historias de usuario y Product Backlog, MER (MySQL), diagramas UML (casos de uso y clases) y prototipo de interfaces. |
| **2** | Backend y base de datos | Esquema MySQL, API REST en Node.js, autenticación/autorización, CRUD y documentación de endpoints. |
| **3** | Frontend e integración | Interfaces en React, integración con API REST, validaciones y pruebas de integración. |
| **4** | Pruebas y despliegue | Pruebas funcionales y de usabilidad, correcciones, despliegue (MVP), documentación de uso de IA y sustentación. |

## Documentación del repositorio

- [Especificación de Requisitos de Software (SRS)](evidence/documentation/SRS_El_Rincon_del_Sazon.docx)
- [Historias de Usuario y Product Backlog](evidence/documentation/Historias_Usuario_y_Product_Backlog_El_Rincon_del_Sazon.docx)
- [Modelo Entidad-Relación (MER — imagen)](evidence/mer/png/MER.png) · [Editable draw.io](evidence/mer/draw/MER.drawio)
- **Diagramas de casos de uso (UML 2.5):**
  - [CU-01 Autenticación y usuarios](evidence/useCases/png/CU01_Autenticacion_y_Usuarios.png) · [draw.io](evidence/useCases/draw/CU01_Autenticacion_y_Usuarios.drawio)
  - [CU-02 Gestión del menú](evidence/useCases/png/CU02_Gestion_del_Menu.png) · [draw.io](evidence/useCases/draw/CU02_Gestion_del_Menu.drawio)
  - [CU-03 Mesas y pedidos](evidence/useCases/png/CU03_Mesas_y_Pedidos.png) · [draw.io](evidence/useCases/draw/CU03_Mesas_y_Pedidos.drawio)
  - [CU-04 Tablero de cocina](evidence/useCases/png/CU04_Tablero_de_Cocina.png) · [draw.io](evidence/useCases/draw/CU04_Tablero_de_Cocina.drawio)
  - [CU-05 Reportes administrativos](evidence/useCases/png/CU05_Reportes_Administrativos.png) · [draw.io](evidence/useCases/draw/CU05_Reportes_Administrativos.drawio)
- **Diagramas de clases (UML 2.5 — POO y SOLID):**
  - [DC-01 Modelo de dominio](evidence/classDiagram/png/DC01_Modelo_de_Dominio.png) · [draw.io](evidence/classDiagram/draw/DC01_Modelo_de_Dominio.drawio)
  - [DC-02 Servicios y repositorios (Auth y Menú)](evidence/classDiagram/png/DC02_Servicios_Auth_y_Menu.png) · [draw.io](evidence/classDiagram/draw/DC02_Servicios_Auth_y_Menu.drawio)
  - [DC-03 Servicios y repositorios (Operación y Reportes)](evidence/classDiagram/png/DC03_Servicios_Pedidos_Cocina_y_Reportes.png) · [draw.io](evidence/classDiagram/draw/DC03_Servicios_Pedidos_Cocina_y_Reportes.drawio)
- [Guía de flujo de trabajo y Pull Requests](CONTRIBUTING.md)
- [Convenciones de commits](docs/COMMITS.md)
- [Historial de cambios](CHANGELOG.md)
