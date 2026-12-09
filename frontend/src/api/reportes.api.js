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

export function getReporteVentasRequest({ inicio, fin } = {}, signal) {
  return apiFetch(`/reportes/ventas${buildQuery({ inicio, fin })}`, { signal });
}

export function getPlatosMasSolicitadosRequest({ inicio, fin, limit = 10 } = {}, signal) {
  return apiFetch(`/reportes/platos-mas-solicitados${buildQuery({ inicio, fin, limit })}`, {
    signal,
  });
}
