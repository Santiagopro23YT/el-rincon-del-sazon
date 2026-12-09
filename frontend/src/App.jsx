import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { RequireAuth, RequireRoles } from "./components/auth/ProtectedRoute";
import AppShell from "./components/layout/AppShell";
import HomeStatusPage from "./pages/HomeStatusPage";
import LoginPage from "./pages/LoginPage";
import ModulePlaceholder from "./pages/ModulePlaceholder";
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
            <Route
              path="mesas"
              element={
                <ModulePlaceholder
                  title="Salón de Mesas y Pedidos"
                  subtitle="Mapa de mesas en tiempo real, toma de pedidos con validación RN-01/RN-02 y control de ocupación automática."
                  nextStep="Paso 4"
                />
              }
            />
            <Route
              path="menu"
              element={
                <ModulePlaceholder
                  title="Gestión del Menú"
                  subtitle="Catálogo filtrable de platos, CRUD de categorías/productos y cambio rápido de disponibilidad."
                  nextStep="Paso 3"
                />
              }
            />
            <Route
              path="cocina"
              element={
                <ModulePlaceholder
                  title="Tablero FIFO de Cocina"
                  subtitle="Comandas ordenadas cronológicamente con avance secuencial de estados (RN-04)."
                  nextStep="Paso 5"
                />
              }
            />
            <Route
              path="reportes"
              element={
                <RequireRoles allowedRoles={["Administrador"]}>
                  <ModulePlaceholder
                    title="Reportes Administrativos"
                    subtitle="Ventas por rango de fechas, ticket promedio y ranking histórico de platos más solicitados."
                    nextStep="Paso 5"
                  />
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
