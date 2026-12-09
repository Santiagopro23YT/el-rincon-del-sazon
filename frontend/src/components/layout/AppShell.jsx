import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ChefHat,
  Flame,
  LayoutGrid,
  LogOut,
  MoreHorizontal,
  RefreshCw,
  Users,
  UtensilsCrossed,
  WifiOff,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { checkApiHealth } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { getInitials, ROL_BADGES } from "../../utils/format";

const DESKTOP_NAV_ITEMS = [
  {
    to: "/",
    label: "Resumen",
    icon: Flame,
    end: true,
    roles: ["Administrador"],
  },
  {
    to: "/mesas",
    label: "Mesas y Pedidos",
    icon: LayoutGrid,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/cocina",
    label: "Cocina",
    icon: ChefHat,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/menu",
    label: "Menú",
    icon: UtensilsCrossed,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/reportes",
    label: "Reportes",
    icon: BarChart3,
    roles: ["Administrador"],
  },
  {
    to: "/usuarios",
    label: "Equipo",
    icon: Users,
    roles: ["Administrador"],
  },
];

const MOBILE_PRIMARY_ITEMS = [
  {
    to: "/mesas",
    shortLabel: "Salón",
    icon: LayoutGrid,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/cocina",
    shortLabel: "Cocina",
    icon: ChefHat,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/menu",
    shortLabel: "Menú",
    icon: UtensilsCrossed,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/reportes",
    shortLabel: "Reportes",
    icon: BarChart3,
    roles: ["Administrador"],
  },
];

const MOBILE_MORE_ITEMS = [
  {
    to: "/",
    label: "Resumen del turno",
    description: "Ventas del día, ocupación y alertas activas",
    icon: Flame,
    end: true,
    roles: ["Administrador"],
  },
  {
    to: "/usuarios",
    label: "Equipo y accesos",
    description: "Personal activo, roles y credenciales",
    icon: Users,
    roles: ["Administrador"],
  },
];

function BrandMark({ compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <img
        src="/logo.png"
        alt="Logo El Rincón del Sazón"
        width="36"
        height="36"
        className="h-9 w-9 shrink-0 rounded-xl object-cover shadow-xs"
      />
      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-bold tracking-tight text-rail-ink sm:text-base">
          El Rincón del Sazón
        </p>
        {!compact && (
          <p className="truncate text-xs font-medium text-rail-muted">Salón y fogón</p>
        )}
      </div>
    </div>
  );
}

function ConfirmLogoutModal({ open, userName, onCancel, onConfirm, busy }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rail/60 p-4 backdrop-blur-[2px]"
      onClick={() => !busy && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Cerrar diálogo"
            className="btn-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-cocoa hover:bg-surface-inset hover:text-espresso disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="logout-confirm-title"
          className="mt-4 text-lg font-bold tracking-tight text-espresso"
        >
          ¿Cerrar tu sesión?
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
          Saldrás de la cuenta de{" "}
          <strong className="font-semibold text-espresso">{userName || "este usuario"}</strong> y
          tendrás que ingresar tus credenciales para volver a operar.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-espresso hover:bg-surface-inset disabled:opacity-50"
          >
            Seguir en el turno
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger-dark disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {busy ? "Cerrando…" : "Cerrar sesión"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false
  );
  const [retryingConnection, setRetryingConnection] = useState(false);
  const [profileSheetOpen, setProfileSheetOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const desktopNavItems = useMemo(() => {
    if (!user?.rol) return [];
    return DESKTOP_NAV_ITEMS.filter((item) => item.roles.includes(user.rol));
  }, [user?.rol]);

  const mobilePrimaryItems = useMemo(() => {
    if (!user?.rol) return [];
    return MOBILE_PRIMARY_ITEMS.filter((item) => item.roles.includes(user.rol));
  }, [user?.rol]);

  const mobileMoreItems = useMemo(() => {
    if (!user?.rol) return [];
    return MOBILE_MORE_ITEMS.filter((item) => item.roles.includes(user.rol));
  }, [user?.rol]);

  const hasMoreMenu = mobileMoreItems.length > 0;
  const isMoreRouteActive = useMemo(
    () =>
      mobileMoreItems.some((item) =>
        item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
      ),
    [location.pathname, mobileMoreItems]
  );

  // Cerrar hojas móviles al cambiar de ruta
  useEffect(() => {
    setProfileSheetOpen(false);
    setMoreSheetOpen(false);
  }, [location.pathname]);

  // Cerrar hojas móviles con tecla Escape
  useEffect(() => {
    if (!profileSheetOpen && !moreSheetOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileSheetOpen(false);
        setMoreSheetOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [profileSheetOpen, moreSheetOpen]);

  const verifyConnection = useCallback(async (signal) => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setIsOffline(true);
      return;
    }
    try {
      const res = await checkApiHealth(signal);
      setIsOffline(res?.database !== "connected");
    } catch {
      if (!signal?.aborted) {
        setIsOffline(true);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    verifyConnection(controller.signal);

    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => {
      verifyConnection();
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      controller.abort();
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [verifyConnection]);

  const handleRetryConnection = async () => {
    setRetryingConnection(true);
    await verifyConnection();
    setRetryingConnection(false);
  };

  const requestLogout = () => {
    setProfileSheetOpen(false);
    setMoreSheetOpen(false);
    setLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.info("Sesión cerrada correctamente");
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
      setLogoutConfirmOpen(false);
    }
  };

  const roleBadgeClass =
    ROL_BADGES[user?.rol] || "bg-surface-inset text-cocoa border-border-warm";

  const mobileTabCount = mobilePrimaryItems.length + (hasMoreMenu ? 1 : 0);

  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas text-espresso lg:flex">
      {/* Rail lateral fijo oscuro en escritorio (1440x900) */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-rail-border lg:bg-rail lg:text-rail-ink">
        <div className="shrink-0 border-b border-rail-border px-5 py-5">
          <BrandMark />
        </div>

        <nav aria-label="Navegación principal" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {desktopNavItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `btn-press flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive
                    ? "bg-brand text-white shadow-xs"
                    : "text-rail-muted hover:bg-rail-hover hover:text-rail-ink"
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-rail-border px-4 py-4">
          {user && (
            <div className="flex items-center gap-3 rounded-xl bg-rail-hover p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
                {getInitials(user.nombre)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-rail-ink">{user.nombre}</p>
                <p className="truncate text-xs text-rail-muted">{user.rol}</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={requestLogout}
            className="btn-press flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rail-border bg-transparent px-3 py-2 text-xs font-semibold text-rail-muted hover:bg-rail-hover hover:text-rail-ink"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Columna principal */}
      <div className="flex min-w-0 flex-1 flex-col pt-14 lg:pt-0">
        {/* Cabecera compacta móvil fija de borde a borde en espresso oscuro */}
        <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-rail-border bg-rail px-4 text-rail-ink lg:hidden">
          <BrandMark compact />

          <button
            type="button"
            onClick={() => {
              setMoreSheetOpen(false);
              setProfileSheetOpen(true);
            }}
            aria-label="Abrir perfil y sesión"
            aria-expanded={profileSheetOpen}
            className="btn-press flex h-11 min-w-11 cursor-pointer items-center gap-2 rounded-xl bg-rail-hover px-2.5 text-rail-ink"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand text-xs font-bold text-white">
              {getInitials(user?.nombre)}
            </span>
            <span className="hidden text-xs font-medium text-rail-ink min-[360px]:inline">
              {user?.rol === "Administrador" ? "Admin" : user?.rol}
            </span>
          </button>
        </header>

        {/* Alerta de conectividad visible SOLO si se pierde conexión */}
        {isOffline && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-danger/25 bg-danger-soft px-4 py-2.5 text-xs font-medium text-danger sm:px-6 lg:px-8"
          >
            <div className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sin conexión con el servidor. Verifica la red local antes de enviar pedidos.</span>
            </div>
            <button
              type="button"
              onClick={handleRetryConnection}
              disabled={retryingConnection}
              className="btn-press inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-danger/30 bg-surface px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger hover:text-white disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${retryingConnection ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Reintentar
            </button>
          </div>
        )}

        {/* Contenido principal */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Navegación inferior ergonómica en móvil (máx. 5 ítems, piso 11px) */}
      <nav
        aria-label="Navegación móvil"
        style={{
          gridTemplateColumns: `repeat(${Math.max(mobileTabCount, 1)}, minmax(0, 1fr))`,
        }}
        className="fixed inset-x-0 bottom-0 z-30 grid border-t border-border-warm bg-surface px-1.5 pt-1 pb-[max(0.375rem,env(safe-area-inset-bottom))] shadow-(--shadow-elevated) lg:hidden"
      >
        {mobilePrimaryItems.map(({ to, shortLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `btn-press flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold ${
                isActive ? "text-brand" : "text-cocoa"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    isActive ? "bg-brand-soft text-brand" : "bg-transparent"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
                </span>
                <span className="max-w-full truncate leading-none">{shortLabel}</span>
              </>
            )}
          </NavLink>
        ))}

        {hasMoreMenu && (
          <button
            type="button"
            onClick={() => {
              setProfileSheetOpen(false);
              setMoreSheetOpen((prev) => !prev);
            }}
            aria-expanded={moreSheetOpen}
            aria-controls="mobile-more-sheet"
            className={`btn-press flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[11px] font-semibold ${
              isMoreRouteActive || moreSheetOpen ? "text-brand" : "text-cocoa"
            }`}
          >
            <span
              className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                isMoreRouteActive || moreSheetOpen ? "bg-brand-soft text-brand" : "bg-transparent"
              }`}
            >
              <MoreHorizontal className="h-4.5 w-4.5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
            </span>
            <span className="max-w-full truncate leading-none">Más</span>
          </button>
        )}
      </nav>

      {/* Hoja móvil: "Más" (Resumen y Equipo para Administrador) */}
      {moreSheetOpen && hasMoreMenu && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-rail/55 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMoreSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-more-title"
        >
          <div
            id="mobile-more-sheet"
            className="w-full rounded-t-2xl border-t border-border-warm bg-surface px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-(--shadow-elevated)"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <h2 id="mobile-more-title" className="text-base font-bold text-espresso">
                Más secciones
              </h2>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                aria-label="Cerrar menú adicional"
                className="btn-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              {mobileMoreItems.map(({ to, label, description, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={() => setMoreSheetOpen(false)}
                  className={({ isActive }) =>
                    `btn-press flex items-center gap-3.5 rounded-xl p-3.5 ${
                      isActive
                        ? "bg-brand-soft text-brand"
                        : "bg-surface-inset text-espresso hover:bg-surface-warm"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isActive ? "bg-brand text-white" : "bg-surface text-espresso"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{label}</span>
                        <span
                          className={`block text-xs ${
                            isActive ? "text-brand-dark" : "text-cocoa"
                          }`}
                        >
                          {description}
                        </span>
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hoja móvil de perfil y cierre de sesión seguro */}
      {profileSheetOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-rail/55 backdrop-blur-[1px] lg:hidden"
          onClick={() => setProfileSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-profile-title"
        >
          <div
            className="w-full rounded-t-2xl border-t border-border-warm bg-surface px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-(--shadow-elevated)"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <h2 id="mobile-profile-title" className="text-base font-bold text-espresso">
                Perfil de turno
              </h2>
              <button
                type="button"
                onClick={() => setProfileSheetOpen(false)}
                aria-label="Cerrar perfil"
                className="btn-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {user && (
              <div className="flex items-center gap-3.5 rounded-xl bg-surface-inset p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rail text-sm font-bold text-rail-ink">
                  {getInitials(user.nombre)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold text-espresso">{user.nombre}</p>
                  {user.correo && (
                    <p className="truncate text-xs text-cocoa">{user.correo}</p>
                  )}
                  <span
                    className={`mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleBadgeClass}`}
                  >
                    {user.rol}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={requestLogout}
                className="btn-press flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-semibold text-danger hover:bg-danger hover:text-white"
              >
                <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diálogo de confirmación de cierre de sesión (PC y móvil) */}
      <ConfirmLogoutModal
        open={logoutConfirmOpen}
        userName={user?.nombre}
        busy={loggingOut}
        onCancel={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
