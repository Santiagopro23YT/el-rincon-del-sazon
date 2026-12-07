const env = require("../config/env");
const { checkDatabaseConnection } = require("../config/db");

function createHealthController({ checkDb = checkDatabaseConnection } = {}) {
  return {
    async getHealth(_req, res) {
      const timestamp = new Date().toISOString();
      try {
        const connected = await checkDb();
        if (!connected) {
          return res.status(503).json({
            status: "degraded",
            service: "el-rincon-del-sazon-backend",
            database: "disconnected",
            environment: env.nodeEnv,
            timestamp,
          });
        }

        return res.status(200).json({
          status: "ok",
          service: "el-rincon-del-sazon-backend",
          database: "connected",
          environment: env.nodeEnv,
          timestamp,
        });
      } catch (_err) {
        return res.status(503).json({
          status: "error",
          service: "el-rincon-del-sazon-backend",
          database: "unavailable",
          environment: env.nodeEnv,
          timestamp,
        });
      }
    },
  };
}

module.exports = { createHealthController };
