const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const request = require("supertest");

const { createApp } = require("../src/app");

function createInMemoryRepos() {
  const hash = bcrypt.hashSync("Sazon2026!", 10);
  const roles = [
    { idRol: 1, nombre: "Administrador", descripcion: "Admin" },
    { idRol: 2, nombre: "Mesero", descripcion: "Mesero" },
    { idRol: 3, nombre: "Cocinero", descripcion: "Cocinero" },
  ];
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
  ];

  let nextCatId = 3;
  const categorias = [
    { idCategoria: 1, nombre: "Entradas", descripcion: "Entradas típicas", activa: true },
    { idCategoria: 2, nombre: "Platos fuertes", descripcion: "Platos de la casa", activa: true },
  ];

  let nextProdId = 4;
  const productos = [
    {
      idProducto: 1,
      idCategoria: 1,
      nombre: "Patacones con Hogao",
      descripcion: "Plátano crocante",
      precio: 12000,
      disponible: true,
      activo: true,
    },
    {
      idProducto: 2,
      idCategoria: 2,
      nombre: "Bandeja Paisa",
      descripcion: "Plato tradicional",
      precio: 32000,
      disponible: true,
      activo: true,
    },
    {
      idProducto: 3,
      idCategoria: 2,
      nombre: "Trucha a la Plancha",
      descripcion: "Trucha al ajillo",
      precio: 34000,
      disponible: false,
      activo: true,
    },
  ];

  const usuarioRepository = {
    async buscarPorCorreo(c) {
      const u = usuarios.find((x) => x.correo.toLowerCase() === c.toLowerCase());
      return u ? { ...u } : null;
    },
    async buscarPorId(id) {
      const u = usuarios.find((x) => x.idUsuario === Number(id));
      return u ? { ...u } : null;
    },
    async listarTodos() {
      return usuarios;
    },
    async listarRoles() {
      return roles;
    },
    async buscarRolPorId(id) {
      return roles.find((r) => r.idRol === Number(id)) || null;
    },
  };

  const categoriaRepository = {
    async listar({ incluirInactivas = false } = {}) {
      return categorias
        .filter((c) => incluirInactivas || c.activa)
        .map((c) => ({ ...c }));
    },
    async buscarPorId(id) {
      const c = categorias.find((x) => x.idCategoria === Number(id));
      return c ? { ...c } : null;
    },
    async buscarPorNombre(nombre) {
      const c = categorias.find((x) => x.nombre.toLowerCase() === nombre.toLowerCase());
      return c ? { ...c } : null;
    },
    async guardar({ nombre, descripcion }) {
      const nueva = { idCategoria: nextCatId++, nombre, descripcion, activa: true };
      categorias.push(nueva);
      return { ...nueva };
    },
    async actualizar(id, cambios) {
      const idx = categorias.findIndex((x) => x.idCategoria === Number(id));
      if (idx === -1) return null;
      categorias[idx] = { ...categorias[idx], ...cambios };
      return { ...categorias[idx] };
    },
    async desactivar(id) {
      const idx = categorias.findIndex((x) => x.idCategoria === Number(id));
      if (idx === -1) return null;
      categorias[idx].activa = false;
      return { ...categorias[idx] };
    },
  };

  const enrichProducto = (p) => {
    const cat = categorias.find((c) => c.idCategoria === p.idCategoria);
    return {
      ...p,
      categoria: cat ? cat.nombre : null,
      categoriaActiva: cat ? cat.activa : false,
    };
  };

  const productoRepository = {
    async listarPorFiltro({ search = "", categoriaId = null, disponible = null, incluirInactivos = false } = {}) {
      return productos
        .map(enrichProducto)
        .filter((p) => {
          if (!incluirInactivos && (!p.activo || !p.categoriaActiva)) return false;
          if (categoriaId !== null && p.idCategoria !== Number(categoriaId)) return false;
          if (disponible !== null && p.disponible !== Boolean(disponible)) return false;
          if (search) {
            const s = search.toLowerCase();
            const match =
              p.nombre.toLowerCase().includes(s) ||
              (p.descripcion || "").toLowerCase().includes(s);
            if (!match) return false;
          }
          return true;
        });
    },
    async buscarPorId(id) {
      const p = productos.find((x) => x.idProducto === Number(id));
      return p ? enrichProducto(p) : null;
    },
    async guardar({ idCategoria, nombre, descripcion, precio, disponible }) {
      const nuevo = {
        idProducto: nextProdId++,
        idCategoria: Number(idCategoria),
        nombre,
        descripcion,
        precio: Number(precio),
        disponible: Boolean(disponible),
        activo: true,
      };
      productos.push(nuevo);
      return enrichProducto(nuevo);
    },
    async actualizar(id, cambios) {
      const idx = productos.findIndex((x) => x.idProducto === Number(id));
      if (idx === -1) return null;
      productos[idx] = { ...productos[idx], ...cambios };
      return enrichProducto(productos[idx]);
    },
    async actualizarDisponibilidad(id, disponible) {
      const idx = productos.findIndex((x) => x.idProducto === Number(id));
      if (idx === -1) return null;
      productos[idx].disponible = Boolean(disponible);
      return enrichProducto(productos[idx]);
    },
    async desactivar(id) {
      const idx = productos.findIndex((x) => x.idProducto === Number(id));
      if (idx === -1) return null;
      productos[idx].activo = false;
      productos[idx].disponible = false;
      return enrichProducto(productos[idx]);
    },
  };

  return { usuarioRepository, categoriaRepository, productoRepository };
}

async function loginAs(app, correo) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ correo, password: "Sazon2026!" });
  return res.body.token;
}

test("HU-04: CRUD de categorías, unicidad 409 y desactivación lógica oculta sus platos (RN-01, RN-06)", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const adminToken = await loginAs(app, "admin@elrincondelsazon.co");

  const createRes = await request(app)
    .post("/api/categorias")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ nombre: "Bebidas", descripcion: "Jugos naturales" });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.activa, true);

  // Duplicado -> 409
  const dupRes = await request(app)
    .post("/api/categorias")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ nombre: "bebidas" });
  assert.equal(dupRes.status, 409);

  // Nombre vacío -> 400
  const emptyRes = await request(app)
    .post("/api/categorias")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ nombre: " " });
  assert.equal(emptyRes.status, 400);

  // Desactivar categoría 1 (Entradas) oculta Patacones del catálogo normal
  const deactRes = await request(app)
    .patch("/api/categorias/1/desactivar")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(deactRes.status, 200);
  assert.equal(deactRes.body.data.activa, false);

  const menuRes = await request(app)
    .get("/api/productos")
    .set("Authorization", `Bearer ${adminToken}`);
  assert.equal(menuRes.status, 200);
  assert.ok(!menuRes.body.data.some((p) => p.idCategoria === 1));
});

test("HU-05: Administrador registra/edita platos con validación precio > 0 (400) y Mesero filtra menú (200) sin poder escribir (403)", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const adminToken = await loginAs(app, "admin@elrincondelsazon.co");
  const meseroToken = await loginAs(app, "mesero@elrincondelsazon.co");

  // Precio negativo o cero -> 400
  const badPrice = await request(app)
    .post("/api/productos")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ idCategoria: 2, nombre: "Plato gratis", precio: 0 });
  assert.equal(badPrice.status, 400);

  // Crear producto válido -> 201
  const createRes = await request(app)
    .post("/api/productos")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({
      idCategoria: 2,
      nombre: "Ajiaco Santafereño",
      descripcion: "Con guascas y crema",
      precio: 26000,
    });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.precio, 26000);

  // Mesero filtra por categoría y búsqueda -> 200
  const filterRes = await request(app)
    .get("/api/productos?categoriaId=2&search=Ajiaco")
    .set("Authorization", `Bearer ${meseroToken}`);
  assert.equal(filterRes.status, 200);
  assert.equal(filterRes.body.data.length, 1);
  assert.equal(filterRes.body.data[0].nombre, "Ajiaco Santafereño");

  // Mesero bloqueado en escritura -> 403
  const forbiddenRes = await request(app)
    .post("/api/productos")
    .set("Authorization", `Bearer ${meseroToken}`)
    .send({ idCategoria: 2, nombre: "No permitido", precio: 15000 });
  assert.equal(forbiddenRes.status, 403);
});

test("HU-06: Cambio rápido de disponibilidad activa/desactiva sin borrar registro", async () => {
  const app = createApp({ checkDb: async () => true, ...createInMemoryRepos() });
  const adminToken = await loginAs(app, "admin@elrincondelsazon.co");

  // Habilitar Trucha (id 3, inicialmente false)
  const enableRes = await request(app)
    .patch("/api/productos/3/disponibilidad")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ disponible: true });
  assert.equal(enableRes.status, 200);
  assert.equal(enableRes.body.data.disponible, true);

  // Deshabilitar nuevamente
  const disableRes = await request(app)
    .patch("/api/productos/3/disponibilidad")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ disponible: false });
  assert.equal(disableRes.status, 200);
  assert.equal(disableRes.body.data.disponible, false);

  // Valor no booleano -> 400
  const invalidRes = await request(app)
    .patch("/api/productos/3/disponibilidad")
    .set("Authorization", `Bearer ${adminToken}`)
    .send({ disponible: "si" });
  assert.equal(invalidRes.status, 400);
});
