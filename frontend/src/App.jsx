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

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Toaster único en la raíz de la aplicación */}
        <Toaster position="top-right" richColors closeButton />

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
