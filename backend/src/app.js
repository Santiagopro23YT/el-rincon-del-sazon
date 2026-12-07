const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const env = require("./config/env");
const { createApiRouter } = require("./routes");
const notFound = require("./middlewares/notFound");
const { errorHandler } = require("./middlewares/errorHandler");

function buildCorsOptions() {
  const allowedOrigins = env.corsOrigin
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (allowedOrigins.includes("*")) {
    return { origin: true, credentials: true };
  }

  return {
    origin(origin, callback) {
      // Permite peticiones sin cabecera Origin (Postman, curl, healthchecks internos)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  };
}

function createApp(options = {}) {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: "1mb" }));

  app.use("/api", createApiRouter(options));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = createApp();

module.exports = app;
module.exports.createApp = createApp;
