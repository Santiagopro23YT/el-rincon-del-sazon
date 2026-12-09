# Guía de Despliegue — El Rincón del Sazón (MVP)

Arquitectura desplegada en producción gratuita para el Proyecto Formativo #5 (**ADSO — Ficha 3407799**, SENA CIES).

## 1. URLs públicas en producción

| Servicio | Plataforma | URL pública | Estado |
|---|---|---|---|
| **Aplicación Web (Frontend SPA)** | Vercel (Vite + React 19) | https://el-rincon-del-sazon.vercel.app | En línea (`200 OK`) |
| **API REST (Backend Serverless)** | Vercel (Node.js + Express) | https://el-rincon-del-sazon-api.vercel.app | En línea (`200 OK`) |
| **Salud de API + Base de Datos** | Vercel + TiDB Cloud | https://el-rincon-del-sazon-api.vercel.app/api/health | `database: connected` |
| **Base de Datos MySQL Gestionada** | TiDB Cloud Serverless (TLS 1.2) | `el_rincon_del_sazon` (`7` tablas 3FN) | Activa |

### Cuentas ficticias de demostración (datos semilla)

| Rol | Correo electrónico | Contraseña demo |
|---|---|---|
| **Administrador** | `admin@elrincondelsazon.co` | `Sazon2026!` |
| **Mesero** | `mesero@elrincondelsazon.co` | `Sazon2026!` |
| **Cocinero** | `cocinero@elrincondelsazon.co` | `Sazon2026!` |

## 2. Arquitectura cloud

```text
Navegador (PC / Tablet / Móvil)
  │ HTTPS
  ▼
Vercel — Frontend SPA (frontend/ · Vite + React 19 + vercel.json)
  │ HTTPS REST + Authorization Bearer JWT (VITE_API_URL)
  ▼
Vercel — Backend API Serverless (backend/api/index.js + Express)
  │ MySQL over TLS 1.2 (DB_SSL=true)
  ▼
TiDB Cloud Serverless — Base de datos MySQL compatible (el_rincon_del_sazon)
```

## 3. Variables de entorno requeridas (sin valores secretos)

### Proyecto Backend en Vercel (`Root Directory: backend`)

- `NODE_ENV=production`
- `DB_HOST=<host-tidb-cloud>`
- `DB_PORT=4000`
- `DB_USER=<usuario-tidb-cloud>`
- `DB_PASSWORD=<contrasena-tidb-cloud>`
- `DB_NAME=el_rincon_del_sazon`
- `DB_SSL=true`
- `DB_POOL_LIMIT=5`
- `JWT_SECRET=<clave-aleatoria-minimo-32-caracteres>`
- `JWT_EXPIRES_IN=8h`
- `CORS_ORIGIN=https://el-rincon-del-sazon.vercel.app,https://*.vercel.app`

### Proyecto Frontend en Vercel (`Root Directory: frontend`)

- `VITE_API_URL=https://el-rincon-del-sazon-api.vercel.app/api`

## 4. Inicialización de la base de datos en TiDB Cloud

Desde una terminal local con las variables `DB_*` configuradas (sin versionar secretos en Git):

```bash
npm --prefix backend ci
npm --prefix backend run db:init
```

El script `backend/scripts/init-cloud-db.js` ejecuta de forma idempotente `sql/schema.sql` y `sql/seed.sql` sobre TLS 1.2 creando las 7 tablas normalizadas y los datos ficticios de demostración.

## 5. Configuración de monorepo (`Root Directory`) para autodespliegue continuo

Debido a que el repositorio agrupa `backend/` y `frontend/` en un mismo repositorio GitHub (monorepo), al enlazar ambos proyectos con Vercel CLI la configuración inicial de Git dejó `Root Directory: .`, lo que ocasionaba fallos en los autodespliegues disparados desde GitHub (`Error: [BUILD_FAILED]`) aun cuando los despliegues manuales por CLI estaban activos.

Se diagnosticó mediante `vercel ls` y `vercel project inspect` y se corrigió asignando explícitamente el directorio raíz de cada proyecto en Vercel mediante la API de Vercel CLI:

```bash
vercel api /v9/projects/el-rincon-del-sazon-api -X PATCH -f rootDirectory=backend
vercel api /v9/projects/el-rincon-del-sazon -X PATCH -f rootDirectory=frontend
```

Con este ajuste, cada Pull Request integrado en `main` recompila y publica automáticamente ambos servicios sin intervención manual.

## 6. Ejecución local con Docker Compose

```bash
docker compose up -d --build
```

- Frontend local (Nginx SPA): `http://localhost:5173`
- Backend local (Express API): `http://localhost:3000/api/health`
- MySQL 8.0 local: puerto `3306`
