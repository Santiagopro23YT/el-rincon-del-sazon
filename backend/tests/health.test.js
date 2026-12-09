const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const { createApp, isOriginAllowed, parseAllowedOrigins } = require("../src/app");
const { buildPoolConfig } = require("../src/config/db");
const { resolveJwtSecret, DEV_JWT_FALLBACK } = require("../src/config/env");
const { normalizeError } = require("../src/middlewares/errorHandler");
const AppError = require("../src/errors/AppError");

test("GET /api/health retorna 200 cuando MySQL responde correctamente", async () => {
  const app = createApp({ checkDb: async () => true });
  const res = await request(app).get("/api/health");

  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
  assert.equal(res.body.database, "connected");
  assert.equal(res.body.service, "el-rincon-del-sazon-backend");
  assert.ok(res.body.timestamp);
});

test("GET /api/health retorna 503 cuando la base de datos no está disponible", async () => {
  const app = createApp({
    checkDb: async () => {
      throw new Error("ECONNREFUSED");
    },
  });
  const res = await request(app).get("/api/health");

  assert.equal(res.status, 503);
  assert.equal(res.body.status, "error");
  assert.equal(res.body.database, "unavailable");
});

test("Rutas inexistentes retornan 404 con formato de error estándar", async () => {
  const app = createApp({ checkDb: async () => true });
  const res = await request(app).get("/api/ruta-inexistente");

  assert.equal(res.status, 404);
  assert.equal(res.body.status, "error");
  assert.equal(res.body.code, "NOT_FOUND");
});

test("JSON mal formado en el cuerpo retorna 400 BAD_REQUEST", async () => {
  const app = createApp({ checkDb: async () => true });
  const res = await request(app)
    .post("/api/health")
    .set("Content-Type", "application/json")
    .send('{"invalido":');

  assert.equal(res.status, 400);
  assert.equal(res.body.status, "error");
  assert.equal(res.body.code, "BAD_REQUEST");
});

test("normalizeError traduce errores de MySQL y AppError a códigos HTTP estándar", () => {
  const dup = normalizeError({ code: "ER_DUP_ENTRY" });
  assert.equal(dup.statusCode, 409);
  assert.equal(dup.code, "CONFLICT");

  const fk = normalizeError({ code: "ER_NO_REFERENCED_ROW_2" });
  assert.equal(fk.statusCode, 400);

  const jwtErr = normalizeError({ name: "TokenExpiredError" });
  assert.equal(jwtErr.statusCode, 401);

  const appErr = normalizeError(AppError.forbidden("Solo administrador"));
  assert.equal(appErr.statusCode, 403);
  assert.equal(appErr.message, "Solo administrador");
});

test("buildPoolConfig activa SSL TLS 1.2 para TiDB Cloud cuando ssl=true", () => {
  const cloudCfg = buildPoolConfig({
    host: "gateway01.us-east-1.prod.aws.tidbcloud.com",
    port: 4000,
    user: "demo.root",
    password: "secret",
    database: "el_rincon_del_sazon",
    ssl: true,
    poolLimit: 5,
  });

  assert.equal(cloudCfg.port, 4000);
  assert.equal(cloudCfg.connectionLimit, 5);
  assert.deepEqual(cloudCfg.ssl, {
    minVersion: "TLSv1.2",
    rejectUnauthorized: true,
  });

  const localCfg = buildPoolConfig({
    host: "mysql",
    port: 3306,
    user: "sazon_user",
    password: "sazon_pass_local",
    database: "el_rincon_del_sazon",
    ssl: false,
    poolLimit: 10,
  });

  assert.equal(localCfg.ssl, undefined);
});

test("GET / retorna estado de bienvenida del servicio para despliegues cloud", async () => {
  const app = createApp({ checkDb: async () => true });
  const res = await request(app).get("/");

  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
  assert.equal(res.body.health, "/api/health");
});

test("isOriginAllowed aplica lista blanca exacta y rechaza comodines inseguros (* y *.vercel.app)", () => {
  const allowed = [
    "http://localhost:5173/",
    "https://el-rincon-del-sazon.vercel.app/",
    "https://*.vercel.app",
    "*",
  ];

  assert.deepEqual(parseAllowedOrigins(allowed), [
    "http://localhost:5173",
    "https://el-rincon-del-sazon.vercel.app",
  ]);
  assert.equal(isOriginAllowed(undefined, allowed), true);
  assert.equal(isOriginAllowed("http://localhost:5173", allowed), true);
  assert.equal(isOriginAllowed("https://el-rincon-del-sazon.vercel.app", allowed), true);
  assert.equal(isOriginAllowed("https://atacante.vercel.app", allowed), false);
  assert.equal(isOriginAllowed("https://malicioso.ejemplo.com", allowed), false);
});

test("CORS HTTP solo emite Access-Control-Allow-Origin para orígenes explícitos permitidos", async () => {
  const app = createApp({
    checkDb: async () => true,
    corsOrigin: "https://el-rincon-del-sazon.vercel.app",
  });

  const allowedRes = await request(app)
    .get("/api/health")
    .set("Origin", "https://el-rincon-del-sazon.vercel.app");
  assert.equal(allowedRes.status, 200);
  assert.equal(
    allowedRes.headers["access-control-allow-origin"],
    "https://el-rincon-del-sazon.vercel.app"
  );

  const blockedRes = await request(app)
    .get("/api/health")
    .set("Origin", "https://sitio-externo.vercel.app");
  assert.equal(blockedRes.status, 200);
  assert.equal(blockedRes.headers["access-control-allow-origin"], undefined);
});

test("resolveJwtSecret exige secreto fuerte >= 32 caracteres en producción y rechaza valores por defecto", () => {
  assert.throws(() => resolveJwtSecret("", "production"), /obligatorio/i);
  assert.throws(() => resolveJwtSecret("secreto_corto_123", "production"), /al menos 32/i);
  assert.throws(() => resolveJwtSecret(DEV_JWT_FALLBACK, "production"), /valor por defecto/i);

  const strongSecret = "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6";
  assert.equal(resolveJwtSecret(strongSecret, "production"), strongSecret);
  assert.equal(resolveJwtSecret("", "development"), DEV_JWT_FALLBACK);
});
