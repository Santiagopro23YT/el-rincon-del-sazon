import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  Award,
  Calendar,
  DollarSign,
  Loader2,
  ReceiptText,
  RefreshCw,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  getPlatosMasSolicitadosRequest,
  getReporteVentasRequest,
} from "../api/reportes.api";
import { formatCOP } from "../utils/format";

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function daysAgoISO(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ReportesPage() {
  const [inicio, setInicio] = useState("");
  const [fin, setFin] = useState("");
  const [ventas, setVentas] = useState(null);
  const [platos, setPlatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadReports = useCallback(async (rangeInicio, rangeFin) => {
    if (rangeInicio && rangeFin && rangeInicio > rangeFin) {
      const msg = "La fecha inicial no puede ser posterior a la fecha final.";
      setErrorMsg(msg);
      toast.error("Rango inválido", { description: msg });
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      const [ventasRes, platosRes] = await Promise.all([
        getReporteVentasRequest({ inicio: rangeInicio, fin: rangeFin }),
        getPlatosMasSolicitadosRequest({ inicio: rangeInicio, fin: rangeFin, limit: 10 }),
      ]);
      setVentas(ventasRes?.data || null);
      setPlatos(platosRes?.data?.platos || []);
    } catch (err) {
      setErrorMsg(err.message || "No fue posible consultar los reportes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports("", "");
  }, [loadReports]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    loadReports(inicio, fin);
  };

  const applyPreset = (presetInicio, presetFin) => {
    setInicio(presetInicio);
    setFin(presetFin);
    loadReports(presetInicio, presetFin);
  };

  const resumen = ventas?.resumen || {
    totalVentas: 0,
    cantidadPedidosEntregados: 0,
    ticketPromedio: 0,
    pedidosCancelados: 0,
  };
  const ventasPorDia = ventas?.ventasPorDia || [];

  const maxDiaVentas = useMemo(
    () => Math.max(...ventasPorDia.map((d) => Number(d.totalVentas || 0)), 1),
    [ventasPorDia]
  );

  const maxPlatoQty = useMemo(
    () => Math.max(...platos.map((p) => Number(p.cantidadVendida || 0)), 1),
    [platos]
  );

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-terracotta uppercase">
            Administración · Analítica
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Reportes Administrativos
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Consolidado de ventas entregadas y ranking de platos conservando histórico (RN-06).
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadReports(inicio, fin)}
          disabled={loading}
          className="btn-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-xs font-semibold text-cocoa hover:bg-surface-warm"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      {/* Filtro por rango de fechas */}
      <form
        onSubmit={handleApplyFilter}
        className="space-y-3 rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-espresso">
            <Calendar className="h-3.5 w-3.5 text-terracotta" />
            Período rápido:
          </span>
          {[
            { label: "Todo el histórico", i: "", f: "" },
            { label: "Hoy", i: todayISO(), f: todayISO() },
            { label: "Últimos 7 días", i: daysAgoISO(7), f: todayISO() },
            { label: "Últimos 30 días", i: daysAgoISO(30), f: todayISO() },
          ].map((p) => {
            const active = inicio === p.i && fin === p.f;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => applyPreset(p.i, p.f)}
                className={`btn-press cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
                  active
                    ? "border-terracotta bg-terracotta text-white"
                    : "border-border-warm bg-canvas text-cocoa hover:text-espresso"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1">
            <label htmlFor="rep-inicio" className="block text-xs font-semibold text-cocoa">
              Fecha inicio
            </label>
            <input
              id="rep-inicio"
              type="date"
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3 py-2 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
          </div>
          <div className="flex-1 space-y-1">
            <label htmlFor="rep-fin" className="block text-xs font-semibold text-cocoa">
              Fecha fin
            </label>
            <input
              id="rep-fin"
              type="date"
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3 py-2 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-press cursor-pointer rounded-xl bg-terracotta px-5 py-2.5 text-xs font-semibold text-white hover:bg-terracotta-dark disabled:opacity-60"
          >
            Consultar rango
          </button>
        </div>
      </form>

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
          Generando reportes gerenciales…
        </div>
      ) : (
        <>
          {/* 4 KPIs gerenciales */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
              <div className="flex items-center justify-between text-xs font-medium text-cocoa">
                <span>Ventas entregadas</span>
                <DollarSign className="h-4 w-4 text-sage" />
              </div>
              <p className="tabular-nums font-display mt-2 text-2xl font-bold text-espresso">
                {formatCOP(resumen.totalVentas)}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
              <div className="flex items-center justify-between text-xs font-medium text-cocoa">
                <span>Pedidos entregados</span>
                <ReceiptText className="h-4 w-4 text-terracotta" />
              </div>
              <p className="tabular-nums font-display mt-2 text-2xl font-bold text-espresso">
                {resumen.cantidadPedidosEntregados}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
              <div className="flex items-center justify-between text-xs font-medium text-cocoa">
                <span>Ticket promedio</span>
                <TrendingUp className="h-4 w-4 text-teal" />
              </div>
              <p className="tabular-nums font-display mt-2 text-2xl font-bold text-espresso">
                {formatCOP(resumen.ticketPromedio)}
              </p>
            </div>

            <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
              <div className="flex items-center justify-between text-xs font-medium text-cocoa">
                <span>Cancelados</span>
                <XCircle className="h-4 w-4 text-cocoa" />
              </div>
              <p className="tabular-nums font-display mt-2 text-2xl font-bold text-cocoa">
                {resumen.pedidosCancelados}
              </p>
            </div>
          </div>

          {/* Detalle analítico en dos columnas */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Ventas por día */}
            <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) lg:col-span-6">
              <div className="flex items-center justify-between border-b border-border-warm pb-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-espresso">
                    Ventas por día
                  </h2>
                  <p className="text-xs text-cocoa">
                    Ingresos efectivos de pedidos entregados (HU-12)
                  </p>
                </div>
                <span className="rounded-full bg-surface-warm px-2.5 py-0.5 text-xs font-semibold text-cocoa">
                  {ventasPorDia.length} día(s)
                </span>
              </div>

              {ventasPorDia.length === 0 ? (
                <div className="py-12 text-center text-xs text-cocoa">
                  No se registran pedidos entregados en el rango consultado.
                </div>
              ) : (
                <div className="mt-4 space-y-3.5">
                  {ventasPorDia.map((dia) => {
                    const pct = Math.max(
                      8,
                      Math.round((Number(dia.totalVentas) / maxDiaVentas) * 100)
                    );
                    return (
                      <div key={dia.fecha} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-bold text-espresso">{dia.fecha}</span>
                          <span className="tabular-nums text-cocoa">
                            {dia.cantidadPedidos} pedido(s) ·{" "}
                            <strong className="text-espresso">
                              {formatCOP(dia.totalVentas)}
                            </strong>
                          </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-warm">
                          <div
                            className="h-full rounded-full bg-sage transition-[width] duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Platos más solicitados (preservando RN-06) */}
            <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) lg:col-span-6">
              <div className="flex items-center justify-between border-b border-border-warm pb-3">
                <div>
                  <h2 className="font-display flex items-center gap-2 text-lg font-bold text-espresso">
                    <Award className="h-4.5 w-4.5 text-terracotta" />
                    Platos más solicitados
                  </h2>
                  <p className="text-xs text-cocoa">
                    Ranking histórico conservando platos desactivados (HU-13 · RN-06)
                  </p>
                </div>
                <span className="rounded-full bg-surface-warm px-2.5 py-0.5 text-xs font-semibold text-cocoa">
                  Top {platos.length}
                </span>
              </div>

              {platos.length === 0 ? (
                <div className="py-12 text-center text-xs text-cocoa">
                  Aún no existen platos entregados para construir el ranking.
                </div>
              ) : (
                <div className="mt-4 space-y-3.5">
                  {platos.map((plato, idx) => {
                    const pct = Math.max(
                      10,
                      Math.round((Number(plato.cantidadVendida) / maxPlatoQty) * 100)
                    );
                    return (
                      <div
                        key={plato.idProducto}
                        className="rounded-xl border border-border-warm bg-canvas/50 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="tabular-nums inline-flex h-6 w-6 items-center justify-center rounded-lg bg-terracotta-soft text-xs font-bold text-terracotta">
                                #{idx + 1}
                              </span>
                              <p className="truncate text-sm font-bold text-espresso">
                                {plato.nombre}
                              </p>
                              {!plato.activo && (
                                <span className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-surface-warm px-2 py-0.5 text-[10px] font-semibold text-cocoa">
                                  <Archive className="h-3 w-3" />
                                  Desactivado (RN-06)
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-cocoa">
                              {plato.categoria} · en {plato.pedidosIncluidos} pedido(s)
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="tabular-nums text-sm font-bold text-espresso">
                              {plato.cantidadVendida} und.
                            </p>
                            <p className="tabular-nums text-xs font-semibold text-sage">
                              {formatCOP(plato.ingresosGenerados)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-warm">
                          <div
                            className="h-full rounded-full bg-terracotta transition-[width] duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
