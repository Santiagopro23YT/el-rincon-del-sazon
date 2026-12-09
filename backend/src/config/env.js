const path = require("node:path");
const dotenv = require("dotenv");

// Carga variables desde la raíz del proyecto o desde backend/.env en desarrollo local
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const DEV_JWT_FALLBACK = "desarrollo_local_cambiar_en_produccion_32chars";
const MIN_JWT_SECRET_LENGTH = 32;
const FORBIDDEN_PROD_JWT_SECRETS = new Set([
  DEV_JWT_FALLBACK,
  "cambiar_por_secreto_seguro_minimo_32_caracteres",
  "secret",
  "jwt_secret",
  "changeme",
]);

function parseBoolean(value, defaultValue = false) {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }
  return ["true", "1", "yes", "on"].includes(String(value).trim().toLowerCase());
}

function parseNumber(value, defaultValue) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
}

function resolveJwtSecret(rawSecret, nodeEnv = "development") {
  const normalizedEnv = String(nodeEnv || "development").trim().toLowerCase();
  const cleanSecret = typeof rawSecret === "string" ? rawSecret.trim() : "";

  if (normalizedEnv === "production") {
    if (!cleanSecret) {
      throw new Error(
        "Configuración insegura: JWT_SECRET es obligatorio en producción"
      );
    }
    if (cleanSecret.length < MIN_JWT_SECRET_LENGTH) {
      throw new Error(
        `Configuración insegura: JWT_SECRET en producción debe tener al menos ${MIN_JWT_SECRET_LENGTH} caracteres`
      );
    }
    if (FORBIDDEN_PROD_JWT_SECRETS.has(cleanSecret)) {
      throw new Error(
        "Configuración insegura: JWT_SECRET en producción no puede usar un valor por defecto"
      );
    }
    return cleanSecret;
  }

  return cleanSecret || DEV_JWT_FALLBACK;
}

function buildEnv(source = process.env) {
  const nodeEnv = source.NODE_ENV || "development";
  return {
    nodeEnv,
    port: parseNumber(source.PORT, 3000),
    corsOrigin: source.CORS_ORIGIN || "http://localhost:5173",
    jwt: {
      secret: resolveJwtSecret(source.JWT_SECRET, nodeEnv),
      expiresIn: source.JWT_EXPIRES_IN || "8h",
    },
    loginRateLimit: {
      maxAttempts: parseNumber(source.LOGIN_RATE_LIMIT_MAX, 5),
      windowMs: parseNumber(source.LOGIN_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    },
    db: {
      host: source.DB_HOST || "127.0.0.1",
      port: parseNumber(source.DB_PORT, 3306),
      user: source.DB_USER || "sazon_user",
      password: source.DB_PASSWORD || "sazon_pass_local",
      database: source.DB_NAME || "el_rincon_del_sazon",
      ssl: parseBoolean(source.DB_SSL, false),
      poolLimit: parseNumber(source.DB_POOL_LIMIT, 10),
    },
  };
}

const env = buildEnv(process.env);

module.exports = env;
module.exports.buildEnv = buildEnv;
module.exports.resolveJwtSecret = resolveJwtSecret;
module.exports.DEV_JWT_FALLBACK = DEV_JWT_FALLBACK;
module.exports.MIN_JWT_SECRET_LENGTH = MIN_JWT_SECRET_LENGTH;
