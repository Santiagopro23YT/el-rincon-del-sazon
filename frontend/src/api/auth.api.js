import { apiFetch } from "./client";

export function loginRequest({ correo, password }) {
  return apiFetch("/auth/login", {
    method: "POST",
    auth: false,
    body: { correo, password },
  });
}

export function getProfileRequest(signal) {
  return apiFetch("/auth/me", { signal });
}

export function logoutRequest() {
  return apiFetch("/auth/logout", { method: "POST" });
}
