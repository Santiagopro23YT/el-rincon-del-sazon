const fs = require("node:fs");
const path = require("node:path");
const mysql = require("mysql2/promise");
const env = require("../src/config/env");

async function run() {
  const sqlDir = path.resolve(__dirname, "../../sql");
  const schemaSql = fs.readFileSync(path.join(sqlDir, "schema.sql"), "utf8");
  const seedSql = fs.readFileSync(path.join(sqlDir, "seed.sql"), "utf8");

  const connConfig = {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    charset: "utf8mb4",
  };

  if (env.db.ssl) {
    connConfig.ssl = {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    };
  }

  console.log(`Conectando a ${env.db.host}:${env.db.port} (SSL=${env.db.ssl})...`);
  const connection = await mysql.createConnection(connConfig);

  try {
    console.log("Ejecutando sql/schema.sql...");
    await connection.query(schemaSql);
    console.log("Ejecutando sql/seed.sql...");
    await connection.query(seedSql);

    const [tables] = await connection.query("SHOW TABLES");
    console.log(`Base de datos '${env.db.database}' inicializada (${tables.length} tablas).`);
  } finally {
    await connection.end();
  }
}

run().catch((err) => {
  console.error("Error inicializando la base de datos:", err.message);
  process.exit(1);
});
