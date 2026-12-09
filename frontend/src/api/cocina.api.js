import { apiFetch } from "./client";

export function listComandasCocinaRequest({ estado } = {}, signal) {
  const qs = estado ? `?estado=${encodeURIComponent(estado)}` : "";
  return apiFetch(`/cocina/comandas${qs}`, { signal });
}
