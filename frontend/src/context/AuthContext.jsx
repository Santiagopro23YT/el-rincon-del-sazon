import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProfileRequest, loginRequest, logoutRequest } from "../api/auth.api";
import {
  getStoredToken,
  registerUnauthorizedHandler,
  setStoredToken,
} from "../api/client";

const AuthContext = createContext(null);

export function getDefaultRouteForRole(rol) {
  if (rol === "Cocinero") return "/cocina";
  if (rol === "Mesero") return "/mesas";
  return "/";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
    });
    return () => registerUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    getProfileRequest(controller.signal)
      .then((res) => {
        setUser(res?.usuario || null);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          clearSession();
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [clearSession]);

  const login = useCallback(async ({ correo, password }) => {
    const res = await loginRequest({ correo, password });
    setStoredToken(res.token);
    setUser(res.usuario);
    return res.usuario;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await logoutRequest();
      }
    } catch {
      // Cierre local garantizado incluso si el servidor no responde
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      defaultRoute: getDefaultRouteForRole(user?.rol),
    }),
    [user, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }
  return ctx;
}
