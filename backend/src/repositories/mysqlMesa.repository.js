const { getPool } = require("../config/db");

function mapMesaRow(row) {
  if (!row) return null;
  return {
    idMesa: row.id_mesa,
    numero: Number(row.numero),
    capacidad: Number(row.capacidad),
    estado: row.estado,
    activa: Boolean(row.activa),
    pedidosActivos: Number(row.pedidos_activos || 0),
    creadoEn: row.creado_en,
  };
}

const SELECT_MESA_BASE = `
  SELECT m.id_mesa, m.numero, m.capacidad, m.estado, m.activa, m.creado_en,
         (SELECT COUNT(*)
          FROM pedidos p
          WHERE p.id_mesa = m.id_mesa
            AND p.estado IN ('pendiente', 'en_preparacion', 'listo')) AS pedidos_activos
  FROM mesas m
`;

class MySQLMesaRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async listar({ estado = null, incluirInactivas = false } = {}) {
    const conditions = [];
    const params = [];

    if (!incluirInactivas) {
      conditions.push("m.activa = TRUE");
    }

    if (estado !== null && estado !== undefined) {
      conditions.push("m.estado = ?");
      params.push(estado);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await this.pool.execute(
      `${SELECT_MESA_BASE}
       ${whereClause}
       ORDER BY m.numero ASC`,
      params
    );

    return rows.map(mapMesaRow);
  }

  async buscarPorId(idMesa) {
    const [rows] = await this.pool.execute(
      `${SELECT_MESA_BASE}
       WHERE m.id_mesa = ?
       LIMIT 1`,
      [idMesa]
    );
    return mapMesaRow(rows[0]);
  }

  async buscarPorNumero(numero) {
    const [rows] = await this.pool.execute(
      `${SELECT_MESA_BASE}
       WHERE m.numero = ?
       LIMIT 1`,
      [numero]
    );
    return mapMesaRow(rows[0]);
  }

  async contarPedidosActivos(idMesa) {
    const [rows] = await this.pool.execute(
      `SELECT COUNT(*) AS total
       FROM pedidos
       WHERE id_mesa = ?
         AND estado IN ('pendiente', 'en_preparacion', 'listo')`,
      [idMesa]
    );
    return Number(rows[0]?.total || 0);
  }

  async guardar({ numero, capacidad, estado = "disponible" }) {
    const [result] = await this.pool.execute(
      `INSERT INTO mesas (numero, capacidad, estado, activa)
       VALUES (?, ?, ?, TRUE)`,
      [numero, capacidad, estado]
    );
    return this.buscarPorId(result.insertId);
  }

  async actualizar(idMesa, { numero, capacidad, estado, activa }) {
    const fields = [];
    const params = [];

    if (numero !== undefined) {
      fields.push("numero = ?");
      params.push(numero);
    }
    if (capacidad !== undefined) {
      fields.push("capacidad = ?");
      params.push(capacidad);
    }
    if (estado !== undefined) {
      fields.push("estado = ?");
      params.push(estado);
    }
    if (activa !== undefined) {
      fields.push("activa = ?");
      params.push(Boolean(activa));
    }

    if (fields.length === 0) {
      return this.buscarPorId(idMesa);
    }

    params.push(idMesa);
    await this.pool.execute(
      `UPDATE mesas SET ${fields.join(", ")} WHERE id_mesa = ?`,
      params
    );
    return this.buscarPorId(idMesa);
  }

  async actualizarEstado(idMesa, estado) {
    await this.pool.execute(
      `UPDATE mesas SET estado = ? WHERE id_mesa = ?`,
      [estado, idMesa]
    );
    return this.buscarPorId(idMesa);
  }

  async desactivar(idMesa) {
    await this.pool.execute(
      `UPDATE mesas SET activa = FALSE WHERE id_mesa = ?`,
      [idMesa]
    );
    return this.buscarPorId(idMesa);
  }
}

module.exports = { MySQLMesaRepository };
