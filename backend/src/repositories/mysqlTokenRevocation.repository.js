const { getPool } = require("../config/db");

function toMySQLDateTime(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return date.toISOString().slice(0, 19).replace("T", " ");
}

class MySQLTokenRevocationRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async revocar({ jti, idUsuario, expiraEn }) {
    if (!jti || !idUsuario || !expiraEn) return;
    await this.pool.execute(
      `INSERT IGNORE INTO revoked_tokens (jti, id_usuario, expira_en)
       VALUES (?, ?, ?)`,
      [jti, idUsuario, toMySQLDateTime(expiraEn)]
    );
    // Limpieza oportunista de tokens ya expirados para evitar crecimiento innecesario
    await this.pool.execute(`DELETE FROM revoked_tokens WHERE expira_en < UTC_TIMESTAMP()`);
  }

  async estaRevocado(jti) {
    if (!jti) return false;
    const [rows] = await this.pool.execute(
      `SELECT 1 AS revoked
       FROM revoked_tokens
       WHERE jti = ?
         AND expira_en >= UTC_TIMESTAMP()
       LIMIT 1`,
      [jti]
    );
    return rows.length > 0;
  }
}

class InMemoryTokenRevocationRepository {
  constructor() {
    this.revoked = new Map();
  }

  async revocar({ jti, expiraEn }) {
    if (!jti) return;
    const expMs = expiraEn ? new Date(expiraEn).getTime() : Date.now() + 8 * 60 * 60 * 1000;
    this.revoked.set(jti, expMs);
    const now = Date.now();
    for (const [key, expiresAt] of this.revoked.entries()) {
      if (expiresAt < now) this.revoked.delete(key);
    }
  }

  async estaRevocado(jti) {
    if (!jti) return false;
    const expMs = this.revoked.get(jti);
    if (!expMs) return false;
    if (expMs < Date.now()) {
      this.revoked.delete(jti);
      return false;
    }
    return true;
  }
}

module.exports = {
  MySQLTokenRevocationRepository,
  InMemoryTokenRevocationRepository,
};
