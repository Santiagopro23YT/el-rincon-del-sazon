const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const request = require("supertest");

const { createApp } = require("../src/app");

function createInMemoryRepos() {
  const hash = bcrypt.hashSync("Sazon2026!", 10);

  const usuarios = [
    {
      idUsuario: 1,
      idRol: 1,
      rol: "Administrador",
      nombre: "Samuel Ramirez",
      correo: "admin@elrincondelsazon.co",
      passwordHash: hash,
      activo: true,
    },
    {
      idUsuario: 2,
      idRol: 2,
      rol: "Mesero",
      nombre: "Camila Torres",
      correo: "mesero@elrincondelsazon.co",
      passwordHash: hash,
      activo: true,
    },
    {
      idUsuario: 3,
      idRol: 3,
      rol: "Cocinero",
      nombre: "Laura Gómez",
      correo: "cocinero@elrincondelsazon.co",
      passwordHash: hash,
      activo: true,
    },
  ];

  const categorias = [
    { idCategoria: 1, nombre: "Entradas", activa: true },
    { idCategoria: 2, nombre: "Platos fuertes", activa: true },
    { idCategoria: 3, nombre: "Temporada", activa: false },
  ];

  const productos = [
    {
      idProducto: 1,
      idCategoria: 1,
      nombre: "Patacones con Hogao",
      precio: 12000,
      disponible: true,
      activo: true,
    },
    {
      idProducto: 2,
      idCategoria: 2,
      nombre: "Bandeja Paisa",
      precio: 32000,
      disponible: true,
      activo: true,
    },
    {
      idProducto: 3,
      idCategoria: 2,
      nombre: "Trucha a la Plancha",
      precio: 34000,
      disponible: false,
      activo: true,
    },
    {
      idProducto: 4,
      idCategoria: 3,
      nombre: "Plato de Temporada",
      precio: 25000,
      disponible: true,
      activo: true,
    },
  ];

  let nextMesaId = 4;
  const mesas = [
    { idMesa: 1, numero: 1, capacidad: 4, estado: "disponible", activa: true },
    { idMesa: 2, numero: 2, capacidad: 2, estado: "disponible", activa: true },
    { idMesa: 3, numero: 3, capacidad: 6, estado: "reservada", activa: true },
  ];

  let nextPedidoId = 1;
  let nextDetalleId = 1;
  const pedidos = [];

  const contarActivosMesa = (idMesa) =>
    pedidos.filter(
      (p) =>
        p.idMesa === Number(idMesa) &&
        ["pendiente", "en_preparacion", "listo"].includes(p.estado)
    ).length;

  const enrichMesa = (m) => ({
    ...m,
    pedidosActivos: contarActivosMesa(m.idMesa),
  });

  const enrichProducto = (p) => {
    const cat = categorias.find((c) => c.idCategoria === p.idCategoria);
    return {
      ...p,
      categoria: cat ? cat.nombre : null,
      categoriaActiva: cat ? cat.activa : false,
    };
  };

  const enrichPedido = (p) => {
    const mesa = mesas.find((m) => m.idMesa === p.idMesa);
    const usuario = usuarios.find((u) => u.idUsuario === p.idUsuario);
    return {
      ...p,
      mesero: usuario ? usuario.nombre : null,
      mesaNumero: mesa ? mesa.numero : null,
      mesaEstado: mesa ? mesa.estado : null,
      items: p.items.map((it) => {
        const prod = productos.find((x) => x.idProducto === it.idProducto);
        return {
          ...it,
          producto: prod ? prod.nombre : null,
        };
      }),
    };
  };

  const usuarioRepository = {
    async buscarPorCorreo(c) {
      const u = usuarios.find((x) => x.correo.toLowerCase() === c.toLowerCase());
      return u ? { ...u } : null;
    },
    async buscarPorId(id) {
      const u = usuarios.find((x) => x.idUsuario === Number(id));
      return u ? { ...u } : null;
    },
  };

  const productoRepository = {
    async buscarPorId(id) {
      const p = productos.find((x) => x.idProducto === Number(id));
      return p ? enrichProducto(p) : null;
    },
  };

  const mesaRepository = {
    async listar({ estado = null, incluirInactivas = false } = {}) {
      return mesas
        .filter((m) => {
          if (!incluirInactivas && !m.activa) return false;
          if (estado !== null && m.estado !== estado) return false;
          return true;
        })
        .sort((a, b) => a.numero - b.numero)
        .map(enrichMesa);
    },
    async buscarPorId(id) {
      const m = mesas.find((x) => x.idMesa === Number(id));
      return m ? enrichMesa(m) : null;
    },
    async buscarPorNumero(numero) {
      const m = mesas.find((x) => x.numero === Number(numero));
      return m ? enrichMesa(m) : null;
    },
    async contarPedidosActivos(idMesa) {
      return contarActivosMesa(idMesa);
    },
    async guardar({ numero, capacidad, estado = "disponible" }) {
      const nueva = {
        idMesa: nextMesaId++,
        numero,
        capacidad,
        estado,
        activa: true,
      };
      mesas.push(nueva);
      return enrichMesa(nueva);
    },
    async actualizar(id, cambios) {
      const idx = mesas.findIndex((x) => x.idMesa === Number(id));
      if (idx === -1) return null;
      mesas[idx] = { ...mesas[idx], ...cambios };
      return enrichMesa(mesas[idx]);
    },
    async actualizarEstado(id, estado) {
      const idx = mesas.findIndex((x) => x.idMesa === Number(id));
      if (idx === -1) return null;
      mesas[idx].estado = estado;
      return enrichMesa(mesas[idx]);
    },
    async desactivar(id) {
      const idx = mesas.findIndex((x) => x.idMesa === Number(id));
      if (idx === -1) return null;
      mesas[idx].activa = false;
      return enrichMesa(mesas[idx]);
    },
  };

  const pedidoRepository = {
    async listar({ estado = null, mesaId = null, usuarioId = null } = {}) {
      return pedidos
        .filter((p) => {
          if (estado !== null && p.estado !== estado) return false;
          if (mesaId !== null && p.idMesa !== Number(mesaId)) return false;
          if (usuarioId !== null && p.idUsuario !== Number(usuarioId)) return false;
          return true;
        })
        .slice()
        .reverse()
        .map(enrichPedido);
    },
    async buscarPorId(id) {
      const p = pedidos.find((x) => x.idPedido === Number(id));
      return p ? enrichPedido(p) : null;
    },
    async crearConTransaccion({ idUsuario, idMesa, observaciones, total, items }) {
      const idPedido = nextPedidoId++;
      const now = new Date().toISOString();
      const nuevoPedido = {
        idPedido,
        idUsuario,
        idMesa,
        estado: "pendiente",
        total,
        observaciones,
        creadoEn: now,
        actualizadoEn: now,
        items: items.map((it) => ({
          idDetallePedido: nextDetalleId++,
          idPedido,
          ...it,
        })),
      };
      pedidos.push(nuevoPedido);
      const mesa = mesas.find((m) => m.idMesa === Number(idMesa));
      if (mesa) mesa.estado = "ocupada";
      return enrichPedido(nuevoPedido);
    },
  };

  return { usuarioRepository, productoRepository, mesaRepository, pedidoRepository };
}

async function loginAs(app, correo) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ correo, password: "Sazon2026!" });
  return res.body.token;
}

test("HU-07: Gestión y control de estados de mesas con permisos por rol y unicidad (409)", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const adminToken = await loginAs(app, "admin@elrincondelsazon.co");
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");
  const cocineroToken = await loginAs(app, "cocinero@elrincondelsazon.co");

  // Consultar mesas filtradas por estado
  const listRes = await request(app)
    .get("/api/mesas?estado=reservada")
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.length, 1);
  assert.equal(listRes.body.data[0].numero, 3);

  // Admin crea nueva mesa -> 201
  const createRes = await request(app)
    .post("/api/mesas")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ numero: 9, capacidad: 4 });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.estado, "disponible");

  // Número duplicado -> 409
  const dupRes = await request(app)
    .post("/api/mesas")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ numero: 9, capacidad: 2 });
  assert.equal(dupRes.status, 409);

  // Mesero puede cambiar estado operativo -> 200
  const patchRes = await request(app)
    .patch("/api/mesas/2/estado")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ estado: "reservada" });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.data.estado, "reservada");

  // Estado inválido -> 400
  const badStateRes = await request(app)
    .patch("/api/mesas/2/estado")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ estado: "cerrada" });
  assert.equal(badStateRes.status, 400);

  // Mesero no puede crear mesas estructuralmente -> 403
  const meseroCreateRes = await request(app)
    .post("/api/mesas")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ numero: 10, capacidad: 4 });
  assert.equal(meseroCreateRes.status, 403);

  // Cocinero consulta mesas (200) pero no puede cambiar estado (403)
  const cocineroList = await request(app)
    .get("/api/mesas")
    .set("Authorization", `Bearer ${cocineroToken}`);
  assert.equal(cocineroList.status, 200);

  const cocineroPatch = await request(app)
    .patch("/api/mesas/2/estado")
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "disponible" });
  assert.equal(cocineroPatch.status, 403);
});

test("HU-08: Registro de pedido calcula total en servidor (RN-02) y marca mesa ocupada (RN-05)", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");

  // El cliente intenta manipular precioUnitario y total; el servidor debe ignorarlos (RN-02)
  const createRes = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({
      idMesa: 1,
      observaciones: "Sin cebolla en el hogao",
      total: 1,
      items: [
        { idProducto: 1, cantidad: 2, precioUnitario: 1, notas: "Bien crocantes" },
        { idProducto: 2, cantidad: 1, precioUnitario: 1 },
      ],
    });

  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.estado, "pendiente");
  assert.equal(createRes.body.data.total, 56000); // 2 * 12000 + 1 * 32000
  assert.equal(createRes.body.data.mesaEstado, "ocupada");
  assert.equal(createRes.body.data.items.length, 2);
  assert.equal(createRes.body.data.items[0].precioUnitario, 12000);
  assert.equal(createRes.body.data.items[0].subtotal, 24000);
  assert.equal(createRes.body.data.items[1].precioUnitario, 32000);
  assert.equal(createRes.body.data.items[1].subtotal, 32000);

  // Mesa 1 ahora aparece ocupada con 1 pedido activo
  const mesaRes = await request(app)
    .get("/api/mesas/1")
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(mesaRes.status, 200);
  assert.equal(mesaRes.body.data.estado, "ocupada");
  assert.equal(mesaRes.body.data.pedidosActivos, 1);

  // RN-05: No se puede liberar manualmente una mesa con pedidos activos -> 409
  const releaseBlocked = await request(app)
    .patch("/api/mesas/1/estado")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ estado: "disponible" });
  assert.equal(releaseBlocked.status, 409);

  // Listado filtrado por estado y mesa
  const listRes = await request(app)
    .get("/api/pedidos?estado=pendiente&mesaId=1")
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.length, 1);
  assert.equal(listRes.body.data[0].idPedido, createRes.body.data.idPedido);
});

test("HU-08 / RN-01: Bloquea productos agotados o de categorías inactivas y valida roles e ítems", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");
  const cocineroToken = await loginAs(app, "cocinero@elrincondelsazon.co");

  // Producto agotado (id 3: Trucha a la Plancha) -> 409 y la mesa 2 sigue disponible
  const agotadoRes = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({
      idMesa: 2,
      items: [{ idProducto: 3, cantidad: 1 }],
    });
  assert.equal(agotadoRes.status, 409);

  const mesa2 = await request(app)
    .get("/api/mesas/2")
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(mesa2.body.data.estado, "disponible");

  // Producto de categoría inactiva (id 4) -> 409
  const catInactivaRes = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({
      idMesa: 2,
      items: [{ idProducto: 4, cantidad: 1 }],
    });
  assert.equal(catInactivaRes.status, 409);

  // Pedido sin ítems -> 400
  const emptyRes = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ idMesa: 2, items: [] });
  assert.equal(emptyRes.status, 400);

  // Cantidad inválida -> 400
  const badQtyRes = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ idMesa: 2, items: [{ idProducto: 1, cantidad: 0 }] });
  assert.equal(badQtyRes.status, 400);

  // Cocinero bloqueado al intentar crear pedido -> 403
  const cocineroRes = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ idMesa: 2, items: [{ idProducto: 1, cantidad: 1 }] });
  assert.equal(cocineroRes.status, 403);
});
