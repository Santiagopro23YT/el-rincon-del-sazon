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
      nombre: "Ajiaco Santafereño",
      precio: 26000,
      disponible: true,
      activo: true,
    },
  ];

  const mesas = [
    { idMesa: 1, numero: 1, capacidad: 4, estado: "disponible", activa: true },
    { idMesa: 2, numero: 2, capacidad: 2, estado: "disponible", activa: true },
  ];

  let nextPedidoId = 1;
  let nextDetalleId = 1;
  let clockOffsetMs = 0;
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

  const categoriaRepository = {
    async buscarPorId(id) {
      return categorias.find((c) => c.idCategoria === Number(id)) || null;
    },
  };

  const productoRepository = {
    async buscarPorId(id) {
      const p = productos.find((x) => x.idProducto === Number(id));
      return p ? enrichProducto(p) : null;
    },
    async desactivar(id) {
      const idx = productos.findIndex((x) => x.idProducto === Number(id));
      if (idx === -1) return null;
      productos[idx].activo = false;
      productos[idx].disponible = false;
      return enrichProducto(productos[idx]);
    },
  };

  const mesaRepository = {
    async listar() {
      return mesas.map(enrichMesa);
    },
    async buscarPorId(id) {
      const m = mesas.find((x) => x.idMesa === Number(id));
      return m ? enrichMesa(m) : null;
    },
    async contarPedidosActivos(idMesa) {
      return contarActivosMesa(idMesa);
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
    async listarComandasCocina({ estado = null } = {}) {
      return pedidos
        .filter((p) => {
          if (estado !== null) return p.estado === estado;
          return ["pendiente", "en_preparacion", "listo"].includes(p.estado);
        })
        .slice()
        .sort((a, b) => a.creadoEn.localeCompare(b.creadoEn) || a.idPedido - b.idPedido)
        .map(enrichPedido);
    },
    async buscarPorId(id) {
      const p = pedidos.find((x) => x.idPedido === Number(id));
      return p ? enrichPedido(p) : null;
    },
    async crearConTransaccion({ idUsuario, idMesa, observaciones, total, items }) {
      const idPedido = nextPedidoId++;
      clockOffsetMs += 1000;
      const now = new Date(Date.UTC(2026, 11, 9, 12, 0, 0) + clockOffsetMs).toISOString();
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
    async actualizarConTransaccion(idPedido, { observaciones, total, items }) {
      const p = pedidos.find((x) => x.idPedido === Number(idPedido));
      if (!p) return null;
      if (observaciones !== undefined) p.observaciones = observaciones;
      if (items !== undefined) {
        p.items = items.map((it) => ({
          idDetallePedido: nextDetalleId++,
          idPedido: p.idPedido,
          ...it,
        }));
      }
      if (total !== undefined) p.total = total;
      p.actualizadoEn = new Date().toISOString();
      return enrichPedido(p);
    },
    async cambiarEstadoConTransaccion(
      idPedido,
      nuevoEstado,
      { liberarMesaSiSinActivos = false } = {}
    ) {
      const p = pedidos.find((x) => x.idPedido === Number(idPedido));
      if (!p) return null;
      p.estado = nuevoEstado;
      p.actualizadoEn = new Date().toISOString();

      if (liberarMesaSiSinActivos && contarActivosMesa(p.idMesa) === 0) {
        const mesa = mesas.find((m) => m.idMesa === p.idMesa);
        if (mesa) mesa.estado = "disponible";
      }
      return enrichPedido(p);
    },
  };

  const inDateRange = (isoDate, inicio, fin) => {
    const fecha = isoDate.slice(0, 10);
    if (inicio && fecha < inicio) return false;
    if (fin && fecha > fin) return false;
    return true;
  };

  const reporteRepository = {
    async obtenerResumenVentas({ inicio = null, fin = null } = {}) {
      const filtrados = pedidos.filter((p) => inDateRange(p.creadoEn, inicio, fin));
      const entregados = filtrados.filter((p) => p.estado === "entregado");
      const cancelados = filtrados.filter((p) => p.estado === "cancelado");
      const totalVentas = Number(
        entregados.reduce((acc, p) => acc + p.total, 0).toFixed(2)
      );
      const cantidadPedidosEntregados = entregados.length;
      const ticketPromedio =
        cantidadPedidosEntregados > 0
          ? Number((totalVentas / cantidadPedidosEntregados).toFixed(2))
          : 0;

      const porDiaMap = new Map();
      for (const p of entregados) {
        const fecha = p.creadoEn.slice(0, 10);
        const curr = porDiaMap.get(fecha) || { fecha, cantidadPedidos: 0, totalVentas: 0 };
        curr.cantidadPedidos += 1;
        curr.totalVentas = Number((curr.totalVentas + p.total).toFixed(2));
        porDiaMap.set(fecha, curr);
      }

      return {
        rango: { inicio, fin },
        resumen: {
          totalVentas,
          cantidadPedidosEntregados,
          ticketPromedio,
          pedidosCancelados: cancelados.length,
        },
        ventasPorDia: Array.from(porDiaMap.values()).sort((a, b) =>
          a.fecha.localeCompare(b.fecha)
        ),
      };
    },
    async obtenerPlatosMasSolicitados({ inicio = null, fin = null, limit = 10 } = {}) {
      const entregados = pedidos.filter(
        (p) => p.estado === "entregado" && inDateRange(p.creadoEn, inicio, fin)
      );
      const mapa = new Map();

      for (const p of entregados) {
        for (const it of p.items) {
          const prod = productos.find((x) => x.idProducto === it.idProducto);
          const cat = prod
            ? categorias.find((c) => c.idCategoria === prod.idCategoria)
            : null;
          const entry = mapa.get(it.idProducto) || {
            idProducto: it.idProducto,
            nombre: prod ? prod.nombre : null,
            categoria: cat ? cat.nombre : null,
            activo: prod ? prod.activo : false,
            cantidadVendida: 0,
            ingresosGenerados: 0,
            pedidosSet: new Set(),
          };
          entry.cantidadVendida += it.cantidad;
          entry.ingresosGenerados = Number(
            (entry.ingresosGenerados + it.subtotal).toFixed(2)
          );
          entry.pedidosSet.add(p.idPedido);
          mapa.set(it.idProducto, entry);
        }
      }

      const platos = Array.from(mapa.values())
        .map(({ pedidosSet, ...rest }) => ({
          ...rest,
          pedidosIncluidos: pedidosSet.size,
        }))
        .sort(
          (a, b) =>
            b.cantidadVendida - a.cantidadVendida ||
            b.ingresosGenerados - a.ingresosGenerados ||
            a.idProducto - b.idProducto
        )
        .slice(0, limit);

      return { rango: { inicio, fin }, platos };
    },
  };

  return {
    usuarioRepository,
    categoriaRepository,
    productoRepository,
    mesaRepository,
    pedidoRepository,
    reporteRepository,
  };
}

async function loginAs(app, correo) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ correo, password: "Sazon2026!" });
  return res.body.token;
}

test("HU-09 & RN-03/RN-05: Edita pedido pendiente, bloquea edición en preparación (409) y cancela con liberación de mesa", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const adminToken = await loginAs(app, "admin@elrincondelsazon.co");
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");
  const cocineroToken = await loginAs(app, "cocinero@elrincondelsazon.co");

  // Crear pedido 1 en Mesa 1
  const created = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({
      idMesa: 1,
      observaciones: "Sin cilantro",
      items: [{ idProducto: 1, cantidad: 1 }],
    });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.total, 12000);

  // Editar mientras está pendiente -> 200 y recalcula total en servidor
  const edited = await request(app)
    .put(`/api/pedidos/${created.body.data.idPedido}`)
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({
      observaciones: "Agregar ají aparte",
      items: [
        { idProducto: 1, cantidad: 2 },
        { idProducto: 2, cantidad: 1 },
      ],
    });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.data.total, 56000);
  assert.equal(edited.body.data.observaciones, "Agregar ají aparte");

  // Cocinero avanza pedido a en_preparacion
  const prep = await request(app)
    .patch(`/api/pedidos/${created.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "en_preparacion" });
  assert.equal(prep.status, 200);
  assert.equal(prep.body.data.estado, "en_preparacion");

  // RN-03: Editar un pedido ya en preparación -> 409 Conflict
  const editBlocked = await request(app)
    .put(`/api/pedidos/${created.body.data.idPedido}`)
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ observaciones: "Cambio tardío" });
  assert.equal(editBlocked.status, 409);

  // RN-03: Mesero no puede cancelar pedido en preparación -> 403 Forbidden
  const cancelMeseroBlocked = await request(app)
    .patch(`/api/pedidos/${created.body.data.idPedido}/cancelar`)
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(cancelMeseroBlocked.status, 403);

  // RN-03 + RN-05: Admin sí puede cancelar y la mesa 1 se libera automáticamente a disponible
  const cancelAdmin = await request(app)
    .patch(`/api/pedidos/${created.body.data.idPedido}/cancelar`)
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(cancelAdmin.status, 200);
  assert.equal(cancelAdmin.body.data.estado, "cancelado");
  assert.equal(cancelAdmin.body.data.mesaEstado, "disponible");
});

test("HU-10, HU-11 & RN-04/RN-05: Tablero FIFO de cocina, máquina de estados secuencial y liberación al entregar", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");
  const cocineroToken = await loginAs(app, "cocinero@elrincondelsazon.co");

  // Crear dos pedidos (orden FIFO: primero id 1, luego id 2)
  const p1 = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ idMesa: 1, items: [{ idProducto: 2, cantidad: 1 }] });
  const p2 = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ idMesa: 2, items: [{ idProducto: 3, cantidad: 1 }] });

  const fifo = await request(app)
    .get("/api/cocina/comandas")
    .set("Authorization", `Bearer ${cocineroToken}`);
  assert.equal(fifo.status, 200);
  assert.equal(fifo.body.data.length, 2);
  assert.equal(fifo.body.data[0].idPedido, p1.body.data.idPedido);
  assert.equal(fifo.body.data[1].idPedido, p2.body.data.idPedido);

  // RN-04: Salto inválido pendiente -> listo debe retornar 409
  const badJump = await request(app)
    .patch(`/api/pedidos/${p1.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "listo" });
  assert.equal(badJump.status, 409);

  // Mesero no puede pasar pedido a en_preparacion -> 403
  const wrongRolePrep = await request(app)
    .patch(`/api/pedidos/${p1.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ estado: "en_preparacion" });
  assert.equal(wrongRolePrep.status, 403);

  // Flujo secuencial válido: Cocinero -> en_preparacion -> listo
  const toPrep = await request(app)
    .patch(`/api/pedidos/${p1.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "en_preparacion" });
  assert.equal(toPrep.status, 200);

  const toReady = await request(app)
    .patch(`/api/pedidos/${p1.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "listo" });
  assert.equal(toReady.status, 200);

  // Cocinero no confirma entrega final -> 403
  const cocineroDeliver = await request(app)
    .patch(`/api/pedidos/${p1.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "entregado" });
  assert.equal(cocineroDeliver.status, 403);

  // Mesero confirma entrega -> 200 y Mesa 1 se libera a disponible (RN-05)
  const delivered = await request(app)
    .patch(`/api/pedidos/${p1.body.data.idPedido}/estado`)
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ estado: "entregado" });
  assert.equal(delivered.status, 200);
  assert.equal(delivered.body.data.estado, "entregado");
  assert.equal(delivered.body.data.mesaEstado, "disponible");

  // Pedido entregado ya no aparece en comandas activas de cocina
  const fifoAfter = await request(app)
    .get("/api/cocina/comandas")
    .set("Authorization", `Bearer ${cocineroToken}`);
  assert.equal(fifoAfter.body.data.length, 1);
  assert.equal(fifoAfter.body.data[0].idPedido, p2.body.data.idPedido);
});

test("HU-12, HU-13 & RN-06: Reportes exclusivos de Administrador (403 otros roles) conservan histórico de platos desactivados", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const adminToken = await loginAs(app, "admin@elrincondelsazon.co");
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");
  const cocineroToken = await loginAs(app, "cocinero@elrincondelsazon.co");

  // Otros roles bloqueados -> 403
  const meseroBlocked = await request(app)
    .get("/api/reportes/ventas")
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(meseroBlocked.status, 403);

  const cocineroBlocked = await request(app)
    .get("/api/reportes/platos-mas-solicitados")
    .set("Authorization", `Bearer ${cocineroToken}`);
  assert.equal(cocineroBlocked.status, 403);

  // Rango de fechas inválido (inicio > fin) -> 400
  const badRange = await request(app)
    .get("/api/reportes/ventas?inicio=2026-12-15&fin=2026-12-01")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(badRange.status, 400);

  // Crear y entregar un pedido con 2 Patacones (12000 c/u) + 1 Bandeja Paisa (32000) = 56000
  const p = await request(app)
    .post("/api/pedidos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({
      idMesa: 1,
      items: [
        { idProducto: 1, cantidad: 2 },
        { idProducto: 2, cantidad: 1 },
      ],
    });
  const idPedido = p.body.data.idPedido;

  await request(app)
    .patch(`/api/pedidos/${idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "en_preparacion" });
  await request(app)
    .patch(`/api/pedidos/${idPedido}/estado`)
    .set("Authorization", `Bearer ${cocineroToken}`)
    .send({ estado: "listo" });
  await request(app)
    .patch(`/api/pedidos/${idPedido}/estado`)
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ estado: "entregado" });

  // Desactivar lógicamente el producto 1 (Patacones con Hogao) -> RN-06
  const deact = await request(app)
    .patch("/api/productos/1/desactivar")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(deact.status, 200);
  assert.equal(deact.body.data.activo, false);

  // Reporte de ventas -> totalVentas 56000, 1 pedido entregado
  const ventasRes = await request(app)
    .get("/api/reportes/ventas?inicio=2026-12-01&fin=2026-12-31")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(ventasRes.status, 200);
  assert.equal(ventasRes.body.data.resumen.totalVentas, 56000);
  assert.equal(ventasRes.body.data.resumen.cantidadPedidosEntregados, 1);
  assert.equal(ventasRes.body.data.resumen.ticketPromedio, 56000);

  // Reporte de platos más solicitados -> Patacones (desactivado) sigue #1 con cantidadVendida=2 y activo=false (RN-06)
  const platosRes = await request(app)
    .get("/api/reportes/platos-mas-solicitados?inicio=2026-12-01&fin=2026-12-31")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(platosRes.status, 200);
  assert.equal(platosRes.body.data.platos.length, 2);
  assert.equal(platosRes.body.data.platos[0].idProducto, 1);
  assert.equal(platosRes.body.data.platos[0].cantidadVendida, 2);
  assert.equal(platosRes.body.data.platos[0].activo, false);
});
