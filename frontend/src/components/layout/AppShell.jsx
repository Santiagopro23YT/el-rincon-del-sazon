import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  BarChart3,
  ChefHat,
  Flame,
  LayoutGrid,
  Users,
  UtensilsCrossed,
  Wifi,
  WifiOff,
} from "lucide-react";
import { checkApiHealth } from "../../api/client";

const NAV_ITEMS = [
  { to: "/", label: "Inicio", shortLabel: "Inicio", icon: Flame, end: true },
  { to: "/mesas", label: "Mesas y Pedidos", shortLabel: "Mesas", icon: LayoutGrid },
  { to: "/menu", label: "Menú", shortLabel: "Menú", icon: UtensilsCrossed },
  { to: "/cocina", label: "Cocina FIFO", shortLabel: "Cocina", icon: ChefHat },
  { to: "/reportes", label: "Reportes", shortLabel: "Reportes", icon: BarChart3 },
  { to: "/usuarios", label: "Usuarios", shortLabel: "Usuarios", icon: Users },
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
        {connected
          ? compact
            ? "API OK"
            : "API · MySQL"
          : checking
            ? "…"
            : "Offline"}
      </span>
    </div>
  );
}

export default function AppShell() {
  const [apiState, setApiState] = useState("checking");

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

  return (
    <div className="min-h-dvh overflow-x-hidden bg-canvas text-espresso lg:flex">
      {/* Barra lateral fija en escritorio */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border-warm lg:bg-surface">
        <div className="border-b border-border-warm px-5 py-5">
          <BrandMark />
        </div>

        <nav aria-label="Navegación principal" className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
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
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-cocoa">Estado backend</span>
            <HealthBadge state={apiState} />
          </div>
          <p className="text-[11px] text-cocoa/80">
            Semana 3 · Frontend React + API REST
          </p>
        </div>
      </aside>

      {/* Cabecera superior compacta en móvil */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border-warm bg-surface/95 px-4 py-3 backdrop-blur-sm lg:hidden">
          <BrandMark />
          <HealthBadge state={apiState} compact />
        </header>

        {/* Contenido principal */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Navegación inferior ergonómica en móvil */}
      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-border-warm bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
      >
        {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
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
