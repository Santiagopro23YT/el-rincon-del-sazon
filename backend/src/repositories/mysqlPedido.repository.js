const { getPool } = require("../config/db");
const AppError = require("../errors/AppError");

function mapDetalleRow(row) {
  return {
    idDetallePedido: row.id_detalle_pedido,
    idPedido: row.id_pedido,
    idProducto: row.id_producto,
    producto: row.producto_nombre,
    cantidad: Number(row.cantidad),
    precioUnitario: Number(row.precio_unitario),
    subtotal: Number(row.subtotal),
    notas: row.notas,
  };
}

function mapPedidoRow(row, items = []) {
  if (!row) return null;
  return {
    idPedido: row.id_pedido,
    idUsuario: row.id_usuario,
    mesero: row.usuario_nombre,
    idMesa: row.id_mesa,
    mesaNumero: Number(row.mesa_numero),
    mesaEstado: row.mesa_estado,
    estado: row.estado,
    total: Number(row.total),
    observaciones: row.observaciones,
    creadoEn: row.creado_en,
    actualizadoEn: row.actualizado_en,
    items,
  };
}

const SELECT_PEDIDO_BASE = `
  SELECT p.id_pedido, p.id_usuario, u.nombre AS usuario_nombre,
         p.id_mesa, m.numero AS mesa_numero, m.estado AS mesa_estado,
         p.estado, p.total, p.observaciones, p.creado_en, p.actualizado_en
  FROM pedidos p
  INNER JOIN usuarios u ON u.id_usuario = p.id_usuario
  INNER JOIN mesas m ON m.id_mesa = p.id_mesa
`;

class MySQLPedidoRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async listarDetallesPorPedidos(pedidoIds) {
    if (!Array.isArray(pedidoIds) || pedidoIds.length === 0) {
      return new Map();
    }

    const placeholders = pedidoIds.map(() => "?").join(", ");
    const [rows] = await this.pool.execute(
      `SELECT dp.id_detalle_pedido, dp.id_pedido, dp.id_producto,
              pr.nombre AS producto_nombre, dp.cantidad,
              dp.precio_unitario, dp.subtotal, dp.notas
       FROM detalle_pedidos dp
       INNER JOIN productos pr ON pr.id_producto = dp.id_producto
       WHERE dp.id_pedido IN (${placeholders})
       ORDER BY dp.id_detalle_pedido ASC`,
      pedidoIds
    );

    const agrupados = new Map();
    for (const row of rows) {
      const detalle = mapDetalleRow(row);
      if (!agrupados.has(detalle.idPedido)) {
        agrupados.set(detalle.idPedido, []);
      }
      agrupados.get(detalle.idPedido).push(detalle);
    }
    return agrupados;
  }

  async listar({ estado = null, mesaId = null, usuarioId = null } = {}) {
    const conditions = [];
    const params = [];

    if (estado !== null && estado !== undefined) {
      conditions.push("p.estado = ?");
      params.push(estado);
    }

    if (mesaId !== null && mesaId !== undefined) {
      conditions.push("p.id_mesa = ?");
      params.push(mesaId);
    }

    if (usuarioId !== null && usuarioId !== undefined) {
      conditions.push("p.id_usuario = ?");
      params.push(usuarioId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await this.pool.execute(
      `${SELECT_PEDIDO_BASE}
       ${whereClause}
       ORDER BY p.creado_en DESC, p.id_pedido DESC`,
      params
    );

    if (rows.length === 0) {
      return [];
    }

    const detallesMap = await this.listarDetallesPorPedidos(rows.map((r) => r.id_pedido));
    return rows.map((row) => mapPedidoRow(row, detallesMap.get(row.id_pedido) || []));
  }

  // Tablero FIFO de cocina (HU-10): solo pedidos activos ordenados del más antiguo al más reciente
  async listarComandasCocina({ estado = null } = {}) {
    const params = [];
    let whereClause = "WHERE p.estado IN ('pendiente', 'en_preparacion', 'listo')";

    if (estado !== null && estado !== undefined) {
      whereClause = "WHERE p.estado = ?";
      params.push(estado);
    }

    const [rows] = await this.pool.execute(
      `${SELECT_PEDIDO_BASE}
       ${whereClause}
       ORDER BY p.creado_en ASC, p.id_pedido ASC`,
      params
    );

    if (rows.length === 0) {
      return [];
    }

    const detallesMap = await this.listarDetallesPorPedidos(rows.map((r) => r.id_pedido));
    return rows.map((row) => mapPedidoRow(row, detallesMap.get(row.id_pedido) || []));
  }

  async buscarPorId(idPedido) {
    const [rows] = await this.pool.execute(
      `${SELECT_PEDIDO_BASE}
       WHERE p.id_pedido = ?
       LIMIT 1`,
      [idPedido]
    );

    if (!rows[0]) return null;

    const detallesMap = await this.listarDetallesPorPedidos([rows[0].id_pedido]);
    return mapPedidoRow(rows[0], detallesMap.get(rows[0].id_pedido) || []);
  }

  async crearConTransaccion({ idUsuario, idMesa, observaciones = null, total, items }) {
    const conn = await this.pool.getConnection();
    let idPedido;

    try {
      await conn.beginTransaction();

      // Bloquea la fila de la mesa para garantizar consistencia concurrente (RN-05)
      const [mesaRows] = await conn.execute(
        `SELECT id_mesa, activa FROM mesas WHERE id_mesa = ? FOR UPDATE`,
        [idMesa]
      );
      if (!mesaRows[0]) {
        throw AppError.notFound("Mesa no encontrada");
      }
      if (!Boolean(mesaRows[0].activa)) {
        throw AppError.conflict("La mesa seleccionada se encuentra inactiva");
      }

      const [pedidoResult] = await conn.execute(
        `INSERT INTO pedidos (id_usuario, id_mesa, estado, total, observaciones)
         VALUES (?, ?, 'pendiente', ?, ?)`,
        [idUsuario, idMesa, total, observaciones]
      );
      idPedido = pedidoResult.insertId;

      for (const item of items) {
        await conn.execute(
          `INSERT INTO detalle_pedidos (id_pedido, id_producto, cantidad, precio_unitario, subtotal, notas)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            idPedido,
            item.idProducto,
            item.cantidad,
            item.precioUnitario,
            item.subtotal,
            item.notas || null,
          ]
        );
      }

      // RN-05: al registrar un pedido, la mesa pasa automáticamente a ocupada
      await conn.execute(
        `UPDATE mesas SET estado = 'ocupada' WHERE id_mesa = ?`,
        [idMesa]
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.buscarPorId(idPedido);
  }

  async actualizarConTransaccion(idPedido, { observaciones, total, items }) {
    const conn = await this.pool.getConnection();

    try {
      await conn.beginTransaction();

      const [rows] = await conn.execute(
        `SELECT id_pedido, estado FROM pedidos WHERE id_pedido = ? FOR UPDATE`,
        [idPedido]
      );
      if (!rows[0]) {
        throw AppError.notFound("Pedido no encontrado");
      }
      if (rows[0].estado !== "pendiente") {
        throw AppError.conflict("Solo se pueden modificar pedidos en estado pendiente");
      }

      if (items !== undefined) {
        await conn.execute(`DELETE FROM detalle_pedidos WHERE id_pedido = ?`, [idPedido]);

        for (const item of items) {
          await conn.execute(
            `INSERT INTO detalle_pedidos (id_pedido, id_producto, cantidad, precio_unitario, subtotal, notas)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              idPedido,
              item.idProducto,
              item.cantidad,
              item.precioUnitario,
              item.subtotal,
              item.notas || null,
            ]
          );
        }
      }

      const fields = [];
      const params = [];

      if (observaciones !== undefined) {
        fields.push("observaciones = ?");
        params.push(observaciones);
      }
      if (total !== undefined) {
        fields.push("total = ?");
        params.push(total);
      }

      if (fields.length > 0) {
        params.push(idPedido);
        await conn.execute(
          `UPDATE pedidos SET ${fields.join(", ")} WHERE id_pedido = ?`,
          params
        );
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.buscarPorId(idPedido);
  }

  async cambiarEstadoConTransaccion(
    idPedido,
    nuevoEstado,
    { liberarMesaSiSinActivos = false } = {}
  ) {
    const conn = await this.pool.getConnection();

    try {
      await conn.beginTransaction();

      const [rows] = await conn.execute(
        `SELECT id_pedido, id_mesa, estado FROM pedidos WHERE id_pedido = ? FOR UPDATE`,
        [idPedido]
      );
      if (!rows[0]) {
        throw AppError.notFound("Pedido no encontrado");
      }

      const idMesa = rows[0].id_mesa;

      await conn.execute(
        `UPDATE pedidos SET estado = ? WHERE id_pedido = ?`,
        [nuevoEstado, idPedido]
      );

      // RN-05: al entregar o cancelar el último pedido activo de una mesa, se libera automáticamente
      if (liberarMesaSiSinActivos) {
        await conn.execute(`SELECT id_mesa FROM mesas WHERE id_mesa = ? FOR UPDATE`, [idMesa]);
        const [activosRows] = await conn.execute(
          `SELECT COUNT(*) AS total
           FROM pedidos
           WHERE id_mesa = ?
             AND estado IN ('pendiente', 'en_preparacion', 'listo')`,
          [idMesa]
        );
        const restantes = Number(activosRows[0]?.total || 0);
        if (restantes === 0) {
          await conn.execute(
            `UPDATE mesas SET estado = 'disponible' WHERE id_mesa = ?`,
            [idMesa]
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    return this.buscarPorId(idPedido);
  }
}

module.exports = { MySQLPedidoRepository };
