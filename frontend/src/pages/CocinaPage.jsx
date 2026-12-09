import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { listComandasCocinaRequest } from "../api/cocina.api";
import { avanzarEstadoPedidoRequest } from "../api/pedidos.api";
import { useAuth } from "../context/AuthContext";
import { formatDateTime } from "../utils/format";

const COLUMNS = [
  {
    key: "pendiente",
    title: "Pendientes",
    shortTitle: "Pendientes",
    subtitle: "Por iniciar en cocina",
    headerAccent: "border-saffron/30 bg-saffron-soft text-saffron",
    dotClass: "bg-saffron",
    nextState: "en_preparacion",
    actionLabel: "Iniciar preparación",
    actionClass: "bg-terracotta hover:bg-terracotta-dark text-white",
    allowedRoles: ["Administrador", "Cocinero"],
    waitingText: "Esperando inicio en cocina",
  },
  {
    key: "en_preparacion",
    title: "En preparación",
    shortTitle: "Preparando",
    subtitle: "En fogón actualmente",
    headerAccent: "border-terracotta/30 bg-terracotta-soft text-terracotta",
    dotClass: "bg-terracotta",
    nextState: "listo",
    actionLabel: "Marcar listo",
    actionClass: "bg-teal hover:bg-teal/90 text-white",
    allowedRoles: ["Administrador", "Cocinero"],
    waitingText: "Preparándose en cocina",
  },
  {
    key: "listo",
    title: "Listos para servir",
    shortTitle: "Listos",
    subtitle: "Esperando entrega en mesa",
    headerAccent: "border-teal/30 bg-teal-soft text-teal",
    dotClass: "bg-teal",
    nextState: "entregado",
    actionLabel: "Confirmar entrega",
    actionClass: "bg-sage hover:bg-sage/90 text-white",
    allowedRoles: ["Administrador", "Mesero"],
    waitingText: "Esperando entrega del mesero",
  },
];

function formatElapsed(iso) {
  if (!iso) return "Recién llegado";
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return "Recién llegado";
  if (diffMin === 1) return "Hace 1 min";
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  return `Hace ${h}h ${m}m`;
}

export default function CocinaPage() {
  const { user } = useAuth();
  const [comandas, setComandas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [mobileTab, setMobileTab] = useState("pendiente");
  const [busyId, setBusyId] = useState(null);

  const loadComandas = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setErrorMsg("");
    try {
      const res = await listComandasCocinaRequest();
      setComandas(res?.data || []);
    } catch (err) {
      setErrorMsg(err.message || "No fue posible cargar las comandas de cocina");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComandas(false);
  }, [loadComandas]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = window.setInterval(() => {
      loadComandas(true);
    }, 10000);
    return () => window.clearInterval(id);
  }, [autoRefresh, loadComandas]);

  const grouped = useMemo(() => {
    const map = { pendiente: [], en_preparacion: [], listo: [] };
    comandas.forEach((c, idx) => {
      const enriched = { ...c, fifoOrder: idx + 1 };
      if (map[c.estado]) {
        map[c.estado].push(enriched);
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
              ? `Mesa #${comanda.mesaNumero} liberada automáticamente (RN-05)`
              : `Entrega confirmada en Mesa #${comanda.mesaNumero}`,
        });
      } else {
        toast.success(`Pedido #${comanda.idPedido} avanzado`, {
          description: `Mesa #${comanda.mesaNumero} → ${
            colCfg.nextState === "en_preparacion" ? "En preparación" : "Listo para servir"
          }`,
        });
      }
      await loadComandas(true);
    } catch (err) {
      toast.error("Transición bloqueada", { description: err.message });
    } finally {
      setBusyId(null);
    }
  };

  const renderTicketCard = (comanda, colCfg) => {
    const canAct = user?.rol && colCfg.allowedRoles.includes(user.rol);
    const isBusy = busyId === comanda.idPedido;

    return (
      <article
        key={comanda.idPedido}
        className="card-hover flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)"
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums rounded-lg bg-espresso px-2 py-0.5 text-[11px] font-bold text-white">
                  FIFO #{comanda.fifoOrder}
                </span>
                <span className="font-display text-lg font-bold text-espresso">
                  Mesa #{comanda.mesaNumero}
                </span>
              </div>
              <p className="mt-1 text-xs text-cocoa">
                Pedido #{comanda.idPedido} · {comanda.mesero}
              </p>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border-warm bg-canvas px-2.5 py-1 text-[11px] font-semibold text-cocoa">
              <Clock className="h-3 w-3" />
              {formatElapsed(comanda.creadoEn)}
            </span>
          </div>

          <ul className="mt-3 space-y-2 border-t border-border-warm pt-3">
            {(comanda.items || []).map((it) => (
              <li
                key={it.idDetallePedido}
                className="rounded-xl border border-border-warm/70 bg-canvas/70 px-3 py-2"
              >
                <div className="flex items-baseline gap-2">
                  <span className="tabular-nums inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-terracotta-soft px-1.5 text-xs font-bold text-terracotta">
                    {it.cantidad}×
                  </span>
                  <span className="text-sm font-bold text-espresso">{it.producto}</span>
                </div>
                {it.notas && (
                  <p className="mt-1 pl-8 text-xs font-medium italic text-saffron">
                    Nota: “{it.notas}”
                  </p>
                )}
              </li>
            ))}
          </ul>

          {comanda.observaciones && (
            <div className="mt-2.5 rounded-xl border border-saffron/25 bg-saffron-soft/50 px-3 py-2 text-xs text-espresso">
              <strong className="text-saffron">Observación:</strong> {comanda.observaciones}
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-border-warm pt-3">
          <p className="mb-2 text-[11px] text-cocoa">
            Ingresó: {formatDateTime(comanda.creadoEn)}
          </p>

          {canAct ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleAdvance(comanda, colCfg)}
              className={`btn-press inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-xs disabled:opacity-60 ${colCfg.actionClass}`}
            >
              {isBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : colCfg.nextState === "en_preparacion" ? (
                <Flame className="h-4 w-4" />
              ) : colCfg.nextState === "listo" ? (
                <BellRing className="h-4 w-4" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {colCfg.actionLabel}
            </button>
          ) : (
            <div className="rounded-xl border border-border-warm bg-canvas px-3 py-2 text-center text-xs font-medium text-cocoa">
              {colCfg.waitingText}
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-terracotta uppercase">
            Cocina · Orden Cronológico FIFO
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Tablero de Cocina
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Comandas activas ordenadas por llegada (RN-04: flujo secuencial obligatorio).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`btn-press inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
              autoRefresh
                ? "border-sage/30 bg-sage-soft text-sage"
                : "border-border-warm bg-surface text-cocoa"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                autoRefresh ? "animate-pulse bg-sage" : "bg-cocoa/40"
              }`}
            />
            {autoRefresh ? "Auto-actualizar (10s)" : "Auto-actualización pausada"}
          </button>

          <button
            type="button"
            onClick={() => loadComandas(false)}
            disabled={loading}
            className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-xs font-semibold text-cocoa hover:bg-surface-warm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Pendientes</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-saffron">
            {grouped.pendiente.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">En preparación</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-terracotta">
            {grouped.en_preparacion.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Listos para servir</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-teal">
            {grouped.listo.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Total en cola</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-espresso">
            {comandas.length}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-sm text-terracotta"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border-warm bg-surface py-16 text-sm text-cocoa">
          <Loader2 className="h-5 w-5 animate-spin text-terracotta" />
          Cargando comandas activas…
        </div>
      ) : comandas.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface py-16 text-center shadow-(--shadow-card)">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft text-sage">
            <ChefHat className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-3 text-xl font-bold text-espresso">
            Sin comandas pendientes
          </h2>
          <p className="mt-1 text-sm text-cocoa">
            Cuando se registre un nuevo pedido desde el salón aparecerá aquí automáticamente.
          </p>
        </div>
      ) : (
        <>
          {/* Selector de pestañas en móvil */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border-warm bg-surface p-1.5 lg:hidden">
            {COLUMNS.map((col) => (
              <button
                key={col.key}
                type="button"
                onClick={() => setMobileTab(col.key)}
                className={`cursor-pointer rounded-xl px-2 py-2 text-xs font-semibold ${
                  mobileTab === col.key
                    ? "bg-terracotta text-white"
                    : "text-cocoa hover:bg-canvas"
                }`}
              >
                {col.shortTitle} ({grouped[col.key].length})
              </button>
            ))}
          </div>

          {/* Columnas Kanban-FIFO (3 en escritorio, pestaña activa en móvil) */}
          <div className="grid gap-5 lg:grid-cols-3">
            {COLUMNS.map((col) => {
              const items = grouped[col.key];
              const isVisibleMobile = mobileTab === col.key;
              return (
                <section
                  key={col.key}
                  className={`${isVisibleMobile ? "block" : "hidden"} space-y-3 lg:block`}
                >
                  <div
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${col.headerAccent}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${col.dotClass}`} />
                      <div>
                        <h2 className="font-display text-base font-bold">{col.title}</h2>
                        <p className="text-[11px] opacity-80">{col.subtitle}</p>
                      </div>
                    </div>
                    <span className="tabular-nums rounded-full bg-surface px-2.5 py-0.5 text-xs font-bold text-espresso">
                      {items.length}
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-border-warm bg-surface/60 px-4 py-10 text-center text-xs text-cocoa">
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
