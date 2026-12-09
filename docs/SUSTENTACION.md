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
| **1:00 – 2:30** | **Administrador** (`admin@elrincondelsazon.co`) | Iniciar sesión en `https://el-rincon-del-sazon.vercel.app` (login limpio sin cuentas demo, logo institucional y rail espresso), presentar **Resumen del turno** en vivo (ventas de hoy, ocupación, alertas en pase y agotados), módulo **Equipo** (badge *Sesión actual* y desactivación lógica) y **Menú** (interruptor accesible `Disponible/Agotado`). | `RF-01`–`RF-06`, `HU-01`–`HU-06`, `RN-06`. |
| **2:30 – 4:15** | **Mesero** (`mesero@elrincondelsazon.co`) | Mostrar que la navegación oculta Equipo/Reportes y probar URL `/usuarios` (pantalla humana de acceso restringido). En **Mesas y Pedidos**, seleccionar **Mesa 1** (panel sticky en PC o *bottom-sheet* en móvil), mostrar *Trucha a la Plancha* agotada y bloqueada, agregar platos haciendo clic sobre la tarjeta con stepper inline y enviar comanda. Editar la comanda en `pendiente`. | `RF-02`, `RF-07`–`RF-09`, `RN-01`, `RN-02`, `RN-03`, `RN-05`. |
| **4:15 – 5:30** | **Cocinero** (`cocinero@elrincondelsazon.co`) | En **Tablero de Cocina (KDS)**, mostrar la barra compacta (`Sinc. HH:mm:ss`, pausa automática en pestaña oculta), la comanda con posición local `Cola #1`, reloj monoespaciado con semáforo SLA (`<10m`, `10–19m` azafrán, `>=20m` carmesí), pulsar **Iniciar preparación** y luego **Marcar listo para servir**, evidenciando que el Cocinero no puede entregar. | `RF-10`, `RF-11`, `HU-10`, `HU-11`, `RN-04`. |
| **5:30 – 6:45** | **Mesero → Administrador** | Con **Mesero** confirmar entrega en Cocina o Salón (`Entregar`) verificando la liberación automática de **Mesa 1** (`disponible`). Con **Administrador** abrir **Reportes** mostrando ventas del día, resumen de cierre integrado, ticket promedio y ranking Top 5 (conservando histórico con etiqueta **Retirado de carta** por `RN-06`). | `RF-12`, `HU-12`, `HU-13`, `RN-05`, `RN-06`. |
| **6:45 – 8:00** | Calidad, Seguridad e IA | Mostrar resultados de pruebas (`29/29` backend incluyendo concurrencia y seguridad, `38/38` Postman CLI, `17/17` frontend, `0` errores Playwright), explicar revocación JWT en `revoked_tokens`, rate limit `429` y CORS estricto, y resumir `registro_ia.md`. | Rúbrica de pruebas (`15 pts`), seguridad y uso responsable de IA (`5 pts`). |

*Credenciales de producción: `admin@elrincondelsazon.co`, `mesero@elrincondelsazon.co` y `cocinero@elrincondelsazon.co` con contraseñas rotadas entregadas en privado (el repositorio no almacena contraseñas productivas).*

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
| **Verificar en vivo que el cambio no rompió nada** | Terminal local | `npm --prefix backend test` (`29/29`), `npm --prefix frontend test` (`10/10`), `npm --prefix frontend run build`. |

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

### 3. ¿Cómo se asegura la consistencia al crear, editar o cambiar el estado de un pedido?
`MySQLPedidoRepository` ejecuta **transacciones SQL atómicas (`BEGIN` / `COMMIT` / `ROLLBACK`)** con bloqueo pesimista `SELECT ... FOR UPDATE`:
- Al crear o editar un pedido, bloquea la mesa y las filas de `productos` + `categorias` en orden determinista (`ORDER BY id_producto ASC FOR UPDATE`), revalida `RN-01` y recalcula precios/totales (`RN-02`) directamente dentro de la transacción.
- Al avanzar de estado o cancelar (`cambiarEstadoConTransaccion`), bloquea la fila del pedido con `FOR UPDATE` y revalida `estadosActualesPermitidos` antes del `UPDATE ... WHERE estado = ?`, evitando condiciones de carrera concurrentes (TOCTOU) y liberando la mesa atómicamente (`RN-05`).

### 4. ¿Cómo funciona la seguridad JWT, RBAC, rate limiting y CORS?
- Las contraseñas se almacenan únicamente como hashes **bcrypt** (`bcryptjs`, 10 rondas), las claves productivas están rotadas fuera de Git y en `NODE_ENV=production` el servidor exige un `JWT_SECRET` obligatorio de al menos 32 caracteres.
- `POST /api/auth/login` rechaza credenciales inválidas o usuarios inactivos con un `401` genérico y aplica **limitación de intentos** (`5` fallos / `15` min → `429 Too Many Requests` con cabecera `Retry-After`).
- Cada JWT incluye un `jti` único; `POST /api/auth/logout` lo persiste en la tabla `revoked_tokens` (MySQL/TiDB Cloud), garantizando **revocación inmediata** (`401 Sesión revocada`) incluso entre instancias Serverless de Vercel.
- En cada petición protegida, `authenticateJWT` valida firma, revocación y estado activo, mientras `authorizeRoles` aplica RBAC (`403`). Además, **CORS** valida únicamente orígenes exactos permitidos en `CORS_ORIGIN`, rechazando comodines (`*` o `*.vercel.app`).

### 5. ¿Cómo se documentó y controló el uso responsable de Inteligencia Artificial?
Todo el proceso está trazado en `registro_ia.md`: se usó **Gemini 4 Neon (High)** como agente de apoyo junto a **Impeccable CLI** (auditoría de diseño y rediseño *"Comandero & Mesón"*), **Nano Banana** (logo institucional), **MCP Penpot** (`@penpot/mcp`, prototipo alineado de 14 vistas), **MCP Computer Use**, **Postman CLI** y **Playwright CLI**, pero cada entregable fue auditado, probado con suites automatizadas, revisado visualmente página por página en PDF/navegador y ajustado manualmente por el aprendiz antes de su promoción mediante 3 Pull Requests (`<rama>` → `dev` → `qa` → `main`).
