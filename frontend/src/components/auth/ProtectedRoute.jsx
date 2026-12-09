import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function resolveDestinationLabel(defaultRoute) {
  if (defaultRoute === "/mesas") return "Ir a Mesas y Pedidos";
  if (defaultRoute === "/cocina") return "Ir al Tablero de Cocina";
  return "Ir al Resumen del turno";
}

export function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-canvas px-6 text-espresso">
        <div className="w-full max-w-xs space-y-3 rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-card)">
          <div className="skeleton h-5 w-3/5" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-4/5" />
          <p className="pt-1 text-xs font-medium text-cocoa">Verificando tu sesión…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children || <Outlet />;
}

export function RequireRoles({ allowedRoles, children }) {
  const { user, defaultRoute } = useAuth();

  if (!user || (Array.isArray(allowedRoles) && !allowedRoles.includes(user.rol))) {
    const requiredLabel =
      Array.isArray(allowedRoles) && allowedRoles.length > 0
        ? allowedRoles.join(" o ")
        : "Administración";

    return (
      <div className="flex min-h-[65vh] items-center justify-center py-6">
        <section
          aria-labelledby="restricted-heading"
          className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-7 text-center shadow-(--shadow-card) sm:p-8"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1
            id="restricted-heading"
            className="mt-4 text-xl font-bold tracking-tight text-espresso sm:text-2xl"
          >
            Acceso reservado a administración
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-cocoa">
            Tu sesión actual corresponde al perfil{" "}
            <strong className="font-semibold text-espresso">{user?.rol || "Invitado"}</strong>. Esta
            vista solo está habilitada para{" "}
            <strong className="font-semibold text-espresso">{requiredLabel}</strong>.
          </p>

          <div className="mt-6">
            <Link
              to={defaultRoute}
              className="btn-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-dark"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {resolveDestinationLabel(defaultRoute)}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return children || <Outlet />;
}
