import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Loader2,
  Pause,
  Play,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { listComandasCocinaRequest } from "../api/cocina.api";
import { avanzarEstadoPedidoRequest } from "../api/pedidos.api";
import { useAuth } from "../context/AuthContext";
import {
  formatClock,
  formatDateTime,
  formatElapsedShort,
  getElapsedMinutes,
  pluralize,
} from "../utils/format";

const COLUMNS = [
  {
    key: "pendiente",
    title: "Pendientes",
    shortTitle: "Pendientes",
    subtitle: "Por iniciar en fogón",
    headerClass: "border-saffron/30 bg-saffron-soft text-saffron-ink",
    dotClass: "bg-saffron",
    nextState: "en_preparacion",
    nextTabLabel: "Ver en preparación",
    actionLabel: "Iniciar preparación",
    actionClass: "bg-copper hover:opacity-95 text-white",
    allowedRoles: ["Administrador", "Cocinero"],
    waitingText: "Esperando inicio en cocina",
  },
  {
    key: "en_preparacion",
    title: "En preparación",
    shortTitle: "Fogón",
    subtitle: "En cocción ahora",
    headerClass: "border-copper/30 bg-copper-soft text-copper-ink",
    dotClass: "bg-copper",
    nextState: "listo",
    nextTabLabel: "Ver en listos",
    actionLabel: "Marcar listo",
    actionClass: "bg-teal hover:opacity-95 text-white",
    allowedRoles: ["Administrador", "Cocinero"],
    waitingText: "Preparándose en cocina",
  },
  {
    key: "listo",
    title: "Listos para servir",
    shortTitle: "Listos",
    subtitle: "Esperando pase al salón",
    headerClass: "border-teal/30 bg-teal-soft text-teal",
    dotClass: "bg-teal",
    nextState: "entregado",
    nextTabLabel: "",
    actionLabel: "Confirmar entrega",
    actionClass: "bg-laurel hover:opacity-95 text-white",
    allowedRoles: ["Administrador", "Mesero"],
    waitingText: "Esperando entrega del mesero",
  },
];

function getSlaHeaderStyle(minutes) {
  if (minutes >= 20) {
    return {
      bar: "border-danger/30 bg-danger-soft text-danger",
      pill: "bg-danger text-white",
      label: "Demorado",
    };
  }
  if (minutes >= 10) {
    return {
      bar: "border-saffron/30 bg-saffron-soft text-saffron-ink",
      pill: "bg-saffron text-white",
      label: "Atención",
    };
  }
  return {
    bar: "border-border-warm bg-surface-inset text-espresso",
    pill: "bg-rail text-rail-ink",
    label: "",
  };
}

export default function CocinaPage() {
  const { user } = useAuth();
  const [comandas, setComandas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [syncError, setSyncError] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [mobileTab, setMobileTab] = useState("pendiente");
  const [busyId, setBusyId] = useState(null);
  const [lastSynced, setLastSynced] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadComandas = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
      setErrorMsg("");
    }

    try {
      const res = await listComandasCocinaRequest();
      setComandas(res?.data || []);
      setLastSynced(new Date());
      setNowMs(Date.now());
      setSyncError(false);
      setErrorMsg("");
    } catch (err) {
      if (silent) {
        setSyncError(true);
      } else {
        setErrorMsg(err.message || "No fue posible cargar las comandas de cocina.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadComandas(false);
  }, [loadComandas]);

  // Polling inteligente cada 10s: se pausa automáticamente cuando la pestaña está oculta
  useEffect(() => {
    if (!autoRefresh) return undefined;

    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      loadComandas(true);
    }, 10000);

    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && !document.hidden) {
        loadComandas(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [autoRefresh, loadComandas]);

  // Ticker local cada 15s para mantener relojes y alertas SLA en vivo aunque se pause auto-refresh
  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Agrupación con numeración local por etapa ("Cola #1", "Cola #2", ...)
  const grouped = useMemo(() => {
    const map = { pendiente: [], en_preparacion: [], listo: [] };
    comandas.forEach((c) => {
      if (map[c.estado]) {
        map[c.estado].push({
          ...c,
          stageOrder: map[c.estado].length + 1,
        });
      }
    });
    return map;
  }, [comandas]);

  const handleAdvance = async (comanda, colCfg) => {
    setBusyId(comanda.idPedido);
    try {
      const res = await avanzarEstadoPedidoRequest(comanda.idPedido, colCfg.nextState);
      if (colCfg.nextState === "entregado") {
        toast.success(`Pedido #${comanda.idPedido} entregado`, {
          description:
            res.data.mesaEstado === "disponible"
              ? `Mesa ${comanda.mesaNumero} liberada automáticamente`
              : `Entrega confirmada en Mesa ${comanda.mesaNumero}`,
        });
      } else {
        const nextLabel =
          colCfg.nextState === "en_preparacion" ? "En preparación" : "Listo para servir";
        toast.success(`Mesa ${comanda.mesaNumero} · ${nextLabel}`, {
          description: `Pedido #${comanda.idPedido} avanzó de etapa`,
          action: colCfg.nextTabLabel
            ? {
                label: colCfg.nextTabLabel,
                onClick: () => setMobileTab(colCfg.nextState),
              }
            : undefined,
        });
      }
      await loadComandas(true);
    } catch (err) {
      toast.error("No se pudo avanzar la comanda", { description: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const renderTicketCard = (comanda, colCfg) => {
    const canAct = user?.rol && colCfg.allowedRoles.includes(user.rol);
    const isBusy = busyId === comanda.idPedido;
    const elapsedMin = getElapsedMinutes(comanda.creadoEn, nowMs);
    const sla = getSlaHeaderStyle(elapsedMin);

    return (
      <article
        key={comanda.idPedido}
        className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-card)"
      >
        <div>
          {/* Cabecera SLA de alto contraste */}
          <div
            className={`flex items-center justify-between gap-2 border-b px-4 py-3 ${sla.bar}`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${sla.pill}`}
              >
                Cola #{comanda.stageOrder}
              </span>
              <span className="truncate text-base font-bold text-espresso">
                Mesa {comanda.mesaNumero}
              </span>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-2.5 py-0.5 font-mono text-xs font-bold text-espresso shadow-2xs">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{formatElapsedShort(comanda.creadoEn, nowMs)}</span>
            </span>
          </div>

          <div className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cocoa">
              <span>
                Pedido <span className="font-mono font-semibold text-espresso">#{comanda.idPedido}</span>{" "}
                · {comanda.mesero}
              </span>
              {sla.label && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    elapsedMin >= 20
                      ? "bg-danger-soft text-danger"
                      : "bg-saffron-soft text-saffron-ink"
                  }`}
                >
                  {sla.label}
                </span>
              )}
            </div>

            {/* Ítems legibles a distancia (16–18px font-semibold) */}
            <ul className="mt-3 divide-y divide-border-warm rounded-xl bg-surface-inset">
              {(comanda.items || []).map((it) => (
                <li key={it.idDetallePedido} className="px-3.5 py-3">
                  <div className="flex items-baseline gap-2.5">
                    <span className="inline-flex min-w-8 shrink-0 items-center justify-center rounded-lg bg-rail px-2 py-0.5 font-mono text-sm font-bold text-rail-ink">
                      {it.cantidad}×
                    </span>
                    <span className="text-base leading-snug font-semibold text-espresso sm:text-[17px]">
                      {it.producto}
                    </span>
                  </div>
                  {it.notas && (
                    <p className="mt-2 rounded-lg border border-saffron/30 bg-saffron-soft px-3 py-1.5 text-xs font-semibold text-saffron-ink">
                      Nota: {it.notas}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            {comanda.observaciones && (
              <div className="mt-3 rounded-xl border border-saffron/35 bg-saffron-soft px-3.5 py-2.5 text-sm font-medium text-espresso">
                <strong className="font-bold text-saffron-ink">Observación:</strong>{" "}
                {comanda.observaciones}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border-warm px-4 pt-3 pb-4">
          <p className="mb-3 font-mono text-xs text-cocoa">
            Ingresó {formatDateTime(comanda.creadoEn)}
          </p>

          {canAct ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleAdvance(comanda, colCfg)}
              className={`btn-press inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold shadow-xs disabled:opacity-60 ${colCfg.actionClass}`}
            >
              {isBusy ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
              ) : colCfg.nextState === "en_preparacion" ? (
                <Flame className="h-4.5 w-4.5" aria-hidden="true" />
              ) : colCfg.nextState === "listo" ? (
                <BellRing className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
              )}
              {colCfg.actionLabel}
            </button>
          ) : (
            <div className="flex min-h-11 items-center justify-center rounded-xl bg-surface-inset px-3 py-2 text-center text-xs font-semibold text-cocoa">
              {colCfg.waitingText}
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-4">
      {/* Barra superior KDS compacta (~52px, sin KPIs redundantes ni kicker) */}
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-warm bg-surface px-4 py-2.5 shadow-(--shadow-card)">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-lg font-bold tracking-tight text-espresso sm:text-xl">
            Tablero de Cocina
          </h1>
          <span className="tabular-nums rounded-full bg-rail px-2.5 py-0.5 font-mono text-xs font-semibold text-rail-ink">
            {loading ? "…" : pluralize(comandas.length, "activa", "activas")}
          </span>
          {lastSynced && (
            <span className="font-mono text-xs text-cocoa">
              Sinc. {formatClock(lastSynced)}
            </span>
          )}
          {syncError && (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-full border border-danger/30 bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger"
            >
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Reintentando…
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            aria-pressed={autoRefresh}
            className={`btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              autoRefresh
                ? "border-laurel/30 bg-laurel-soft text-laurel"
                : "border-border-warm bg-surface-inset text-cocoa hover:text-espresso"
            }`}
          >
            {autoRefresh ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{autoRefresh ? "Auto 10s" : "En pausa"}</span>
          </button>

          <button
            type="button"
            onClick={() => loadComandas(true)}
            disabled={loading || refreshing}
            className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-inset disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Actualizar
          </button>
        </div>
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {[1, 2, 3].map((colIdx) => (
            <div key={colIdx} className="space-y-3">
              <div className="skeleton h-14 w-full rounded-2xl" />
              <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
                <div className="skeleton h-6 w-32" />
                <div className="skeleton mt-3 h-16 w-full rounded-xl" />
                <div className="skeleton mt-4 h-12 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : comandas.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface px-6 py-16 text-center shadow-(--shadow-card)">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-laurel-soft text-laurel">
            <ChefHat className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-espresso">
            Sin comandas activas
          </h2>
          <p className="mt-1.5 text-sm text-cocoa">
            Cuando el salón envíe un nuevo pedido aparecerá aquí automáticamente por orden de
            llegada.
          </p>
        </div>
      ) : (
        <>
          {/* Selector de etapa en móvil */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border-warm bg-surface p-1.5 shadow-(--shadow-card) lg:hidden">
            {COLUMNS.map((col) => {
              const active = mobileTab === col.key;
              return (
                <button
                  key={col.key}
                  type="button"
                  onClick={() => setMobileTab(col.key)}
                  aria-pressed={active}
                  className={`btn-press flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold ${
                    active ? "bg-rail text-rail-ink" : "text-cocoa hover:bg-surface-inset"
                  }`}
                >
                  <span>{col.shortTitle}</span>
                  <span
                    className={`tabular-nums rounded-full px-1.5 py-0.5 text-xs font-bold ${
                      active ? "bg-white/15 text-rail-ink" : "bg-surface-inset text-espresso"
                    }`}
                  >
                    {grouped[col.key].length}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Columnas KDS (3 en escritorio, etapa activa en móvil) */}
          <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
            {COLUMNS.map((col) => {
              const items = grouped[col.key];
              const isVisibleMobile = mobileTab === col.key;
              return (
                <section
                  key={col.key}
                  aria-label={col.title}
                  className={`${isVisibleMobile ? "block" : "hidden"} space-y-3 lg:block`}
                >
                  <div
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${col.headerClass}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${col.dotClass}`}
                        aria-hidden="true"
                      />
                      <div>
                        <h2 className="text-base font-bold leading-tight">{col.title}</h2>
                        <p className="text-xs opacity-90">{col.subtitle}</p>
                      </div>
                    </div>
                    <span className="tabular-nums rounded-full bg-surface px-2.5 py-0.5 font-mono text-xs font-bold text-espresso">
                      {items.length}
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border-warm bg-surface/75 px-4 py-10 text-center text-xs font-medium text-cocoa">
                      No hay comandas en esta etapa.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {items.map((comanda) => renderTicketCard(comanda, col))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
