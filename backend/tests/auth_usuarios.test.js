const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");
const request = require("supertest");

const { createApp } = require("../src/app");

function createInMemoryUsuarioRepository() {
  const roles = [
    { idRol: 1, nombre: "Administrador", descripcion: "Acceso total" },
    { idRol: 2, nombre: "Mesero", descripcion: "Toma pedidos" },
    { idRol: 3, nombre: "Cocinero", descripcion: "Tablero de cocina" },
  ];

  const hash = bcrypt.hashSync("Sazon2026!", 10);
  let nextId = 5;
  const usuarios = [
    {
      idUsuario: 1,
      idRol: 1,
      rol: "Administrador",
      nombre: "Samuel Ramirez",
      correo: "admin@elrincondelsazon.co",
      passwordHash: hash,
      activo: true,
      creadoEn: "2026-12-07T00:00:00.000Z",
      actualizadoEn: "2026-12-07T00:00:00.000Z",
    },
    {
      idUsuario: 2,
      idRol: 2,
      rol: "Mesero",
      nombre: "Camila Torres",
      correo: "mesero@elrincondelsazon.co",
      passwordHash: hash,
      activo: true,
      creadoEn: "2026-12-07T00:00:00.000Z",
      actualizadoEn: "2026-12-07T00:00:00.000Z",
    },
    {
      idUsuario: 3,
      idRol: 3,
      rol: "Cocinero",
      nombre: "Laura Gómez",
      correo: "cocinero@elrincondelsazon.co",
      passwordHash: hash,
      activo: true,
      creadoEn: "2026-12-07T00:00:00.000Z",
      actualizadoEn: "2026-12-07T00:00:00.000Z",
    },
    {
      idUsuario: 4,
      idRol: 2,
      rol: "Mesero",
      nombre: "Diego Ruiz",
      correo: "inactivo@elrincondelsazon.co",
      passwordHash: hash,
      activo: false,
      creadoEn: "2026-12-07T00:00:00.000Z",
      actualizadoEn: "2026-12-07T00:00:00.000Z",
    },
  ];

  return {
    async buscarPorCorreo(correo) {
      const found = usuarios.find((u) => u.correo.toLowerCase() === correo.toLowerCase());
      return found ? { ...found } : null;
    },
    async buscarPorId(id) {
      const found = usuarios.find((u) => u.idUsuario === Number(id));
      return found ? { ...found } : null;
    },
    async listarTodos() {
      return usuarios.map(({ passwordHash, ...rest }) => ({ ...rest }));
    },
    async listarRoles() {
      return roles.map((r) => ({ ...r }));
    },
    async buscarRolPorId(idRol) {
      return roles.find((r) => r.idRol === Number(idRol)) || null;
    },
    async guardar({ nombre, correo, passwordHash, idRol }) {
      const rol = roles.find((r) => r.idRol === Number(idRol));
      const nuevo = {
        idUsuario: nextId++,
        idRol: Number(idRol),
        rol: rol.nombre,
        nombre,
        correo,
        passwordHash,
        activo: true,
        creadoEn: new Date().toISOString(),
        actualizadoEn: new Date().toISOString(),
      };
      usuarios.push(nuevo);
      return { ...nuevo };
    },
    async actualizar(id, cambios) {
      const idx = usuarios.findIndex((u) => u.idUsuario === Number(id));
      if (idx === -1) return null;
      const updated = { ...usuarios[idx], ...cambios, actualizadoEn: new Date().toISOString() };
      if (cambios.idRol !== undefined) {
        const rol = roles.find((r) => r.idRol === Number(cambios.idRol));
        updated.rol = rol.nombre;
      }
      usuarios[idx] = updated;
      return { ...updated };
    },
    async desactivar(id) {
      const idx = usuarios.findIndex((u) => u.idUsuario === Number(id));
      if (idx === -1) return null;
      usuarios[idx].activo = false;
      usuarios[idx].actualizadoEn = new Date().toISOString();
      return { ...usuarios[idx] };
    },
  };
}

function buildTestApp() {
  const usuarioRepository = createInMemoryUsuarioRepository();
  return createApp({ checkDb: async () => true, usuarioRepository });
}

test("HU-01: login válido emite JWT y omite passwordHash; /me y /logout funcionan", async () => {
  const app = buildTestApp();
  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ correo: "admin@elrincondelsazon.co", password: "Sazon2026!" });

  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.token);
  assert.equal(loginRes.body.tokenType, "Bearer");
  assert.equal(loginRes.body.usuario.rol, "Administrador");
  assert.equal(loginRes.body.usuario.passwordHash, undefined);

  const meRes = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${loginRes.body.token}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.usuario.correo, "admin@elrincondelsazon.co");

  const logoutRes = await request(app)
    .post("/api/auth/logout")
    .set("Authorization", `Bearer ${loginRes.body.token}`);
  assert.equal(logoutRes.status, 200);
});

test("HU-01 CA2: credenciales erróneas o usuario inactivo responden 401 genérico", async () => {
  const app = buildTestApp();

  const badPass = await request(app)
    .post("/api/auth/login")
    .send({ correo: "admin@elrincondelsazon.co", password: "incorrecta" });
  const badUser = await request(app)
    .post("/api/auth/login")
    .send({ correo: "noexiste@elrincondelsazon.co", password: "Sazon2026!" });
  const inactive = await request(app)
    .post("/api/auth/login")
    .send({ correo: "inactivo@elrincondelsazon.co", password: "Sazon2026!" });

  assert.equal(badPass.status, 401);
  assert.equal(badUser.status, 401);
  assert.equal(inactive.status, 401);
  assert.equal(badPass.body.message, badUser.body.message);
  assert.equal(badPass.body.message, inactive.body.message);
});

test("HU-02: rutas protegidas rechazan 401 sin token y 403 para Mesero o Cocinero", async () => {
  const app = buildTestApp();

  const noToken = await request(app).get("/api/usuarios");
  assert.equal(noToken.status, 401);

  const meseroLogin = await request(app)
    .post("/api/auth/login")
    .send({ correo: "mesero@elrincondelsazon.co", password: "Sazon2026!" });
  const meseroForbidden = await request(app)
    .get("/api/usuarios")
    .set("Authorization", `Bearer ${meseroLogin.body.token}`);
  assert.equal(meseroForbidden.status, 403);

  const cocineroLogin = await request(app)
    .post("/api/auth/login")
    .send({ correo: "cocinero@elrincondelsazon.co", password: "Sazon2026!" });
  const cocineroForbidden = await request(app)
    .post("/api/usuarios")
    .set("Authorization", `Bearer ${cocineroLogin.body.token}`)
    .send({
      nombre: "Nuevo",
      correo: "nuevo@elrincondelsazon.co",
      password: "Password123",
      idRol: 2,
    });
  assert.equal(cocineroForbidden.status, 403);
});

test("HU-03 & RN-06: Administrador crea, valida duplicado 409, edita y desactiva usuarios", async () => {
  const app = buildTestApp();
  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({ correo: "admin@elrincondelsazon.co", password: "Sazon2026!" });
  const token = adminLogin.body.token;

  // Listar roles y usuarios
  const rolesRes = await request(app)
    .get("/api/usuarios/roles")
    .set("Authorization", `Bearer ${token}`);
  assert.equal(rolesRes.status, 200);
  assert.equal(rolesRes.body.data.length, 3);

  // Crear usuario nuevo
  const createRes = await request(app)
    .post("/api/usuarios")
    .set("Authorization", `Bearer ${token}`)
    .send({
      nombre: "Valentina Ospina",
      correo: "valentina@elrincondelsazon.co",
      password: "Password123!",
      idRol: 2,
    });
  assert.equal(createRes.status, 201);
  assert.equal(createRes.body.data.rol, "Mesero");
  assert.equal(createRes.body.data.passwordHash, undefined);
  const createdId = createRes.body.data.idUsuario;

  // Correo duplicado -> 409 Conflict
  const dupRes = await request(app)
    .post("/api/usuarios")
    .set("Authorization", `Bearer ${token}`)
    .send({
      nombre: "Otra Persona",
      correo: "VALENTINA@elrincondelsazon.co",
      password: "Password123!",
      idRol: 2,
    });
  assert.equal(dupRes.status, 409);

  // Editar usuario (cambiar rol a Cocinero)
  const editRes = await request(app)
    .put(`/api/usuarios/${createdId}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ nombre: "Valentina Ospina M.", idRol: 3 });
  assert.equal(editRes.status, 200);
  assert.equal(editRes.body.data.rol, "Cocinero");

  // Auto-desactivación bloqueada (409)
  const selfDeactivate = await request(app)
    .patch("/api/usuarios/1/desactivar")
    .set("Authorization", `Bearer ${token}`);
  assert.equal(selfDeactivate.status, 409);

  // Desactivación lógica (RN-06) y bloqueo inmediato de login
  const deactivateRes = await request(app)
    .patch(`/api/usuarios/${createdId}/desactivar`)
    .set("Authorization", `Bearer ${token}`);
  assert.equal(deactivateRes.status, 200);
  assert.equal(deactivateRes.body.data.activo, false);

  const blockedLogin = await request(app)
    .post("/api/auth/login")
    .send({ correo: "valentina@elrincondelsazon.co", password: "Password123!" });
  assert.equal(blockedLogin.status, 401);
});

test("Seguridad JWT: POST /api/auth/logout revoca el token e impide su reutilización (401)", async () => {
  const app = buildTestApp();
  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ correo: "admin@elrincondelsazon.co", password: "Sazon2026!" });
  assert.equal(loginRes.status, 200);
  const firstToken = loginRes.body.token;

  const logoutRes = await request(app)
    .post("/api/auth/logout")
    .set("Authorization", `Bearer ${firstToken}`);
  assert.equal(logoutRes.status, 200);
  assert.equal(logoutRes.body.revoked, true);

  // El token revocado debe ser rechazado inmediatamente en cualquier endpoint protegido
  const reusedMe = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${firstToken}`);
  assert.equal(reusedMe.status, 401);
  assert.match(reusedMe.body.message, /revocada/i);

  const reusedUsers = await request(app)
    .get("/api/usuarios")
    .set("Authorization", `Bearer ${firstToken}`);
  assert.equal(reusedUsers.status, 401);

  // Un nuevo inicio de sesión emite un jti distinto y opera con normalidad
  const secondLogin = await request(app)
    .post("/api/auth/login")
    .send({ correo: "admin@elrincondelsazon.co", password: "Sazon2026!" });
  assert.equal(secondLogin.status, 200);
  assert.notEqual(secondLogin.body.token, firstToken);

  const validMe = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${secondLogin.body.token}`);
  assert.equal(validMe.status, 200);
});

test("Seguridad Login: bloquea fuerza bruta con 429 y Retry-After tras 5 intentos fallidos", async () => {
  let fakeNow = 1_700_000_000_000;
  const usuarioRepository = createInMemoryUsuarioRepository();
  const app = createApp({
    checkDb: async () => true,
    usuarioRepository,
    loginRateLimit: {
      maxAttempts: 5,
      windowMs: 15 * 60 * 1000,
      nowProvider: () => fakeNow,
    },
  });

  for (let i = 0; i < 5; i += 1) {
    const failRes = await request(app)
      .post("/api/auth/login")
      .send({ correo: "mesero@elrincondelsazon.co", password: "clave_erronea" });
    assert.equal(failRes.status, 401);
  }

  // 6.º intento bloqueado incluso con la contraseña correcta hasta vencer la ventana
  const blockedRes = await request(app)
    .post("/api/auth/login")
    .send({ correo: "mesero@elrincondelsazon.co", password: "Sazon2026!" });
  assert.equal(blockedRes.status, 429);
  assert.equal(blockedRes.body.code, "TOO_MANY_REQUESTS");
  assert.ok(Number(blockedRes.headers["retry-after"]) > 0);
  assert.equal(blockedRes.headers["x-ratelimit-remaining"], "0");

  // Avanzar el reloj más allá de la ventana de 15 minutos permite autenticar nuevamente
  fakeNow += 15 * 60 * 1000 + 1000;
  const okAfterWindow = await request(app)
    .post("/api/auth/login")
    .send({ correo: "mesero@elrincondelsazon.co", password: "Sazon2026!" });
  assert.equal(okAfterWindow.status, 200);
});
