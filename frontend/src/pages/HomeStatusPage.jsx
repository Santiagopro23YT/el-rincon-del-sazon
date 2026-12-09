import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChefHat,
  LayoutGrid,
  RefreshCw,
  Server,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL, checkApiHealth } from "../api/client";
import { formatCOP, MESA_ESTADOS, PEDIDO_ESTADOS } from "../utils/format";

const MODULES = [
  {
    to: "/mesas",
    title: "Mesas y Pedidos",
    description: "Control del salón, toma transaccional de comandas y cálculo de totales en servidor.",
    icon: LayoutGrid,
    accent: "bg-terracotta-soft text-terracotta",
    step: "Activo",
  },
  {
    to: "/menu",
    title: "Gestión del Menú",
    description: "Categorías, platos tradicionales, precios en COP y cambio rápido de disponibilidad.",
    icon: UtensilsCrossed,
    accent: "bg-sage-soft text-sage",
    step: "Activo",
  },
  {
    to: "/cocina",
    title: "Tablero FIFO de Cocina",
    description: "Cola ordenada de comandas activas y avance secuencial de estados de preparación.",
    icon: ChefHat,
    accent: "bg-saffron-soft text-saffron",
    step: "Paso 5",
  },
  {
    to: "/reportes",
    title: "Reportes Gerenciales",
    description: "Resumen de ventas entregadas, ticket promedio y ranking histórico de platos.",
    icon: BarChart3,
    accent: "bg-teal-soft text-teal",
    step: "Paso 5",
  },
  {
    to: "/usuarios",
    title: "Acceso y Usuarios",
    description: "Inicio de sesión JWT, control de permisos por rol y administración de personal.",
    icon: Users,
    accent: "bg-surface-warm text-espresso",
    step: "Activo",
  },
];

export default function HomeStatusPage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  const loadHealth = useCallback(async (notify = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await checkApiHealth();
      setHealth(data);
      if (notify) {
        toast.success("Conexión verificada", {
          description: `API activa y MySQL ${data.database}`,
        });
      }
    } catch (err) {
      setHealth(null);
      setErrorMsg(err.message);
      if (notify) {
        toast.error("No se pudo conectar con la API", {
          description: err.message,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth(false);
  }, [loadHealth]);

  return (
    <div className="space-y-8">
      {/* Encabezado editorial */}
      <section className="rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-card) sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-terracotta/20 bg-terracotta-soft px-3 py-1 text-xs font-semibold text-terracotta">
              Base Frontend · Semana 3
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
              El Rincón del Sazón
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-cocoa sm:text-base">
              Sistema integral de pedidos para restaurantes. Diseño editorial gastronómico cálido
              construido desde cero en React, conectado en vivo a la API REST en Node.js y MySQL 8.0.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadHealth(true)}
            disabled={loading}
            className="btn-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-terracotta-dark disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Probar conexión API
          </button>
        </div>

        {/* Estado en vivo de la API */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-warm bg-canvas/80 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-cocoa">
              <Server className="h-3.5 w-3.5" />
              Endpoint base
            </div>
            <p className="mt-1.5 truncate font-mono text-xs font-semibold text-espresso">
              {API_BASE_URL}
            </p>
          </div>

          <div className="rounded-xl border border-border-warm bg-canvas/80 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-cocoa">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Estado MySQL / Backend
            </div>
            <p className="mt-1.5 text-sm font-semibold text-espresso">
              {loading
                ? "Consultando /api/health…"
                : health
                  ? `Conectado (${health.environment})`
                  : errorMsg || "Sin conexión"}
            </p>
          </div>

          <div className="rounded-xl border border-border-warm bg-canvas/80 p-4">
            <div className="text-xs font-medium text-cocoa">Formato monetario POS</div>
            <p className="tabular-nums mt-1.5 text-sm font-semibold text-espresso">
              {formatCOP(56000)}{" "}
              <span className="font-normal text-cocoa">· COP</span>
            </p>
          </div>
        </div>
      </section>

      {/* Muestra de estados del sistema de diseño */}
      <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-espresso">
            Estados operativos del restaurante
          </h2>
          <span className="text-xs text-cocoa">Sistema visual unificado para salón y cocina</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(MESA_ESTADOS).map(([key, cfg]) => (
            <span
              key={key}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${cfg.badgeClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} />
              Mesa {cfg.label}
            </span>
          ))}
          {Object.entries(PEDIDO_ESTADOS).map(([key, cfg]) => (
            <span
              key={key}
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${cfg.badgeClass}`}
            >
              {cfg.label}
            </span>
          ))}
        </div>
      </section>

      {/* Mapa de módulos */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-espresso">
            Módulos del aplicativo
          </h2>
          <span className="text-xs font-medium text-cocoa">Navegación responsive PC y móvil</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map(({ to, title, description, icon: Icon, accent, step }) => (
            <Link
              key={to}
              to={to}
              className="card-hover btn-press group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card)"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-surface-warm px-2.5 py-0.5 text-[11px] font-semibold text-cocoa">
                    {step}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-lg font-semibold text-espresso">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cocoa">{description}</p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta">
                Abrir vista
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
