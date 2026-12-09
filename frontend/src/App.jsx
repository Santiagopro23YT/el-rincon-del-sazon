import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { RequireAuth, RequireRoles } from "./components/auth/ProtectedRoute";
import AppShell from "./components/layout/AppShell";
import CocinaPage from "./pages/CocinaPage";
import HomeStatusPage from "./pages/HomeStatusPage";
import LoginPage from "./pages/LoginPage";
import MenuPage from "./pages/MenuPage";
import MesasPedidosPage from "./pages/MesasPedidosPage";
import ReportesPage from "./pages/ReportesPage";
import UsuariosPage from "./pages/UsuariosPage";

function RoleHomeRedirect() {
  const { user, defaultRoute } = useAuth();
  if (user && user.rol !== "Administrador") {
    return <Navigate to={defaultRoute} replace />;
  }
  return <HomeStatusPage />;
}

function ResponsiveToaster() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 1023px)").matches : false
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = (event) => setIsMobile(event.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <Toaster
      position={isMobile ? "bottom-center" : "bottom-right"}
      offset={isMobile ? 76 : 20}
      mobileOffset={{ bottom: 76, left: 12, right: 12 }}
      closeButton
      richColors
      toastOptions={{
        style: {
          fontFamily: "var(--font-sans)",
          borderRadius: "0.875rem",
        },
      }}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ResponsiveToaster />

        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route index element={<RoleHomeRedirect />} />
            <Route path="mesas" element={<MesasPedidosPage />} />
            <Route path="menu" element={<MenuPage />} />
            <Route path="cocina" element={<CocinaPage />} />
            <Route
              path="reportes"
              element={
                <RequireRoles allowedRoles={["Administrador"]}>
                  <ReportesPage />
                </RequireRoles>
              }
            />
            <Route
              path="usuarios"
              element={
                <RequireRoles allowedRoles={["Administrador"]}>
                  <UsuariosPage />
                </RequireRoles>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
