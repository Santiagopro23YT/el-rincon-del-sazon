import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock,
  LayoutGrid,
  RefreshCw,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { listComandasCocinaRequest } from "../api/cocina.api";
import { listMesasRequest } from "../api/mesas.api";
import { listProductosRequest } from "../api/menu.api";
import { getReporteVentasRequest } from "../api/reportes.api";
import {
  formatClock,
  formatCOP,
  formatElapsedShort,
  formatLongDate,
  getElapsedMinutes,
  MESA_ESTADOS,
  PEDIDO_ESTADOS,
  pluralize,
} from "../utils/format";

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getSlaBadgeClass(minutes) {
  if (minutes >= 20) {
    return "border-danger/30 bg-danger-soft text-danger";
  }
  if (minutes >= 10) {
    return "border-saffron/30 bg-saffron-soft text-saffron-ink";
  }
  return "border-border-warm bg-surface-inset text-cocoa";
}

export default function HomeStatusPage() {
  const [mesas, setMesas] = useState([]);
  const [comandas, setComandas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventasHoy, setVentasHoy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [partialError, setPartialError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadShiftOverview = useCallback(async (notify = false, signal) => {
    if (notify) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setPartialError("");

    const hoy = todayISO();
    const results = await Promise.allSettled([
      listMesasRequest({}, signal),
      listComandasCocinaRequest({}, signal),
      listProductosRequest({}, signal),
      getReporteVentasRequest({ inicio: hoy, fin: hoy }, signal),
    ]);

    if (signal?.aborted) return;

    const [mesasRes, comandasRes, productosRes, ventasRes] = results;
    let failedCount = 0;

    if (mesasRes.status === "fulfilled") {
      setMesas(mesasRes.value?.data || []);
    } else {
      failedCount += 1;
    }

    if (comandasRes.status === "fulfilled") {
      setComandas(comandasRes.value?.data || []);
    } else {
      failedCount += 1;
    }

    if (productosRes.status === "fulfilled") {
      setProductos(productosRes.value?.data || []);
    } else {
      failedCount += 1;
    }

    if (ventasRes.status === "fulfilled") {
      setVentasHoy(ventasRes.value?.data?.resumen || null);
    } else {
      failedCount += 1;
    }

    setLastUpdated(new Date());
    setNowMs(Date.now());
    setLoading(false);
    setRefreshing(false);

    if (failedCount === results.length) {
      const msg = "No fue posible cargar el resumen del turno. Verifica la conexión e intenta de nuevo.";
      setPartialError(msg);
      if (notify) toast.error("Sin respuesta del servidor", { description: msg });
    } else if (failedCount > 0) {
      setPartialError("Algunos indicadores del turno no respondieron; los demás datos están actualizados.");
      if (notify) toast.warning("Resumen actualizado parcialmente");
    } else if (notify) {
      toast.success("Resumen del turno actualizado");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadShiftOverview(false, controller.signal);
    return () => controller.abort();
  }, [loadShiftOverview]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const mesaStats = useMemo(() => {
    const total = mesas.length;
    const ocupadas = mesas.filter((m) => m.estado === "ocupada").length;
    const disponibles = mesas.filter((m) => m.estado === "disponible").length;
    const reservadas = mesas.filter((m) => m.estado === "reservada").length;
    return { total, ocupadas, disponibles, reservadas };
  }, [mesas]);

  const cocinaStats = useMemo(() => {
    const listos = comandas.filter((c) => c.estado === "listo");
    const preparando = comandas.filter((c) => c.estado === "en_preparacion");
    const pendientes = comandas.filter((c) => c.estado === "pendiente");
    return {
      total: comandas.length,
      listos,
      preparando,
      pendientes,
    };
  }, [comandas]);

  const mesasConListos = useMemo(() => {
    const set = new Set();
    cocinaStats.listos.forEach((c) => {
      if (c.mesaNumero !== undefined && c.mesaNumero !== null) {
        set.add(String(c.mesaNumero));
      }
    });
    return set;
  }, [cocinaStats.listos]);

  const productosStats = useMemo(() => {
    const activos = productos.filter((p) => p.activo !== false);
    const agotados = activos.filter((p) => !p.disponible);
    return { totalActivos: activos.length, agotados };
  }, [productos]);

  const comandasEnCurso = useMemo(() => {
    return [...cocinaStats.pendientes, ...cocinaStats.preparando].sort(
      (a, b) => new Date(a.creadoEn || 0).getTime() - new Date(b.creadoEn || 0).getTime()
    );
  }, [cocinaStats.pendientes, cocinaStats.preparando]);

  const resumenVentas = ventasHoy || {
    totalVentas: 0,
    cantidadPedidosEntregados: 0,
    ticketPromedio: 0,
  };

  return (
    <div className="space-y-6">
      {/* Encabezado limpio del turno (sin kicker sobre H1) */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Resumen del turno
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-cocoa">
            <span>{formatLongDate()}</span>
            {lastUpdated && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs text-cocoa">
                  Actualizado {formatClock(lastUpdated)}
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadShiftOverview(true)}
            disabled={loading || refreshing}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-espresso hover:bg-surface-inset disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Actualizar
          </button>
          <Link
            to="/mesas"
            className="btn-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-brand-dark"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            Abrir salón
          </Link>
        </div>
      </header>

      {partialError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{partialError}</span>
        </div>
      )}

      {/* Franja unificada de 4 indicadores en vivo */}
      <section
        aria-label="Indicadores del turno"
        className="grid grid-cols-1 divide-y divide-border-warm overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-card) sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        {/* Ventas de hoy */}
        <Link
          to="/reportes"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-inset sm:border-r sm:border-b sm:border-border-warm lg:border-r-0 lg:border-b-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-cocoa">Ventas de hoy</span>
            <ArrowRight
              className="h-4 w-4 text-cocoa transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          {loading ? (
            <div className="mt-3 space-y-2">
              <div className="skeleton h-8 w-32" />
              <div className="skeleton h-3.5 w-24" />
            </div>
          ) : (
            <div className="mt-2.5">
              <p className="tabular-nums text-2xl font-bold tracking-tight text-espresso">
                {formatCOP(resumenVentas.totalVentas)}
              </p>
              <p className="mt-1 text-xs text-cocoa">
                {pluralize(resumenVentas.cantidadPedidosEntregados, "pedido entregado", "pedidos entregados")}
              </p>
            </div>
          )}
        </Link>

        {/* Mesas ocupadas */}
        <Link
          to="/mesas"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-inset sm:border-b sm:border-border-warm lg:border-b-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-cocoa">Mesas ocupadas</span>
            <ArrowRight
              className="h-4 w-4 text-cocoa transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          {loading ? (
            <div className="mt-3 space-y-2">
              <div className="skeleton h-8 w-20" />
              <div className="skeleton h-3.5 w-28" />
            </div>
          ) : (
            <div className="mt-2.5">
              <p className="tabular-nums text-2xl font-bold tracking-tight text-espresso">
                {mesaStats.ocupadas}
                <span className="text-base font-medium text-cocoa"> / {mesaStats.total}</span>
              </p>
              <p className="mt-1 text-xs text-cocoa">
                {mesaStats.disponibles} disponibles · {mesaStats.reservadas} reservadas
              </p>
            </div>
          )}
        </Link>

        {/* Comandas activas */}
        <Link
          to="/cocina"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-inset sm:border-r sm:border-border-warm lg:border-r-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-cocoa">Comandas activas</span>
            <ArrowRight
              className="h-4 w-4 text-cocoa transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          {loading ? (
            <div className="mt-3 space-y-2">
              <div className="skeleton h-8 w-16" />
              <div className="skeleton h-3.5 w-36" />
            </div>
          ) : (
            <div className="mt-2.5">
              <p className="tabular-nums text-2xl font-bold tracking-tight text-espresso">
                {cocinaStats.total}
              </p>
              <p className="mt-1 text-xs text-cocoa">
                {cocinaStats.listos.length} listas · {cocinaStats.preparando.length} en fogón ·{" "}
                {cocinaStats.pendientes.length} pendientes
              </p>
            </div>
          )}
        </Link>

        {/* Platos agotados */}
        <Link
          to="/menu"
          className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface-inset"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-cocoa">Platos agotados</span>
            <ArrowRight
              className="h-4 w-4 text-cocoa transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
              aria-hidden="true"
            />
          </div>
          {loading ? (
            <div className="mt-3 space-y-2">
              <div className="skeleton h-8 w-14" />
              <div className="skeleton h-3.5 w-28" />
            </div>
          ) : (
            <div className="mt-2.5">
              <p
                className={`tabular-nums text-2xl font-bold tracking-tight ${
                  productosStats.agotados.length > 0 ? "text-saffron-ink" : "text-laurel"
                }`}
              >
                {productosStats.agotados.length}
              </p>
              <p className="mt-1 text-xs text-cocoa">
                De {pluralize(productosStats.totalActivos, "plato activo", "platos activos")} en carta
              </p>
            </div>
          )}
        </Link>
      </section>

      {/* Bloque operativo principal */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Columna izquierda: Atención inmediata */}
        <section
          aria-labelledby="attention-heading"
          className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="attention-heading" className="text-lg font-bold tracking-tight text-espresso">
                Atención inmediata
              </h2>
              <p className="mt-0.5 text-xs text-cocoa">
                Comandas listas en pase y pedidos en curso ordenados por tiempo de espera.
              </p>
            </div>
            <Link
              to="/cocina"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark"
            >
              Ver cocina
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-5 space-y-3">
              {[1, 2, 3].map((row) => (
                <div key={row} className="rounded-xl bg-surface-inset p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="skeleton h-4 w-32" />
                    <div className="skeleton h-5 w-16 rounded-full" />
                  </div>
                  <div className="skeleton mt-2.5 h-3.5 w-3/4" />
                </div>
              ))}
            </div>
          ) : cocinaStats.total === 0 ? (
            <div className="mt-5 rounded-xl bg-surface-inset px-5 py-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-laurel-soft text-laurel">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-espresso">
                Sin comandas pendientes por atender
              </p>
              <p className="mt-1 text-xs text-cocoa">
                Cuando el salón envíe nuevos pedidos aparecerán aquí por orden de urgencia.
              </p>
              <Link
                to="/mesas"
                className="btn-press mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-4 py-2 text-xs font-semibold text-espresso hover:bg-surface-warm"
              >
                Ir a Mesas y Pedidos
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* 1. Listos para servir (prioridad Teal) */}
              {cocinaStats.listos.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal">
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Listos en pase ({cocinaStats.listos.length})
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {cocinaStats.listos.map((comanda) => {
                      const mins = getElapsedMinutes(comanda.creadoEn, nowMs);
                      return (
                        <li
                          key={comanda.idPedido}
                          className="flex flex-col gap-3 rounded-xl bg-teal-soft/75 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-espresso">
                                Mesa {comanda.mesaNumero}
                              </span>
                              <span className="font-mono text-xs font-semibold text-teal">
                                #{comanda.idPedido}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full border border-teal/25 bg-surface px-2.5 py-0.5 font-mono text-xs font-semibold text-teal">
                                <Clock className="h-3 w-3" aria-hidden="true" />
                                {formatElapsedShort(comanda.creadoEn, nowMs)}
                              </span>
                              {mins >= 20 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                                  Demorado
                                </span>
                              )}
                            </div>
                            <p className="mt-1 truncate text-xs text-cocoa">
                              {(comanda.items || [])
                                .map((it) => `${it.cantidad}× ${it.producto}`)
                                .join(" · ") || "Comanda lista para entrega"}
                            </p>
                          </div>

                          <Link
                            to="/mesas"
                            className="btn-press inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
                          >
                            Entregar en salón
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* 2. Comandas en cocina (ordenadas de la más antigua a la más reciente) */}
              {comandasEnCurso.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-cocoa">
                    <ChefHat className="h-4 w-4" aria-hidden="true" />
                    <span>En cocina ({comandasEnCurso.length})</span>
                  </div>

                  <ul className="divide-y divide-border-warm rounded-xl bg-surface-inset">
                    {comandasEnCurso.slice(0, 6).map((comanda) => {
                      const mins = getElapsedMinutes(comanda.creadoEn, nowMs);
                      const stateCfg = PEDIDO_ESTADOS[comanda.estado] || PEDIDO_ESTADOS.pendiente;
                      return (
                        <li
                          key={comanda.idPedido}
                          className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-espresso">
                                Mesa {comanda.mesaNumero}
                              </span>
                              <span className="font-mono text-xs text-cocoa">
                                #{comanda.idPedido}
                              </span>
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${stateCfg.badgeClass}`}
                              >
                                {stateCfg.label}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-xs text-cocoa">
                              {(comanda.items || [])
                                .map((it) => `${it.cantidad}× ${it.producto}`)
                                .join(" · ")}
                            </p>
                          </div>

                          <span
                            className={`inline-flex shrink-0 items-center gap-1 self-start rounded-full border px-2.5 py-1 font-mono text-xs font-semibold sm:self-center ${getSlaBadgeClass(mins)}`}
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatElapsedShort(comanda.creadoEn, nowMs)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Columna derecha: Salón rápido y estado de la carta */}
        <div className="space-y-6 lg:col-span-5">
          {/* Mapa compacto del salón */}
          <section
            aria-labelledby="floor-heading"
            className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="floor-heading" className="text-lg font-bold tracking-tight text-espresso">
                Estado del salón
              </h2>
              <Link
                to="/mesas"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark"
              >
                Gestionar
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="skeleton h-16 rounded-xl" />
                ))}
              </div>
            ) : mesas.length === 0 ? (
              <p className="mt-4 rounded-xl bg-surface-inset p-4 text-xs text-cocoa">
                Aún no hay mesas registradas en el salón.
              </p>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {mesas.map((mesa) => {
                    const cfg = MESA_ESTADOS[mesa.estado] || MESA_ESTADOS.disponible;
                    const hasReady = mesasConListos.has(String(mesa.numero));
                    return (
                      <Link
                        key={mesa.idMesa}
                        to="/mesas"
                        className={`btn-press relative flex flex-col justify-between rounded-xl border p-2.5 text-left ${
                          hasReady
                            ? "border-teal/40 bg-teal-soft text-espresso"
                            : mesa.estado === "ocupada"
                              ? "border-occupied/20 bg-occupied-soft text-occupied"
                              : mesa.estado === "reservada"
                                ? "border-saffron/30 bg-saffron-soft text-saffron-ink"
                                : "border-laurel/20 bg-laurel-soft/60 text-laurel"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="tabular-nums text-sm font-bold text-espresso">
                            M{mesa.numero}
                          </span>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              hasReady ? "bg-teal" : cfg.dotClass
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                        <span className="mt-1.5 truncate text-xs font-medium">
                          {hasReady ? "Listo" : cfg.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-cocoa">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-laurel" aria-hidden="true" />
                    Disponible
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-occupied" aria-hidden="true" />
                    Ocupada
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-saffron" aria-hidden="true" />
                    Reservada
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-teal" aria-hidden="true" />
                    Plato listo
                  </span>
                </div>
              </>
            )}
          </section>

          {/* Platos agotados hoy */}
          <section
            aria-labelledby="stock-heading"
            className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) sm:p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="stock-heading" className="text-lg font-bold tracking-tight text-espresso">
                Disponibilidad de carta
              </h2>
              <Link
                to="/menu"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-brand-dark"
              >
                Abrir menú
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <div className="mt-4 space-y-2.5">
                <div className="skeleton h-12 w-full rounded-xl" />
                <div className="skeleton h-12 w-full rounded-xl" />
              </div>
            ) : productosStats.agotados.length === 0 ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-laurel-soft/70 p-4 text-laurel">
                <UtensilsCrossed className="h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="text-sm font-medium">
                  Todos los platos activos están disponibles para ordenar.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-saffron-ink">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {pluralize(
                      productosStats.agotados.length,
                      "plato marcado como agotado",
                      "platos marcados como agotados"
                    )}
                  </span>
                </div>

                <ul className="divide-y divide-border-warm rounded-xl bg-surface-inset">
                  {productosStats.agotados.slice(0, 5).map((prod) => (
                    <li
                      key={prod.idProducto}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-espresso">
                          {prod.nombre}
                        </p>
                        {prod.categoriaNombre && (
                          <p className="truncate text-xs text-cocoa">{prod.categoriaNombre}</p>
                        )}
                      </div>
                      <span className="tabular-nums shrink-0 text-xs font-semibold text-cocoa">
                        {formatCOP(prod.precio)}
                      </span>
                    </li>
                  ))}
                </ul>

                {productosStats.agotados.length > 5 && (
                  <p className="text-xs text-cocoa">
                    +{productosStats.agotados.length - 5} platos agotados adicionales en Menú.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
