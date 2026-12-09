import { describe, it } from "node:test";
import assert from "node:assert/strict";

const FRONTEND_URL = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
const API_URL = (process.env.API_URL || "http://localhost:3000/api").replace(/\/+$/, "");

async function apiJson(path, { method = "GET", token, body } = {}) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, data: json };
}

async function login(correo, password = "Sazon2026!") {
  const res = await apiJson("/auth/login", {
    method: "POST",
    body: { correo, password },
  });
  return res;
}

describe("Integración Full-Stack (Nginx SPA + Express API + MySQL 8.0)", () => {
  let adminToken;
  let meseroToken;
  let cocineroToken;
  let pedidoId;
  let mesaLibreId;
  let productoDisponible;
  let productoAgotado;

  it("sirve la SPA React en / y soporta deep-links de todas las rutas protegidas", async () => {
    const routes = ["/", "/login", "/mesas", "/menu", "/cocina", "/reportes", "/usuarios"];
    for (const route of routes) {
      const res = await fetch(`${FRONTEND_URL}${route}`);
      assert.equal(res.status, 200, `Ruta SPA ${route} debe responder HTTP 200`);
      const html = await res.text();
      assert.ok(html.includes('<div id="root">'), `Ruta ${route} debe devolver index.html de React`);
    }
  });

  it("expone GET /api/health conectado a MySQL", async () => {
    const res = await apiJson("/health");
    assert.equal(res.status, 200);
    assert.equal(res.data.status, "ok");
    assert.equal(res.data.database, "connected");
  });

  it("valida autenticación JWT, bloqueo de usuario inactivo y matriz RBAC por rol", async () => {
    const inactive = await login("inactivo@elrincondelsazon.co");
    assert.equal(inactive.status, 401);

    const admin = await login("admin@elrincondelsazon.co");
    assert.equal(admin.status, 200);
    adminToken = admin.data.token;

    const mesero = await login("mesero@elrincondelsazon.co");
    assert.equal(mesero.status, 200);
    meseroToken = mesero.data.token;

    const cocinero = await login("cocinero@elrincondelsazon.co");
    assert.equal(cocinero.status, 200);
    cocineroToken = cocinero.data.token;

    // Mesero y Cocinero no pueden consultar /usuarios ni /reportes/ventas
    const mUsers = await apiJson("/usuarios", { token: meseroToken });
    assert.equal(mUsers.status, 403);
    const cReports = await apiJson("/reportes/ventas", { token: cocineroToken });
    assert.equal(cReports.status, 403);
  });

  it("bloquea pedidos con productos agotados (RN-01) y calcula total en servidor (RN-02)", async () => {
    const mesasRes = await apiJson("/mesas", { token: meseroToken });
    assert.equal(mesasRes.status, 200);
    const libre = mesasRes.data.data.find((m) => m.estado === "disponible");
    assert.ok(libre, "Debe existir al menos una mesa disponible");
    mesaLibreId = libre.idMesa;

    const prodsRes = await apiJson("/productos", { token: meseroToken });
    assert.equal(prodsRes.status, 200);
    productoDisponible = prodsRes.data.data.find((p) => p.disponible === true);
    productoAgotado = prodsRes.data.data.find((p) => p.disponible === false);
    assert.ok(productoDisponible, "Debe existir un producto disponible");
    assert.ok(productoAgotado, "Debe existir un producto agotado en datos semilla");

    // RN-01: producto agotado bloqueado con 409
    const blocked = await apiJson("/pedidos", {
      method: "POST",
      token: meseroToken,
      body: {
        idMesa: mesaLibreId,
        items: [{ idProducto: productoAgotado.idProducto, cantidad: 1 }],
      },
    });
    assert.equal(blocked.status, 409);

    // RN-02: servidor ignora cualquier precio manipulado y ocupa la mesa (RN-05)
    const created = await apiJson("/pedidos", {
      method: "POST",
      token: meseroToken,
      body: {
        idMesa: mesaLibreId,
        observaciones: "Prueba integración E2E",
        items: [{ idProducto: productoDisponible.idProducto, cantidad: 2, precioUnitario: 1 }],
      },
    });
    assert.equal(created.status, 201);
    pedidoId = created.data.data.idPedido;
    assert.equal(Number(created.data.data.total), Number(productoDisponible.precio) * 2);

    const mesasAfter = await apiJson("/mesas", { token: meseroToken });
    const mesaOcupada = mesasAfter.data.data.find((m) => m.idMesa === mesaLibreId);
    assert.equal(mesaOcupada.estado, "ocupada");
  });

  it("permite editar solo en pendiente (RN-03) y valida transición FIFO secuencial (RN-04)", async () => {
    // Edición permitida en estado pendiente
    const edited = await apiJson(`/pedidos/${pedidoId}`, {
      method: "PUT",
      token: meseroToken,
      body: {
        observaciones: "Actualizado en estado pendiente",
        items: [{ idProducto: productoDisponible.idProducto, cantidad: 3 }],
      },
    });
    assert.equal(edited.status, 200);
    assert.equal(Number(edited.data.data.total), Number(productoDisponible.precio) * 3);

    // Confirmar presencia en tablero FIFO de cocina
    const comandas = await apiJson("/cocina/comandas", { token: cocineroToken });
    assert.equal(comandas.status, 200);
    assert.ok(comandas.data.data.some((c) => c.idPedido === pedidoId));

    // RN-04: salto ilegal pendiente -> listo rechazado (409)
    const illegalJump = await apiJson(`/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      token: cocineroToken,
      body: { estado: "listo" },
    });
    assert.equal(illegalJump.status, 409);

    // Avance válido pendiente -> en_preparacion
    const inPrep = await apiJson(`/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      token: cocineroToken,
      body: { estado: "en_preparacion" },
    });
    assert.equal(inPrep.status, 200);
    assert.equal(inPrep.data.data.estado, "en_preparacion");

    // RN-03: ya no se puede editar ni cancelar en en_preparacion
    const editBlocked = await apiJson(`/pedidos/${pedidoId}`, {
      method: "PUT",
      token: meseroToken,
      body: { items: [{ idProducto: productoDisponible.idProducto, cantidad: 1 }] },
    });
    assert.equal(editBlocked.status, 409);

    // RN-05: no se puede liberar manualmente la mesa mientras tenga pedido activo
    const manualFree = await apiJson(`/mesas/${mesaLibreId}/estado`, {
      method: "PATCH",
      token: meseroToken,
      body: { estado: "disponible" },
    });
    assert.equal(manualFree.status, 409);

    // Avance válido en_preparacion -> listo
    const ready = await apiJson(`/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      token: cocineroToken,
      body: { estado: "listo" },
    });
    assert.equal(ready.status, 200);

    // Cocinero no puede marcar entregado (403)
    const cookDeliver = await apiJson(`/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      token: cocineroToken,
      body: { estado: "entregado" },
    });
    assert.equal(cookDeliver.status, 403);
  });

  it("entrega el pedido liberando mesa (RN-05) y preserva histórico desactivado en reportes (RN-06)", async () => {
    const delivered = await apiJson(`/pedidos/${pedidoId}/estado`, {
      method: "PATCH",
      token: meseroToken,
      body: { estado: "entregado" },
    });
    assert.equal(delivered.status, 200);
    assert.equal(delivered.data.data.estado, "entregado");
    assert.equal(delivered.data.data.mesaEstado, "disponible");

    // RN-06: desactivación lógica del producto vendido
    const deactivated = await apiJson(`/productos/${productoDisponible.idProducto}/desactivar`, {
      method: "PATCH",
      token: adminToken,
    });
    assert.equal(deactivated.status, 200);
    assert.equal(deactivated.data.data.activo, false);

    // Reportes administrativos conservan las ventas y el plato desactivado
    const ventas = await apiJson("/reportes/ventas", { token: adminToken });
    assert.equal(ventas.status, 200);
    assert.ok(Number(ventas.data.data.resumen.totalVentas) >= Number(productoDisponible.precio) * 3);
    assert.ok(Number(ventas.data.data.resumen.cantidadPedidosEntregados) >= 1);

    const platos = await apiJson("/reportes/platos-mas-solicitados", { token: adminToken });
    assert.equal(platos.status, 200);
    const historico = platos.data.data.platos.find(
      (p) => p.idProducto === productoDisponible.idProducto
    );
    assert.ok(historico, "El plato desactivado debe conservarse en el reporte histórico (RN-06)");
    assert.equal(historico.activo, false);
    assert.ok(Number(historico.cantidadVendida) >= 3);
  });

  it("revoca sesiones en MySQL al cerrar sesión, bloquea fuerza bruta (429) y restringe CORS", async () => {
    // 1. Revocación real de JWT en tabla revoked_tokens
    const tempLogin = await login("cocinero@elrincondelsazon.co");
    assert.equal(tempLogin.status, 200);
    const logoutRes = await apiJson("/auth/logout", {
      method: "POST",
      token: tempLogin.data.token,
    });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.data.revoked, true);

    const revokedMe = await apiJson("/auth/me", { token: tempLogin.data.token });
    assert.equal(revokedMe.status, 401);

    // 2. CORS estricto: rechaza orígenes externos y comodines no listados
    const corsBlocked = await fetch(`${API_URL}/health`, {
      headers: { Origin: "https://atacante.vercel.app" },
    });
    assert.equal(corsBlocked.status, 200);
    assert.equal(corsBlocked.headers.get("access-control-allow-origin"), null);

    // 3. Limitación de intentos de login (429 tras 5 fallos) sobre un correo dedicado
    const bruteEmail = `bruteforce-${Date.now()}@elrincondelsazon.co`;
    for (let i = 0; i < 5; i += 1) {
      const attempt = await login(bruteEmail, "clave_invalida");
      assert.equal(attempt.status, 401);
    }
    const throttled = await login(bruteEmail, "clave_invalida");
    assert.equal(throttled.status, 429);
    assert.equal(throttled.data.code, "TOO_MANY_REQUESTS");
  });
});
