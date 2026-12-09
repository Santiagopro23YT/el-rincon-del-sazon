const { getPool } = require("../config/db");

function buildDateRangeFilter(inicio, fin, column = "p.creado_en") {
  const conditions = [];
  const params = [];

  if (inicio) {
    conditions.push(`${column} >= CONCAT(?, ' 00:00:00')`);
    params.push(inicio);
  }
  if (fin) {
    conditions.push(`${column} <= CONCAT(?, ' 23:59:59')`);
    params.push(fin);
  }

  return { conditions, params };
}

class MySQLReporteRepository {
  constructor(poolProvider = getPool) {
    this.poolProvider = poolProvider;
  }

  get pool() {
    return typeof this.poolProvider === "function" ? this.poolProvider() : this.poolProvider;
  }

  async obtenerResumenVentas({ inicio = null, fin = null } = {}) {
    const { conditions, params } = buildDateRangeFilter(inicio, fin);
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [resumenRows] = await this.pool.execute(
      `SELECT
         COALESCE(SUM(CASE WHEN p.estado = 'entregado' THEN p.total ELSE 0 END), 0) AS total_ventas,
         COALESCE(SUM(CASE WHEN p.estado = 'entregado' THEN 1 ELSE 0 END), 0) AS cantidad_entregados,
         COALESCE(SUM(CASE WHEN p.estado = 'cancelado' THEN 1 ELSE 0 END), 0) AS cantidad_cancelados
       FROM pedidos p
       ${whereClause}`,
      params
    );

    const resumenRow = resumenRows[0] || {};
    const totalVentas = Number(Number(resumenRow.total_ventas || 0).toFixed(2));
    const cantidadPedidosEntregados = Number(resumenRow.cantidad_entregados || 0);
    const pedidosCancelados = Number(resumenRow.cantidad_cancelados || 0);
    const ticketPromedio =
      cantidadPedidosEntregados > 0
        ? Number((totalVentas / cantidadPedidosEntregados).toFixed(2))
        : 0;

    const entregadoConditions = ["p.estado = 'entregado'", ...conditions];
    const [diarioRows] = await this.pool.execute(
      `SELECT
         DATE_FORMAT(p.creado_en, '%Y-%m-%d') AS fecha,
         COUNT(*) AS cantidad_pedidos,
         COALESCE(SUM(p.total), 0) AS total_ventas
       FROM pedidos p
       WHERE ${entregadoConditions.join(" AND ")}
       GROUP BY DATE_FORMAT(p.creado_en, '%Y-%m-%d')
       ORDER BY fecha ASC`,
      params
    );

    return {
      rango: { inicio, fin },
      resumen: {
        totalVentas,
        cantidadPedidosEntregados,
        ticketPromedio,
        pedidosCancelados,
      },
      ventasPorDia: diarioRows.map((row) => ({
        fecha: row.fecha,
        cantidadPedidos: Number(row.cantidad_pedidos),
        totalVentas: Number(Number(row.total_ventas).toFixed(2)),
      })),
    };
  }

  // HU-13 & RN-06: conserva en el ranking platos y categorías desactivados lógicamente
  async obtenerPlatosMasSolicitados({ inicio = null, fin = null, limit = 10 } = {}) {
    const safeLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 10, 1), 100);
    const { conditions: dateConds, params } = buildDateRangeFilter(inicio, fin);
    const conditions = ["p.estado = 'entregado'", ...dateConds];

    const [rows] = await this.pool.execute(
      `SELECT
         pr.id_producto,
         pr.nombre AS producto_nombre,
         c.nombre AS categoria_nombre,
         pr.activo AS producto_activo,
         SUM(dp.cantidad) AS cantidad_vendida,
         SUM(dp.subtotal) AS ingresos_generados,
         COUNT(DISTINCT dp.id_pedido) AS pedidos_incluidos
       FROM detalle_pedidos dp
       INNER JOIN pedidos p ON p.id_pedido = dp.id_pedido
       INNER JOIN productos pr ON pr.id_producto = dp.id_producto
       INNER JOIN categorias c ON c.id_categoria = pr.id_categoria
       WHERE ${conditions.join(" AND ")}
       GROUP BY pr.id_producto, pr.nombre, c.nombre, pr.activo
       ORDER BY cantidad_vendida DESC, ingresos_generados DESC, pr.id_producto ASC
       LIMIT ${safeLimit}`,
      params
    );

    return {
      rango: { inicio, fin },
      platos: rows.map((row) => ({
        idProducto: row.id_producto,
        nombre: row.producto_nombre,
        categoria: row.categoria_nombre,
        activo: Boolean(row.producto_activo),
        cantidadVendida: Number(row.cantidad_vendida),
        ingresosGenerados: Number(Number(row.ingresos_generados).toFixed(2)),
        pedidosIncluidos: Number(row.pedidos_incluidos),
      })),
    };
  }
}

module.exports = { MySQLReporteRepository };
