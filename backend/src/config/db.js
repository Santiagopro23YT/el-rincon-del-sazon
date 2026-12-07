const mysql = require("mysql2/promise");
const env = require("./env");

let poolInstance = null;

function buildPoolConfig(dbConfig = env.db) {
  const config = {
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    waitForConnections: true,
    connectionLimit: dbConfig.poolLimit,
    maxIdle: dbConfig.poolLimit,
    idleTimeout: 60000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    decimalNumbers: true,
    charset: "utf8mb4",
  };

  // Requerido por TiDB Cloud Serverless y proveedores MySQL gestionados en producción
  if (dbConfig.ssl) {
    config.ssl = {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    };
  }

  return config;
}

function getPool() {
  if (!poolInstance) {
    poolInstance = mysql.createPool(buildPoolConfig());
  }
  return poolInstance;
}

async function checkDatabaseConnection() {
  const pool = getPool();
  const [rows] = await pool.query("SELECT 1 AS ok");
  return Array.isArray(rows) && rows.length > 0 && Number(rows[0].ok) === 1;
}

async function closePool() {
  if (poolInstance) {
    const current = poolInstance;
    poolInstance = null;
    await current.end();
  }
}

module.exports = {
  buildPoolConfig,
  getPool,
  checkDatabaseConnection,
  closePool,
};
