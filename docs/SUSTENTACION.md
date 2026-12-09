# Guía de Sustentación y Modificaciones en Vivo — El Rincón del Sazón

Material de apoyo para la sustentación final del Proyecto Formativo **#5 (ADSO — Ficha 3407799, SENA CIES)**, diseñado para cubrir los **10 puntos de sustentación y dominio técnico** y la **regla #7 de modificaciones en vivo al código**.

- **Aprendiz:** Samuel Santiago Ramirez Fierro
- **MVP en producción (Vercel):** https://el-rincon-del-sazon.vercel.app
- **API REST en producción (Vercel + TiDB Cloud):** https://el-rincon-del-sazon-api.vercel.app/api/health
- **Repositorio GitHub:** https://github.com/Santiagopro23YT/el-rincon-del-sazon

---

## 1. Guion de demostración en vivo (6 a 8 minutos)

| Tiempo | Rol / Vista | Qué mostrar en vivo | Reglas y requisitos demostrados |
|---|---|---|---|
| **0:00 – 1:00** | Arquitectura y Salud | Abrir `https://el-rincon-del-sazon-api.vercel.app/api/health` (`database: connected`, `environment: production`) y el repositorio con el historial de ramas/PRs. | Despliegue real Vercel + TiDB Cloud, Docker Compose y Git Flow (3 PRs). |
| **1:00 – 2:30** | **Administrador** (`admin@elrincondelsazon.co`) | Iniciar sesión en `https://el-rincon-del-sazon.vercel.app` (mostrando el logo institucional y el rail espresso), presentar **Resumen del turno** en vivo (ventas de hoy, ocupación, alertas en pase y agotados), módulo **Equipo** (usuario inactivo `Diego Ruiz`, badge *Sesión actual* y desactivación lógica) y **Menú** (interruptor accesible `Disponible/Agotado`). | `RF-01`–`RF-06`, `HU-01`–`HU-06`, `RN-06`. |
| **2:30 – 4:15** | **Mesero** (`mesero@elrincondelsazon.co`) | Mostrar que la navegación oculta Equipo/Reportes y probar URL `/usuarios` (pantalla humana de acceso restringido). En **Mesas y Pedidos**, seleccionar **Mesa 1** (panel sticky en PC o *bottom-sheet* en móvil), mostrar *Trucha a la Plancha* agotada y bloqueada, agregar platos haciendo clic sobre la tarjeta con stepper inline y enviar comanda. Editar la comanda en `pendiente`. | `RF-02`, `RF-07`–`RF-09`, `RN-01`, `RN-02`, `RN-03`, `RN-05`. |
| **4:15 – 5:30** | **Cocinero** (`cocinero@elrincondelsazon.co`) | En **Tablero de Cocina (KDS)**, mostrar la barra compacta (`Sinc. HH:mm:ss`, pausa automática en pestaña oculta), la comanda con posición local `Cola #1`, reloj monoespaciado con semáforo SLA (`<10m`, `10–19m` azafrán, `>=20m` carmesí), pulsar **Iniciar preparación** y luego **Marcar listo para servir**, evidenciando que el Cocinero no puede entregar. | `RF-10`, `RF-11`, `HU-10`, `HU-11`, `RN-04`. |
| **5:30 – 6:45** | **Mesero → Administrador** | Con **Mesero** confirmar entrega en Cocina o Salón (`Entregar`) verificando la liberación automática de **Mesa 1** (`disponible`). Con **Administrador** abrir **Reportes** mostrando ventas del día, resumen de cierre integrado, ticket promedio y ranking Top 5 (conservando histórico con etiqueta **Retirado de carta** por `RN-06`). | `RF-12`, `HU-12`, `HU-13`, `RN-05`, `RN-06`. |
| **6:45 – 8:00** | Calidad e IA | Mostrar resultados de pruebas (`21/21` backend, `38/38` Postman CLI, `16/16` frontend, `0` errores Playwright) y resumir `registro_ia.md`. | Rúbrica de pruebas (`15 pts`) y uso responsable de IA (`5 pts`). |

*Credenciales demo (clave `Sazon2026!`): `admin@elrincondelsazon.co`, `mesero@elrincondelsazon.co`, `cocinero@elrincondelsazon.co`.*

---

## 2. Mapa rápido para modificaciones en vivo (Regla #7)

Si el instructor solicita un cambio en vivo durante la sustentación, ubica el archivo exacto aquí:

| Cambio solicitado en vivo | Archivo(s) exactos | Qué modificar |
|---|---|---|
| **Cambiar intervalo de auto-actualización en Cocina** (p. ej. de 10s a 5s) | `frontend/src/pages/CocinaPage.jsx` | Constante `10000` en el `window.setInterval` del efecto de `autoRefresh` y texto del botón. |
| **Cambiar paleta de colores, tipografía o logo** | `frontend/src/index.css`, `frontend/index.html` y `frontend/public/logo.png` | Tokens `@theme` (*Comandero & Mesón*: `--color-rail`, `--color-canvas`, `--color-brand`, `--color-danger`, `--color-laurel`, `--color-saffron`, `--color-copper`, `--color-teal`, `--font-sans` `IBM Plex Sans`, `--font-mono` `IBM Plex Mono`). |
| **Cambiar tope de platos en ranking de Reportes** (p. ej. Top 5 en vez de Top 10) | `frontend/src/pages/ReportesPage.jsx` y `backend/src/services/reporte.service.js` | Parámetro `limit: 10` en `getPlatosMasSolicitadosRequest` y validación de rango `1..100` en backend. |
| **Agregar o ajustar una validación de producto/precio** | `backend/src/services/producto.service.js` y `frontend/src/pages/MenuPage.jsx` | Regla `precio > 0` / longitud de nombre en `validateProductPayload` y el modal del formulario. |
| **Cambiar permisos RBAC de un módulo o endpoint** | `backend/src/routes/*.routes.js` y `frontend/src/App.jsx` + `AppShell.jsx` | Arreglo de roles en `authorizeRoles(...)` (backend) y `RequireRoles roles={[...]}` (frontend). |
| **Agregar un estado o nota adicional a una comanda** | `sql/schema.sql`, `backend/src/repositories/mysql/MySQLPedidoRepository.js` y `frontend/src/pages/MesasPedidosPage.jsx` | Columna/campo en transacción de creación/edición y campo de entrada del constructor POS. |
| **Cambiar tiempo de expiración del JWT** | `.env` / Variables de entorno en Vercel (`JWT_EXPIRES_IN`) y `backend/src/config/env.js` | Valor por defecto `"8h"` (p. ej. `"4h"` o `"12h"`). |
| **Verificar en vivo que el cambio no rompió nada** | Terminal local | `npm --prefix backend test` (`21/21`), `npm --prefix frontend test` (`10/10`), `npm --prefix frontend run build`. |

---

## 3. Preguntas técnicas frecuentes de la rúbrica

### 1. ¿Cómo se estructuró el backend aplicando POO y principios SOLID?
Se implementó una arquitectura en capas (`routes` → `controllers` → `services` → `repositories`):
- **SRP (Responsabilidad Única):** los controladores solo traducen HTTP, los servicios encapsulan reglas de negocio (`RN-01`–`RN-06`) y los repositorios ejecutan exclusivamente SQL parametrizado.
- **DIP (Inversión de Dependencias):** los servicios reciben el repositorio por inyección en el constructor (`new PedidoService(pedidoRepo, mesaRepo)`), lo que permite probar las 21 pruebas unitarias del backend sin depender de una instancia MySQL externa.
- **ISP (Segregación de Interfaces):** cada módulo (`Usuario`, `Categoria`, `Producto`, `Mesa`, `Pedido`, `Reporte`) expone únicamente los métodos requeridos por su dominio.

### 2. ¿Cómo garantiza la base de datos la integridad histórica (`RN-02` y `RN-06`)?
- El MER cumple **3FN** con `7` tablas (`roles`, `usuarios`, `mesas`, `categorias`, `productos`, `pedidos`, `detalle_pedidos`).
- **`RN-02`:** `detalle_pedidos` guarda `precio_unitario` y `subtotal` calculados en el servidor al momento del pedido; si mañana sube el precio de un plato en `productos`, las ventas históricas permanecen intactas.
- **`RN-06`:** usuarios, categorías y productos nunca se eliminan físicamente (`ON DELETE RESTRICT` + columna booleana `activo`/`activa`); así, los reportes gerenciales siguen mostrando platos desactivados marcados en interfaz con la etiqueta **`Retirado de carta`** (respaldada en base de datos por `RN-06`).

### 3. ¿Cómo se asegura la consistencia al crear un pedido y ocupar una mesa?
`MySQLPedidoRepository.createWithDetails` abre una **transacción SQL atómica (`BEGIN` / `COMMIT` / `ROLLBACK`)**, bloquea la fila de la mesa y verifica los productos con `SELECT ... FOR UPDATE`, valida `RN-01`, inserta el pedido y sus detalles con los precios vigentes (`RN-02`) y actualiza la mesa a `ocupada` (`RN-05`). Si cualquier paso falla, se ejecuta `ROLLBACK` sin dejar datos huérfanos.

### 4. ¿Cómo funciona la seguridad JWT y RBAC?
- Las contraseñas se almacenan únicamente como hashes **bcrypt** (`bcryptjs`, 10 rondas) y nunca se devuelven en JSON.
- `POST /api/auth/login` rechaza credenciales inválidas o usuarios inactivos con un `401 Unauthorized` genérico para no filtrar cuentas existentes.
- En cada petición protegida, `authenticateJwt` verifica la firma y vigencia del token y `authorizeRoles` aplica la matriz de permisos (`403 Forbidden`). En el frontend, `RequireAuth` y `RequireRoles` replican el control visual y protegen contra redirecciones cruzadas en terminales compartidos.

### 5. ¿Cómo se documentó y controló el uso responsable de Inteligencia Artificial?
Todo el proceso está trazado en `registro_ia.md`: se usó **Gemini 4 Neon (High)** como agente de apoyo junto a **Impeccable CLI** (auditoría de diseño y rediseño *"Comandero & Mesón"*), **Nano Banana** (logo institucional), **MCP Penpot** (`@penpot/mcp`, prototipo alineado de 14 vistas), **MCP Computer Use**, **Postman CLI** y **Playwright CLI**, pero cada entregable fue auditado, probado con suites automatizadas, revisado visualmente página por página en PDF/navegador y ajustado manualmente por el aprendiz antes de su promoción mediante 3 Pull Requests (`<rama>` → `dev` → `qa` → `main`).
