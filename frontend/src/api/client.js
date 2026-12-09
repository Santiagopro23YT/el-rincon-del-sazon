const DEFAULT_API_URL = "http://localhost:3000/api";
const TOKEN_STORAGE_KEY = "sazon_auth_token";

const ENV_API_URL =
  import.meta.env?.VITE_API_URL ||
  (typeof globalThis.process !== "undefined" ? globalThis.process.env?.VITE_API_URL : undefined);

export const API_BASE_URL = (ENV_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");

let unauthorizedHandler = null;

export class ApiError extends Error {
  constructor(message, { status = 500, code = "INTERNAL_ERROR", details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Entornos sin almacenamiento persistente
  }
}

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiFetch(path, { method = "GET", body, headers = {}, auth = true, signal } = {}) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
      signal,
    });
  } catch {
    throw new ApiError("No fue posible conectar con el servidor de El Rincón del Sazón", {
      status: 0,
      code: "NETWORK_ERROR",
    });
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }

    throw new ApiError(payload?.message || `Error HTTP ${response.status}`, {
      status: response.status,
      code: payload?.code || "HTTP_ERROR",
      details: payload?.details || null,
    });
  }

  return payload;
}

export function checkApiHealth(signal) {
  return apiFetch("/health", { auth: false, signal });
}
