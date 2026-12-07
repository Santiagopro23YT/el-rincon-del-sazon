const { getPool } = require("../config/db");

function mapProductoRow(row) {
  if (!row) return null;
  return {
    idProducto: row.id_producto,
    idCategoria: row.id_categoria,
    categoria: row.categoria_nombre,
    categoriaActiva: Boolean(row.categoria_activa),
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: Number(row.precio),
    disponible: Boolean(row.disponible),
    activo: Boolean(row.activo),
    creadoEn: row.creado_en,
    actualizadoEn: row.actualizado_en,
  };
}

class MySQLProductoRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async listarPorFiltro({
    search = "",
    categoriaId = null,
    disponible = null,
    incluirInactivos = false,
  } = {}) {
    const conditions = [];
    const params = [];

    if (!incluirInactivos) {
      conditions.push("p.activo = TRUE");
      conditions.push("c.activa = TRUE");
    }

    if (categoriaId !== null && categoriaId !== undefined) {
      conditions.push("p.id_categoria = ?");
      params.push(categoriaId);
    }

    if (disponible !== null && disponible !== undefined) {
      conditions.push("p.disponible = ?");
      params.push(Boolean(disponible));
    }

    if (search) {
      conditions.push("(LOWER(p.nombre) LIKE LOWER(?) OR LOWER(COALESCE(p.descripcion, '')) LIKE LOWER(?))");
      const term = `%${search}%`;
      params.push(term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await this.pool.execute(
      `SELECT p.id_producto, p.id_categoria, c.nombre AS categoria_nombre, c.activa AS categoria_activa,
              p.nombre, p.descripcion, p.precio, p.disponible, p.activo,
              p.creado_en, p.actualizado_en
       FROM productos p
       INNER JOIN categorias c ON c.id_categoria = p.id_categoria
       ${whereClause}
       ORDER BY c.id_categoria ASC, p.nombre ASC`,
      params
    );

    return rows.map(mapProductoRow);
  }

  async buscarPorId(idProducto) {
    const [rows] = await this.pool.execute(
      `SELECT p.id_producto, p.id_categoria, c.nombre AS categoria_nombre, c.activa AS categoria_activa,
              p.nombre, p.descripcion, p.precio, p.disponible, p.activo,
              p.creado_en, p.actualizado_en
       FROM productos p
       INNER JOIN categorias c ON c.id_categoria = p.id_categoria
       WHERE p.id_producto = ?
       LIMIT 1`,
      [idProducto]
    );
    return mapProductoRow(rows[0]);
  }

  async guardar({ idCategoria, nombre, descripcion = null, precio, disponible = true }) {
    const [result] = await this.pool.execute(
      `INSERT INTO productos (id_categoria, nombre, descripcion, precio, disponible, activo)
       VALUES (?, ?, ?, ?, ?, TRUE)`,
      [idCategoria, nombre, descripcion, precio, Boolean(disponible)]
    );
    return this.buscarPorId(result.insertId);
  }

  async actualizar(idProducto, { idCategoria, nombre, descripcion, precio, disponible, activo }) {
    const fields = [];
    const params = [];

    if (idCategoria !== undefined) {
      fields.push("id_categoria = ?");
      params.push(idCategoria);
    }
    if (nombre !== undefined) {
      fields.push("nombre = ?");
      params.push(nombre);
    }
    if (descripcion !== undefined) {
      fields.push("descripcion = ?");
      params.push(descripcion);
    }
    if (precio !== undefined) {
      fields.push("precio = ?");
      params.push(precio);
    }
    if (disponible !== undefined) {
      fields.push("disponible = ?");
      params.push(Boolean(disponible));
    }
    if (activo !== undefined) {
      fields.push("activo = ?");
      params.push(Boolean(activo));
    }

    if (fields.length === 0) {
      return this.buscarPorId(idProducto);
    }

    params.push(idProducto);
    await this.pool.execute(
      `UPDATE productos SET ${fields.join(", ")} WHERE id_producto = ?`,
      params
    );
    return this.buscarPorId(idProducto);
  }

  async actualizarDisponibilidad(idProducto, disponible) {
    await this.pool.execute(
      `UPDATE productos SET disponible = ? WHERE id_producto = ?`,
      [Boolean(disponible), idProducto]
    );
    return this.buscarPorId(idProducto);
  }

  async desactivar(idProducto) {
    await this.pool.execute(
      `UPDATE productos SET activo = FALSE, disponible = FALSE WHERE id_producto = ?`,
      [idProducto]
    );
    return this.buscarPorId(idProducto);
  }
}

module.exports = { MySQLProductoRepository };
