# Documentación de la API REST — El Rincón del Sazón

Referencia técnica rápida de la API REST del proyecto **El Rincón del Sazón** (ADSO — Ficha `3407799`). El entregable formal en formato Word bajo normas APA 7 y Arial 12 se encuentra en [`evidences/documentation/Documentacion_API_El_Rincon_del_Sazon.docx`](../evidences/documentation/Documentacion_API_El_Rincon_del_Sazon.docx).

## 1. Configuración y arranque

- **URL base local:** `http://localhost:3000/api`
- **Entorno local reproducible:** Docker Compose (`mysql:8.0` + `node:22-alpine`)
- **Despliegue objetivo:** Vercel Serverless (`backend/api/index.js` + `backend/vercel.json`) + TiDB Cloud Serverless (`DB_PORT=4000`, `DB_SSL=true`, TLS 1.2)

```bash
# Levantar MySQL 8.0 y backend Express
docker compose up -d --build

# Ejecutar pruebas automatizadas (29/29)
npm --prefix backend test

# Ejecutar colección completa con Postman CLI (38 peticiones / 60 aserciones)
postman collection run evidences/tests/postman/El_Rincon_del_Sazon.postman_collection.json
```

### Credenciales semilla ficticias para desarrollo local (`sql/seed.sql`)
Contraseña de prueba común (exclusiva para Docker local y pruebas automatizadas; en producción las claves están rotadas y no se exponen en el repositorio): `Sazon2026!`

| Rol | Correo | Estado |
|---|---|---|
| Administrador | `admin@elrincondelsazon.co` | Activo |
| Mesero | `mesero@elrincondelsazon.co` | Activo |
| Cocinero | `cocinero@elrincondelsazon.co` | Activo |
| Mesero (prueba 401) | `inactivo@elrincondelsazon.co` | Inactivo |

## 2. Autenticación y contrato de errores

Todas las rutas (excepto `GET /api/health` y `POST /api/auth/login`) requieren cabecera:

```http
Authorization: Bearer <token_jwt>
```

Formato unificado de errores HTTP (`400`, `401`, `403`, `404`, `409`, `429`, `500`, `503`):

```json
{
  "status": "error",
  "code": "CONFLICT",
  "message": "Descripción clara del error"
}
```

## 3. Endpoints por módulo

### Salud del servicio
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| `GET` | `/api/health` | Público | Verifica estado del backend y conexión a MySQL (`200` / `503`). |

### Autenticación y usuarios (`HU-01` a `HU-03`, `RN-06`)
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/login` | Público | Autentica credenciales y emite JWT con `jti` único sin `passwordHash` (`200` / `401`). Protegido con limitación de intentos (`5` fallos / `15` min → `429` con `Retry-After`). |
| `GET` | `/api/auth/me` | Todos | Retorna el perfil del usuario autenticado validando firma JWT y ausencia en `revoked_tokens` (`200` / `401`). |
| `POST` | `/api/auth/logout` | Todos | Revoca de forma persistente el `jti` del token en `revoked_tokens` impidiendo su reutilización (`200`). |
| `GET` | `/api/usuarios/roles` | Administrador | Lista roles operativos (`200`). |
| `GET` | `/api/usuarios` | Administrador | Lista usuarios (`?incluirInactivos=true`) (`200`). |
| `GET` | `/api/usuarios/:id` | Administrador | Obtiene usuario por ID (`200` / `404`). |
| `POST` | `/api/usuarios` | Administrador | Registra usuario con hash `bcrypt` y correo único (`201` / `409`). |
| `PUT` | `/api/usuarios/:id` | Administrador | Actualiza datos, rol o estado activo (`200` / `409`). |
| `PATCH` | `/api/usuarios/:id/desactivar` | Administrador | Desactivación lógica `RN-06` (`200`). |

### Menú: categorías y productos (`HU-04` a `HU-06`, `RN-01`, `RN-06`)
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| `GET` | `/api/categorias` | Todos | Lista categorías activas (`?incluirInactivas=true` solo Admin) (`200`). |
| `GET` | `/api/categorias/:id` | Todos | Consulta categoría por ID (`200` / `404`). |
| `POST` | `/api/categorias` | Administrador | Crea categoría única (`201` / `409`). |
| `PUT` | `/api/categorias/:id` | Administrador | Edita categoría (`200` / `409`). |
| `PATCH` | `/api/categorias/:id/desactivar` | Administrador | Desactivación lógica que oculta sus platos (`200`). |
| `GET` | `/api/productos` | Todos | Consulta catálogo con `?categoriaId=`, `?search=`, `?disponible=` (`200`). |
| `GET` | `/api/productos/:id` | Todos | Consulta plato por ID (`200` / `404`). |
| `POST` | `/api/productos` | Administrador | Crea plato exigiendo `precio > 0` y categoría activa (`201` / `400`). |
| `PUT` | `/api/productos/:id` | Administrador | Edita plato validando `precio > 0` (`200` / `400`). |
| `PATCH` | `/api/productos/:id/disponibilidad` | Administrador | Cambio rápido de disponibilidad (`{ "disponible": true/false }`) (`200`). |
| `PATCH` | `/api/productos/:id/desactivar` | Administrador | Desactivación lógica `RN-06` (`200`). |

### Mesas y pedidos (`HU-07` a `HU-09`, `RN-01`, `RN-02`, `RN-03`, `RN-05`)
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| `GET` | `/api/mesas` | Todos | Lista mesas con `pedidosActivos` y filtro `?estado=` (`200`). |
| `GET` | `/api/mesas/:id` | Todos | Consulta mesa por ID (`200` / `404`). |
| `POST` | `/api/mesas` | Administrador | Registra mesa con número único y capacidad `> 0` (`201` / `409`). |
| `PUT` | `/api/mesas/:id` | Administrador | Edita mesa protegiendo integridad con pedidos activos (`200` / `409`). |
| `PATCH` | `/api/mesas/:id/estado` | Admin, Mesero | Actualiza estado operativo; bloquea liberar mesa con activos `RN-05` (`200` / `409`). |
| `PATCH` | `/api/mesas/:id/desactivar` | Administrador | Desactiva lógicamente una mesa sin pedidos activos (`200` / `409`). |
| `GET` | `/api/pedidos` | Todos | Lista pedidos con ítems (`?estado=`, `?mesaId=`, `?usuarioId=`) (`200`). |
| `GET` | `/api/pedidos/:id` | Todos | Obtiene pedido completo con precios históricos (`200` / `404`). |
| `POST` | `/api/pedidos` | Admin, Mesero | Crea pedido en transacción SQL (`RN-01`, `RN-02`, `RN-05`) (`201` / `409`). |
| `PUT` | `/api/pedidos/:id` | Admin, Mesero | Edita solo si está `pendiente` y recalcula total `RN-03` (`200` / `409`). |
| `PATCH` | `/api/pedidos/:id/cancelar` | Admin, Mesero | Cancela (en cocina solo Admin) y libera mesa si no hay activos `RN-05` (`200` / `403` / `409`). |

### Cocina FIFO y reportes (`HU-10` a `HU-13`, `RN-04`, `RN-05`, `RN-06`)
| Método | Ruta | Roles | Descripción |
|---|---|---|---|
| `GET` | `/api/cocina/comandas` | Todos | Tablero FIFO de comandas activas (`pendiente`, `en_preparacion`, `listo`) (`200`). |
| `PATCH` | `/api/pedidos/:id/estado` | Cocinero, Mesero, Admin | Avanza secuencialmente `RN-04` (`pendiente → en_preparacion → listo → entregado`) y libera mesa al entregar `RN-05` (`200` / `403` / `409`). |
| `GET` | `/api/reportes/ventas` | Administrador | Resumen de ventas entregadas, ticket promedio, cancelados y serie por día (`?inicio=YYYY-MM-DD&fin=YYYY-MM-DD`) (`200` / `400` / `403`). |
| `GET` | `/api/reportes/platos-mas-solicitados` | Administrador | Ranking de platos más vendidos (`?inicio=&fin=&limit=`), preservando platos desactivados `RN-06` (`200` / `403`). |
