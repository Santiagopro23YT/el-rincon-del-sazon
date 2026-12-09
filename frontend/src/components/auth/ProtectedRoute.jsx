import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft, Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function RequireAuth({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-canvas text-espresso">
        <Loader2 className="h-7 w-7 animate-spin text-terracotta" />
        <p className="text-sm font-medium text-cocoa">Verificando sesión…</p>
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
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-terracotta/25 bg-surface p-8 text-center shadow-(--shadow-card)">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-soft text-terracotta">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="mt-3 text-xs font-bold tracking-wider text-terracotta uppercase">
          Error 403 · Acceso restringido
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold text-espresso">
          No tienes permisos para esta sección
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-cocoa">
          Tu perfil actual (<strong className="text-espresso">{user?.rol || "Invitado"}</strong>)
          no está autorizado para consultar este módulo. Se requiere rol{" "}
          <strong className="text-espresso">{allowedRoles?.join(" o ")}</strong>.
        </p>
        <div className="mt-6">
          <Link
            to={defaultRoute}
            className="btn-press inline-flex items-center gap-2 rounded-xl bg-terracotta px-4 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a mi panel
          </Link>
        </div>
      </div>
    );
  }

  return children || <Outlet />;
}
