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

export function listCategoriasRequest({ incluirInactivas = false } = {}, signal) {
  const query = buildQuery({
    incluirInactivas: incluirInactivas ? "true" : undefined,
  });
  return apiFetch(`/categorias${query}`, { signal });
}

export function createCategoriaRequest(payload) {
  return apiFetch("/categorias", {
    method: "POST",
    body: payload,
  });
}

export function updateCategoriaRequest(idCategoria, payload) {
  return apiFetch(`/categorias/${idCategoria}`, {
    method: "PUT",
    body: payload,
  });
}

export function desactivarCategoriaRequest(idCategoria) {
  return apiFetch(`/categorias/${idCategoria}/desactivar`, {
    method: "PATCH",
  });
}

export function listProductosRequest(
  { search, categoriaId, disponible, incluirInactivos = false } = {},
  signal
) {
  const query = buildQuery({
    search,
    categoriaId,
    disponible,
    incluirInactivos: incluirInactivos ? "true" : undefined,
  });
  return apiFetch(`/productos${query}`, { signal });
}

export function createProductoRequest(payload) {
  return apiFetch("/productos", {
    method: "POST",
    body: payload,
  });
}

export function updateProductoRequest(idProducto, payload) {
  return apiFetch(`/productos/${idProducto}`, {
    method: "PUT",
    body: payload,
  });
}

export function toggleDisponibilidadRequest(idProducto, disponible) {
  return apiFetch(`/productos/${idProducto}/disponibilidad`, {
    method: "PATCH",
    body: { disponible: Boolean(disponible) },
  });
}

export function desactivarProductoRequest(idProducto) {
  return apiFetch(`/productos/${idProducto}/desactivar`, {
    method: "PATCH",
  });
}
