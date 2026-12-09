import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import AppShell from "./components/layout/AppShell";
import HomeStatusPage from "./pages/HomeStatusPage";
import ModulePlaceholder from "./pages/ModulePlaceholder";

export default function App() {
  return (
    <BrowserRouter>
      {/* Toaster único en la raíz de la aplicación */}
      <Toaster position="top-right" richColors closeButton />

      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomeStatusPage />} />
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
              <ModulePlaceholder
                title="Reportes Administrativos"
                subtitle="Ventas por rango de fechas, ticket promedio y ranking histórico de platos más solicitados."
                nextStep="Paso 5"
              />
            }
          />
          <Route
            path="usuarios"
            element={
              <ModulePlaceholder
                title="Autenticación y Usuarios"
                subtitle="Inicio de sesión JWT, protección RBAC por rol y administración de cuentas con desactivación lógica."
                nextStep="Paso 2"
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
