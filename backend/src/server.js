const app = require("./app");
const env = require("./config/env");
const { closePool } = require("./config/db");

const server = app.listen(env.port, () => {
  console.log(`[backend] API REST escuchando en http://localhost:${env.port}/api (${env.nodeEnv})`);
});

async function shutdown(signal) {
  console.log(`[backend] Señal ${signal} recibida. Cerrando servidor y pool MySQL...`);
  server.close(async () => {
    try {
      await closePool();
    } finally {
      process.exit(0);
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
