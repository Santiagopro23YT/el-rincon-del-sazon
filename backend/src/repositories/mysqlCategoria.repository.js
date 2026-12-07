const { getPool } = require("../config/db");

function mapCategoriaRow(row) {
  if (!row) return null;
  return {
    idCategoria: row.id_categoria,
    nombre: row.nombre,
    descripcion: row.descripcion,
    activa: Boolean(row.activa),
    creadoEn: row.creado_en,
  };
}

class MySQLCategoriaRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async listar({ incluirInactivas = false } = {}) {
    const whereClause = incluirInactivas ? "" : "WHERE activa = TRUE";
    const [rows] = await this.pool.execute(
      `SELECT id_categoria, nombre, descripcion, activa, creado_en
       FROM categorias
       ${whereClause}
       ORDER BY id_categoria ASC`
    );
    return rows.map(mapCategoriaRow);
  }

  async buscarPorId(idCategoria) {
    const [rows] = await this.pool.execute(
      `SELECT id_categoria, nombre, descripcion, activa, creado_en
       FROM categorias
       WHERE id_categoria = ?
       LIMIT 1`,
      [idCategoria]
    );
    return mapCategoriaRow(rows[0]);
  }

  async buscarPorNombre(nombre) {
    const [rows] = await this.pool.execute(
      `SELECT id_categoria, nombre, descripcion, activa, creado_en
       FROM categorias
       WHERE LOWER(nombre) = LOWER(?)
       LIMIT 1`,
      [nombre]
    );
    return mapCategoriaRow(rows[0]);
  }

  async guardar({ nombre, descripcion = null }) {
    const [result] = await this.pool.execute(
      `INSERT INTO categorias (nombre, descripcion, activa)
       VALUES (?, ?, TRUE)`,
      [nombre, descripcion]
    );
    return this.buscarPorId(result.insertId);
  }

  async actualizar(idCategoria, { nombre, descripcion, activa }) {
    const fields = [];
    const params = [];

    if (nombre !== undefined) {
      fields.push("nombre = ?");
      params.push(nombre);
    }
    if (descripcion !== undefined) {
      fields.push("descripcion = ?");
      params.push(descripcion);
    }
    if (activa !== undefined) {
      fields.push("activa = ?");
      params.push(Boolean(activa));
    }

    if (fields.length === 0) {
      return this.buscarPorId(idCategoria);
    }

    params.push(idCategoria);
    await this.pool.execute(
      `UPDATE categorias SET ${fields.join(", ")} WHERE id_categoria = ?`,
      params
    );
    return this.buscarPorId(idCategoria);
  }

  async desactivar(idCategoria) {
    await this.pool.execute(
      `UPDATE categorias SET activa = FALSE WHERE id_categoria = ?`,
      [idCategoria]
    );
    return this.buscarPorId(idCategoria);
  }
}

module.exports = { MySQLCategoriaRepository };
