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

function isOriginAllowed(origin, allowedOrigins) {
  if (!origin) return true;
  if (allowedOrigins.includes("*")) return true;
  const clean = normalizeOrigin(origin);
  return allowedOrigins.some((pattern) => {
    const cleanPattern = normalizeOrigin(pattern);
    if (!cleanPattern) return false;
    if (cleanPattern === clean) return true;
    if (cleanPattern.includes("*")) {
      const escaped = cleanPattern
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, "[^/]+");
      return new RegExp(`^${escaped}$`, "i").test(clean);
    }
    return false;
  });
}

function buildCorsOptions(rawCorsOrigin = env.corsOrigin) {
  const allowedOrigins = String(rawCorsOrigin || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  if (allowedOrigins.includes("*")) {
    return { origin: true, credentials: true };
  }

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
