const test = require("node:test");
const assert = require("node:assert/strict");

const { MySQLPedidoRepository } = require("../src/repositories/mysqlPedido.repository");

function createFakeTransactionalPool({ mesas, productos, pedidos }) {
  const events = [];
  let nextPedidoId = 10;

  const conn = {
    async beginTransaction() {
      events.push("BEGIN");
    },
    async commit() {
      events.push("COMMIT");
    },
    async rollback() {
      events.push("ROLLBACK");
    },
    release() {
      events.push("RELEASE");
    },
    async execute(sql, params = []) {
      const normalized = sql.replace(/\s+/g, " ").trim();
      events.push(normalized);

      if (normalized.startsWith("SELECT id_mesa, activa FROM mesas")) {
        const mesa = mesas.find((m) => m.id_mesa === Number(params[0]));
        return [mesa ? [mesa] : []];
      }

      if (normalized.includes("FROM productos p INNER JOIN categorias c") && normalized.includes("FOR UPDATE")) {
        const ids = params.map(Number);
        const rows = productos
          .filter((p) => ids.includes(p.id_producto))
          .sort((a, b) => a.id_producto - b.id_producto);
        return [rows];
      }

      if (normalized.startsWith("INSERT INTO pedidos")) {
        const id = nextPedidoId++;
        pedidos.push({
          id_pedido: id,
          id_usuario: params[0],
          id_mesa: params[1],
          estado: "pendiente",
          total: Number(params[2]),
          observaciones: params[3],
        });
        return [{ insertId: id }];
      }

      if (normalized.startsWith("INSERT INTO detalle_pedidos")) {
        return [{ affectedRows: 1 }];
      }

      if (normalized.startsWith("DELETE FROM detalle_pedidos")) {
        return [{ affectedRows: 1 }];
      }

      if (normalized.startsWith("SELECT id_pedido, estado FROM pedidos")) {
        const ped = pedidos.find((p) => p.id_pedido === Number(params[0]));
        return [ped ? [{ id_pedido: ped.id_pedido, estado: ped.estado }] : []];
      }

      if (normalized.startsWith("SELECT id_pedido, id_mesa, estado FROM pedidos")) {
        const ped = pedidos.find((p) => p.id_pedido === Number(params[0]));
        return [ped ? [ped] : []];
      }

      if (normalized.startsWith("UPDATE pedidos SET estado = ? WHERE id_pedido = ? AND estado = ?")) {
        const [nuevoEstado, idPedido, estadoEsperado] = params;
        const ped = pedidos.find(
          (p) => p.id_pedido === Number(idPedido) && p.estado === estadoEsperado
        );
        if (!ped) return [{ affectedRows: 0 }];
        ped.estado = nuevoEstado;
        return [{ affectedRows: 1 }];
      }

      if (normalized.startsWith("UPDATE pedidos SET")) {
        return [{ affectedRows: 1 }];
      }

      if (normalized.startsWith("SELECT id_mesa FROM mesas")) {
        return [[{ id_mesa: params[0] }]];
      }

      if (normalized.startsWith("SELECT COUNT(*) AS total FROM pedidos")) {
        const activos = pedidos.filter(
          (p) =>
            p.id_mesa === Number(params[0]) &&
            ["pendiente", "en_preparacion", "listo"].includes(p.estado)
        ).length;
        return [[{ total: activos }]];
      }

      if (normalized.startsWith("UPDATE mesas SET estado =")) {
        const mesa = mesas.find((m) => m.id_mesa === Number(params[0]));
        if (mesa) {
          mesa.estado = normalized.includes("'ocupada'") ? "ocupada" : "disponible";
        }
        return [{ affectedRows: 1 }];
      }

      return [[]];
    },
  };

  const pool = {
    async getConnection() {
      return conn;
    },
    async execute() {
      return [[]];
    },
  };

  return { pool, events };
}

test("Transacción crearConTransaccion bloquea productos FOR UPDATE, rechaza agotado (409) y hace ROLLBACK", async () => {
  const state = {
    mesas: [{ id_mesa: 1, activa: 1, estado: "disponible" }],
    productos: [
      { id_producto: 1, nombre: "Bandeja Paisa", precio: 32000, disponible: 0, activo: 1, categoria_activa: 1 },
    ],
    pedidos: [],
  };
  const { pool, events } = createFakeTransactionalPool(state);
  const repo = new MySQLPedidoRepository(() => pool);

  await assert.rejects(
    () =>
      repo.crearConTransaccion({
        idUsuario: 2,
        idMesa: 1,
        observaciones: null,
        items: [{ idProducto: 1, cantidad: 2, precioUnitario: 32000, subtotal: 64000 }],
      }),
    (err) => err.statusCode === 409 && /agotado/i.test(err.message)
  );

  assert.equal(state.pedidos.length, 0);
  assert.equal(state.mesas[0].estado, "disponible");
  assert.ok(events.includes("BEGIN"));
  assert.ok(events.includes("ROLLBACK"));
  assert.ok(!events.includes("COMMIT"));
});

test("Transacción crearConTransaccion recalcula precio vigente desde filas bloqueadas FOR UPDATE (RN-02)", async () => {
  const state = {
    mesas: [{ id_mesa: 1, activa: 1, estado: "disponible" }],
    productos: [
      { id_producto: 2, nombre: "Ajiaco", precio: 29000, disponible: 1, activo: 1, categoria_activa: 1 },
    ],
    pedidos: [],
  };
  const { pool, events } = createFakeTransactionalPool(state);
  const repo = new MySQLPedidoRepository(() => pool);
  repo.buscarPorId = async (id) => state.pedidos.find((p) => p.id_pedido === id);

  // Aunque el servicio haya calculado 26000 antes, si subió a 29000 en BD, la transacción persiste 58000
  const created = await repo.crearConTransaccion({
    idUsuario: 2,
    idMesa: 1,
    observaciones: null,
    items: [{ idProducto: 2, cantidad: 2, precioUnitario: 26000, subtotal: 52000 }],
  });

  assert.equal(created.total, 58000);
  assert.equal(state.mesas[0].estado, "ocupada");
  assert.ok(events.includes("COMMIT"));
});

test("Transacción cambiarEstadoConTransaccion bloquea condición de carrera TOCTOU y hace ROLLBACK (409)", async () => {
  const state = {
    mesas: [{ id_mesa: 1, activa: 1, estado: "ocupada" }],
    productos: [],
    // Otro hilo concurrente ya movió el pedido #1 a 'en_preparacion'
    pedidos: [{ id_pedido: 1, id_mesa: 1, estado: "en_preparacion" }],
  };
  const { pool, events } = createFakeTransactionalPool(state);
  const repo = new MySQLPedidoRepository(() => pool);

  // Un mesero intenta cancelar esperando estado 'pendiente' -> debe fallar 409 dentro de la transacción
  await assert.rejects(
    () =>
      repo.cambiarEstadoConTransaccion(1, "cancelado", {
        liberarMesaSiSinActivos: true,
        estadosActualesPermitidos: ["pendiente"],
      }),
    (err) => err.statusCode === 409 && /concurrente/i.test(err.message)
  );

  assert.equal(state.pedidos[0].estado, "en_preparacion");
  assert.equal(state.mesas[0].estado, "ocupada");
  assert.ok(events.includes("ROLLBACK"));
  assert.ok(!events.includes("COMMIT"));
});

test("Transacción cambiarEstadoConTransaccion rechaza modificar un pedido ya entregado/cancelado (409)", async () => {
  const state = {
    mesas: [{ id_mesa: 1, activa: 1, estado: "disponible" }],
    productos: [],
    pedidos: [{ id_pedido: 5, id_mesa: 1, estado: "cancelado" }],
  };
  const { pool, events } = createFakeTransactionalPool(state);
  const repo = new MySQLPedidoRepository(() => pool);

  await assert.rejects(
    () =>
      repo.cambiarEstadoConTransaccion(5, "en_preparacion", {
        estadosActualesPermitidos: ["pendiente"],
      }),
    (err) => err.statusCode === 409 && /estado final/i.test(err.message)
  );

  assert.equal(state.pedidos[0].estado, "cancelado");
  assert.ok(events.includes("ROLLBACK"));
});
