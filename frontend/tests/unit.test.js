import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  formatCOP,
  formatDateTime,
  getInitials,
  MESA_ESTADOS,
  PEDIDO_ESTADOS,
  ROL_BADGES,
} from "../src/utils/format.js";
import {
  API_BASE_URL,
  ApiError,
  apiFetch,
  getStoredToken,
  setStoredToken,
  registerUnauthorizedHandler,
} from "../src/api/client.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
  };
}

describe("Utilidades de formato y catálogos UI (format.js)", () => {
  it("formatea valores numéricos a pesos colombianos sin decimales", () => {
    const formatted = formatCOP(32000).replace(/\u00a0/g, " ");
    assert.match(formatted, /\$\s*32\.000/);
    assert.equal(formatCOP(Number.NaN), "$ 0");
    assert.equal(formatCOP(undefined), "$ 0");
  });

  it("formatea fechas ISO válidas y retorna guion ante valores inválidos", () => {
    assert.equal(formatDateTime(""), "—");
    assert.equal(formatDateTime("fecha-invalida"), "—");
    const result = formatDateTime("2026-12-09T14:30:00.000Z");
    assert.notEqual(result, "—");
    assert.ok(result.length >= 6);
  });

  it("calcula iniciales limpias para avatares de usuario", () => {
    assert.equal(getInitials("Samuel Ramirez"), "SR");
    assert.equal(getInitials("  Laura   Gómez  Fierro "), "LG");
    assert.equal(getInitials("Admin"), "A");
    assert.equal(getInitials(""), "");
  });

  it("define catálogos completos de estados de mesa, pedido y badges de rol", () => {
    assert.deepEqual(Object.keys(MESA_ESTADOS).sort(), ["disponible", "ocupada", "reservada"]);
    assert.deepEqual(Object.keys(PEDIDO_ESTADOS).sort(), [
      "cancelado",
      "en_preparacion",
      "entregado",
      "listo",
      "pendiente",
    ]);
    assert.deepEqual(Object.keys(ROL_BADGES).sort(), ["Administrador", "Cocinero", "Mesero"]);
  });
});

describe("Cliente HTTP centralizado y manejo de sesión (client.js)", () => {
  const originalFetch = globalThis.fetch;
  const originalWindow = globalThis.window;

  beforeEach(() => {
    globalThis.window = { localStorage: createMemoryStorage() };
    registerUnauthorizedHandler(null);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
    registerUnauthorizedHandler(null);
  });

  it("expone API_BASE_URL sin barra final", () => {
    assert.ok(API_BASE_URL.startsWith("http"));
    assert.ok(!API_BASE_URL.endsWith("/"));
  });

  it("persiste, lee y limpia el token JWT en localStorage", () => {
    assert.equal(getStoredToken(), null);
    setStoredToken("jwt-demo-token-123");
    assert.equal(getStoredToken(), "jwt-demo-token-123");
    setStoredToken(null);
    assert.equal(getStoredToken(), null);
  });

  it("inyecta cabecera Authorization Bearer cuando auth=true y serializa JSON", async () => {
    setStoredToken("token-secreto-test");
    let capturedUrl = "";
    let capturedInit = null;

    globalThis.fetch = async (url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return new Response(JSON.stringify({ ok: true, id: 7 }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    };

    const res = await apiFetch("/pedidos", {
      method: "POST",
      body: { idMesa: 1, items: [{ idProducto: 2, cantidad: 1 }] },
    });

    assert.equal(capturedUrl, `${API_BASE_URL}/pedidos`);
    assert.equal(capturedInit.method, "POST");
    assert.equal(capturedInit.headers.Authorization, "Bearer token-secreto-test");
    assert.equal(capturedInit.headers["Content-Type"], "application/json");
    assert.deepEqual(res, { ok: true, id: 7 });
  });

  it("invoca unauthorizedHandler cuando el backend responde 401 en ruta autenticada", async () => {
    let unauthorizedCalled = false;
    registerUnauthorizedHandler(() => {
      unauthorizedCalled = true;
    });

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ code: "UNAUTHORIZED", message: "Token expirado" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });

    await assert.rejects(
      () => apiFetch("/usuarios"),
      (err) =>
        err instanceof ApiError &&
        err.status === 401 &&
        err.code === "UNAUTHORIZED" &&
        err.message === "Token expirado"
    );
    assert.equal(unauthorizedCalled, true);
  });

  it("propaga errores de negocio 409 (RN-01/RN-04/RN-05) sin disparar logout", async () => {
    let unauthorizedCalled = false;
    registerUnauthorizedHandler(() => {
      unauthorizedCalled = true;
    });

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({ code: "CONFLICT", message: "El producto no se encuentra disponible" }),
        { status: 409, headers: { "content-type": "application/json" } }
      );

    await assert.rejects(
      () => apiFetch("/pedidos", { method: "POST", body: {} }),
      (err) => err instanceof ApiError && err.status === 409 && err.code === "CONFLICT"
    );
    assert.equal(unauthorizedCalled, false);
  });

  it("traduce fallos de red en ApiError con status 0 y code NETWORK_ERROR", async () => {
    globalThis.fetch = async () => {
      throw new TypeError("fetch failed");
    };

    await assert.rejects(
      () => apiFetch("/health", { auth: false }),
      (err) => err instanceof ApiError && err.status === 0 && err.code === "NETWORK_ERROR"
    );
  });
});
