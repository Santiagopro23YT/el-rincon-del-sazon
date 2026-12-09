const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const env = require("./config/env");
const { createApiRouter } = require("./routes");
const notFound = require("./middlewares/notFound");
const { errorHandler } = require("./middlewares/errorHandler");

function normalizeOrigin(origin) {
  return String(origin || "")
    .trim()
    .replace(/\/+$/, "");
}

function parseAllowedOrigins(rawCorsOrigin = env.corsOrigin) {
  const entries = Array.isArray(rawCorsOrigin)
    ? rawCorsOrigin
    : String(rawCorsOrigin || "").split(",");

  const validOrigins = [];
  for (const raw of entries) {
    const clean = normalizeOrigin(raw);
    if (!clean || clean.includes("*")) {
      continue;
    }
    try {
      const parsed = new URL(clean);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        validOrigins.push(parsed.origin.toLowerCase());
      }
    } catch (_err) {
      // Ignora entradas mal formadas o comodines inseguros
    }
  }
  return Array.from(new Set(validOrigins));
}

function isOriginAllowed(origin, allowedOrigins) {
  if (!origin) return true;
  const strictList = parseAllowedOrigins(allowedOrigins);
  if (strictList.length === 0) return false;
  try {
    const normalizedRequestOrigin = new URL(normalizeOrigin(origin)).origin.toLowerCase();
    return strictList.includes(normalizedRequestOrigin);
  } catch (_err) {
    return false;
  }
}

function buildCorsOptions(rawCorsOrigin = env.corsOrigin) {
  const allowedOrigins = parseAllowedOrigins(rawCorsOrigin);

  return {
    origin(origin, callback) {
      // Permite peticiones sin cabecera Origin (Postman, curl, healthchecks internos)
      if (isOriginAllowed(origin, allowedOrigins)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  };
}

function createApp(options = {}) {
  const app = express();

  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors(buildCorsOptions(options.corsOrigin)));
  app.use(express.json({ limit: "1mb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "el-rincon-del-sazon-backend",
      health: "/api/health",
    });
  });

  app.use("/api", createApiRouter(options));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();

module.exports = app;
module.exports.createApp = createApp;
module.exports.isOriginAllowed = isOriginAllowed;
module.exports.parseAllowedOrigins = parseAllowedOrigins;
