import { apiFetch } from "./client";

export function listRolesRequest(signal) {
  return apiFetch("/usuarios/roles", { signal });
}

export function listUsuariosRequest(signal) {
  return apiFetch("/usuarios", { signal });
}

export function createUsuarioRequest(payload) {
  return apiFetch("/usuarios", {
    method: "POST",
    body: payload,
  });
}

export function updateUsuarioRequest(idUsuario, payload) {
  return apiFetch(`/usuarios/${idUsuario}`, {
    method: "PUT",
    body: payload,
  });
}

export function desactivarUsuarioRequest(idUsuario) {
  return apiFetch(`/usuarios/${idUsuario}/desactivar`, {
    method: "PATCH",
  });
}
