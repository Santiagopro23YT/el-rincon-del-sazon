const path = require("node:path");
const dotenv = require("dotenv");

// Carga variables desde la raíz del proyecto o desde backend/.env en desarrollo local
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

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

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseNumber(process.env.PORT, 3000),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  jwt: {
    secret: process.env.JWT_SECRET || "desarrollo_local_cambiar_en_produccion_32chars",
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
  },
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: parseNumber(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || "sazon_user",
    password: process.env.DB_PASSWORD || "sazon_pass_local",
    database: process.env.DB_NAME || "el_rincon_del_sazon",
    ssl: parseBoolean(process.env.DB_SSL, false),
    poolLimit: parseNumber(process.env.DB_POOL_LIMIT, 10),
  },
};

module.exports = env;
