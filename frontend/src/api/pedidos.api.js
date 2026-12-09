import { apiFetch } from "./client";

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export function listPedidosRequest({ estado, mesaId, usuarioId } = {}, signal) {
  const query = buildQuery({ estado, mesaId, usuarioId });
  return apiFetch(`/pedidos${query}`, { signal });
}

export function createPedidoRequest(payload) {
  return apiFetch("/pedidos", {
    method: "POST",
    body: payload,
  });
}

export function updatePedidoRequest(idPedido, payload) {
  return apiFetch(`/pedidos/${idPedido}`, {
    method: "PUT",
    body: payload,
  });
}

export function cancelarPedidoRequest(idPedido) {
  return apiFetch(`/pedidos/${idPedido}/cancelar`, {
    method: "PATCH",
  });
}

export function avanzarEstadoPedidoRequest(idPedido, estado) {
  return apiFetch(`/pedidos/${idPedido}/estado`, {
    method: "PATCH",
    body: { estado },
  });
}
