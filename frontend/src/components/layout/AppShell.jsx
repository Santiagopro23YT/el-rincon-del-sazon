import { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  ChefHat,
  Flame,
  LayoutGrid,
  LogOut,
  Users,
  UtensilsCrossed,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { checkApiHealth } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { getInitials, ROL_BADGES } from "../../utils/format";

const ALL_NAV_ITEMS = [
  {
    to: "/",
    label: "Inicio",
    shortLabel: "Inicio",
    icon: Flame,
    end: true,
    roles: ["Administrador"],
  },
  {
    to: "/mesas",
    label: "Mesas y Pedidos",
    shortLabel: "Mesas",
    icon: LayoutGrid,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/menu",
    label: "Menú",
    shortLabel: "Menú",
    icon: UtensilsCrossed,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/cocina",
    label: "Cocina FIFO",
    shortLabel: "Cocina",
    icon: ChefHat,
    roles: ["Administrador", "Mesero", "Cocinero"],
  },
  {
    to: "/reportes",
    label: "Reportes",
    shortLabel: "Reportes",
    icon: BarChart3,
    roles: ["Administrador"],
  },
  {
    to: "/usuarios",
    label: "Usuarios",
    shortLabel: "Usuarios",
    icon: Users,
    roles: ["Administrador"],
  },
];

function BrandMark() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-terracotta text-white shadow-sm sm:h-10 sm:w-10">
        <Flame className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.2} />
      </div>
      <div className="min-w-0 leading-tight">
        <p className="font-display truncate text-sm font-bold tracking-tight text-espresso sm:text-base">
          El Rincón del Sazón
        </p>
        <p className="truncate text-[11px] font-medium text-cocoa sm:text-xs">
          Cocina tradicional · POS
        </p>
      </div>
    </div>
  );
}

function HealthBadge({ state, compact = false }) {
  const connected = state === "connected";
  const checking = state === "checking";

  return (
    <div
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
        connected
          ? "border-sage/20 bg-sage-soft text-sage"
          : checking
            ? "border-border-warm bg-surface-warm text-cocoa"
            : "border-terracotta/25 bg-terracotta-soft text-terracotta"
      }`}
    >
      {connected ? (
        <Wifi className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <WifiOff className="h-3.5 w-3.5 shrink-0" />
      )}
      <span className="whitespace-nowrap">
        {connected ? (compact ? "API OK" : "API · MySQL") : checking ? "…" : "Offline"}
      </span>
    </div>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [apiState, setApiState] = useState("checking");

  const navItems = useMemo(() => {
    if (!user?.rol) return [];
    return ALL_NAV_ITEMS.filter((item) => item.roles.includes(user.rol));
  }, [user?.rol]);

  useEffect(() => {
    const controller = new AbortController();
    checkApiHealth(controller.signal)
      .then((res) => {
        setApiState(res?.database === "connected" ? "connected" : "offline");
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiState("offline");
        }
      });

    return () => controller.abort();
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.info("Sesión cerrada correctamente");
    navigate("/login", { replace: true });
  };

  const roleBadgeClass =
    ROL_BADGES[user?.rol] || "bg-surface-warm text-cocoa border-border-warm";

  return (
    <div className="min-h-dvh overflow-x-hidden bg-canvas text-espresso lg:flex">
      {/* Barra lateral fija en escritorio */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border-warm lg:bg-surface">
        <div className="border-b border-border-warm px-5 py-5">
          <BrandMark />
        </div>

        <nav aria-label="Navegación principal" className="flex-1 space-y-1 px-3 py-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `btn-press flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive
                    ? "bg-terracotta text-white shadow-xs"
                    : "text-cocoa hover:bg-surface-warm hover:text-espresso"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-border-warm px-4 py-4">
          {user && (
            <div className="flex items-center gap-2.5 rounded-xl border border-border-warm bg-canvas/70 p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-espresso text-xs font-bold text-white">
                {getInitials(user.nombre)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-espresso">{user.nombre}</p>
                <span
                  className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleBadgeClass}`}
                >
                  {user.rol}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-cocoa">Backend</span>
            <HealthBadge state={apiState} />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-press flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-warm bg-surface px-3 py-2 text-xs font-semibold text-cocoa hover:border-terracotta/30 hover:bg-terracotta-soft hover:text-terracotta"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Cabecera superior compacta en móvil */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border-warm bg-surface/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <BrandMark />
          <div className="flex shrink-0 items-center gap-1.5">
            {user && (
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleBadgeClass}`}
              >
                {user.rol}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
              className="btn-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border-warm bg-canvas text-cocoa hover:text-terracotta"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Contenido principal */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Navegación inferior ergonómica en móvil */}
      <nav
        aria-label="Navegación móvil"
        style={{ gridTemplateColumns: `repeat(${Math.max(navItems.length, 1)}, minmax(0, 1fr))` }}
        className="fixed inset-x-0 bottom-0 z-30 grid border-t border-border-warm bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        {navItems.map(({ to, shortLabel, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `btn-press flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-2 text-[10px] font-semibold ${
                isActive ? "text-terracotta" : "text-cocoa"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span className="max-w-full truncate">{shortLabel}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
