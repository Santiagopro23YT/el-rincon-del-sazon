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

export function listMesasRequest({ estado, incluirInactivas = false } = {}, signal) {
  const query = buildQuery({
    estado,
    incluirInactivas: incluirInactivas ? "true" : undefined,
  });
  return apiFetch(`/mesas${query}`, { signal });
}

export function createMesaRequest(payload) {
  return apiFetch("/mesas", {
    method: "POST",
    body: payload,
  });
}

export function updateMesaRequest(idMesa, payload) {
  return apiFetch(`/mesas/${idMesa}`, {
    method: "PUT",
    body: payload,
  });
}

export function cambiarEstadoMesaRequest(idMesa, estado) {
  return apiFetch(`/mesas/${idMesa}/estado`, {
    method: "PATCH",
    body: { estado },
  });
}

export function desactivarMesaRequest(idMesa) {
  return apiFetch(`/mesas/${idMesa}/desactivar`, {
    method: "PATCH",
  });
}
