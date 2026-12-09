import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  Award,
  Calendar,
  DollarSign,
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
import { formatCOP, formatLongDate, pluralize } from "../utils/format";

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

function formatISODayLabel(isoDate) {
  if (!isoDate) return "—";
  const normalized = String(isoDate).slice(0, 10);
  const parsed = new Date(`${normalized}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(isoDate);
  return formatLongDate(parsed);
}

function describeAppliedRange(inicio, fin, today) {
  if (!inicio && !fin) return "Todo el histórico";
  if (inicio === today && fin === today) return `Hoy (${formatISODayLabel(today)})`;
  if (inicio && fin) return `${formatISODayLabel(inicio)} — ${formatISODayLabel(fin)}`;
  if (inicio) return `Desde ${formatISODayLabel(inicio)}`;
  return `Hasta ${formatISODayLabel(fin)}`;
}

export default function ReportesPage() {
  const today = todayISO();
  const [inicio, setInicio] = useState("");
  const [fin, setFin] = useState("");
  const [appliedRange, setAppliedRange] = useState({ inicio: "", fin: "" });
  const [ventas, setVentas] = useState(null);
  const [platos, setPlatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadReports = useCallback(async (rangeInicio, rangeFin, silent = false) => {
    if (rangeInicio && rangeFin && rangeInicio > rangeFin) {
      const msg = "La fecha inicial no puede ser posterior a la fecha final.";
      setErrorMsg(msg);
      toast.error("Rango inválido", { description: msg });
      return;
    }

    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg("");

    try {
      const [ventasRes, platosRes] = await Promise.all([
        getReporteVentasRequest({ inicio: rangeInicio, fin: rangeFin }),
        getPlatosMasSolicitadosRequest({ inicio: rangeInicio, fin: rangeFin, limit: 10 }),
      ]);
      setVentas(ventasRes?.data || null);
      setPlatos(platosRes?.data?.platos || []);
      setAppliedRange({ inicio: rangeInicio, fin: rangeFin });
    } catch (err) {
      setErrorMsg(err.message || "No fue posible consultar los reportes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadReports("", "", false);
  }, [loadReports]);

  const handleApplyFilter = (e) => {
    e.preventDefault();
    loadReports(inicio, fin, false);
  };

  const applyPreset = (presetInicio, presetFin) => {
    setInicio(presetInicio);
    setFin(presetFin);
    loadReports(presetInicio, presetFin, false);
  };

  const hasPendingChanges =
    inicio !== appliedRange.inicio || fin !== appliedRange.fin;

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

  const closingInsights = useMemo(() => {
    const totalPedidosGestionados =
      Number(resumen.cantidadPedidosEntregados || 0) + Number(resumen.pedidosCancelados || 0);
    const tasaCumplimiento =
      totalPedidosGestionados > 0
        ? Math.round((Number(resumen.cantidadPedidosEntregados || 0) / totalPedidosGestionados) * 100)
        : 100;
    const promedioDiario =
      ventasPorDia.length > 0 ? Number(resumen.totalVentas || 0) / ventasPorDia.length : 0;
    const mejorDia = ventasPorDia.reduce(
      (best, cur) =>
        Number(cur.totalVentas || 0) > Number(best?.totalVentas || -1) ? cur : best,
      null
    );
    return { totalPedidosGestionados, tasaCumplimiento, promedioDiario, mejorDia };
  }, [resumen, ventasPorDia]);

  return (
    <div className="space-y-5">
      {/* Cabecera limpia (sin kicker sobre H1 ni códigos internos) */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Reportes Administrativos
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Consolidado de ventas entregadas y demanda histórica de la carta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadReports(appliedRange.inicio, appliedRange.fin, true)}
          disabled={loading || refreshing}
          className="btn-press inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-surface-inset disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          Actualizar
        </button>
      </header>

      {/* Barra de período con indicador "Mostrando: ..." y estado pendiente */}
      <form
        onSubmit={handleApplyFilter}
        className="space-y-3.5 rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "Todo el histórico", i: "", f: "" },
              { label: "Hoy", i: today, f: today },
              { label: "Últimos 7 días", i: daysAgoISO(7), f: today },
              { label: "Últimos 30 días", i: daysAgoISO(30), f: today },
            ].map((p) => {
              const active = appliedRange.inicio === p.i && appliedRange.fin === p.f && !hasPendingChanges;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.i, p.f)}
                  aria-pressed={active}
                  className={`btn-press min-h-9 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
                    active
                      ? "border-rail bg-rail text-rail-ink"
                      : "border-border-warm bg-surface-inset text-espresso hover:bg-surface-warm"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-inset px-3 py-1 text-xs font-medium text-cocoa">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
            <span>
              Mostrando:{" "}
              <strong className="font-semibold text-espresso">
                {describeAppliedRange(appliedRange.inicio, appliedRange.fin, today)}
              </strong>
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-3 border-t border-border-warm pt-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1">
            <label htmlFor="rep-inicio" className="block text-xs font-semibold text-espresso">
              Fecha inicio
            </label>
            <input
              id="rep-inicio"
              type="date"
              max={fin || today}
              value={inicio}
              onChange={(e) => setInicio(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-sm text-espresso focus:border-brand focus:bg-surface"
            />
          </div>
          <div className="flex-1 space-y-1">
            <label htmlFor="rep-fin" className="block text-xs font-semibold text-espresso">
              Fecha fin
            </label>
            <input
              id="rep-fin"
              type="date"
              min={inicio || undefined}
              max={today}
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-sm text-espresso focus:border-brand focus:bg-surface"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`btn-press inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
              hasPendingChanges
                ? "bg-brand text-white shadow-xs hover:bg-brand-dark"
                : "border border-border-warm bg-surface-inset text-espresso hover:bg-surface-warm"
            }`}
          >
            {hasPendingChanges ? "Aplicar rango" : "Consultar rango"}
          </button>
        </div>

        {hasPendingChanges && (
          <p className="text-xs font-medium text-saffron-ink">
            Modificaste las fechas; pulsa “Aplicar rango” para actualizar las cifras.
          </p>
        )}
      </form>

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
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card)"
              >
                <div className="skeleton h-4 w-24" />
                <div className="skeleton mt-3 h-7 w-28" />
              </div>
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-border-warm bg-surface p-5 lg:col-span-6">
              <div className="skeleton h-6 w-36" />
              <div className="skeleton mt-4 h-28 w-full rounded-xl" />
            </div>
            <div className="rounded-2xl border border-border-warm bg-surface p-5 lg:col-span-6">
              <div className="skeleton h-6 w-44" />
              <div className="skeleton mt-4 h-28 w-full rounded-xl" />
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* 4 KPIs gerenciales en franja tabular sin serif */}
          <section
            aria-label="Resumen financiero del período"
            className="grid grid-cols-1 divide-y divide-border-warm overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-card) sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
          >
            <div className="p-5 sm:border-r sm:border-b sm:border-border-warm lg:border-r-0 lg:border-b-0">
              <div className="flex items-center justify-between text-xs font-semibold text-cocoa">
                <span>Ventas entregadas</span>
                <DollarSign className="h-4 w-4 text-laurel" aria-hidden="true" />
              </div>
              <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-espresso">
                {formatCOP(resumen.totalVentas)}
              </p>
            </div>

            <div className="p-5 sm:border-b sm:border-border-warm lg:border-b-0">
              <div className="flex items-center justify-between text-xs font-semibold text-cocoa">
                <span>Pedidos entregados</span>
                <ReceiptText className="h-4 w-4 text-brand" aria-hidden="true" />
              </div>
              <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-espresso">
                {resumen.cantidadPedidosEntregados}
              </p>
            </div>

            <div className="p-5 sm:border-r sm:border-border-warm lg:border-r-0">
              <div className="flex items-center justify-between text-xs font-semibold text-cocoa">
                <span>Ticket promedio</span>
                <TrendingUp className="h-4 w-4 text-teal" aria-hidden="true" />
              </div>
              <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-espresso">
                {formatCOP(resumen.ticketPromedio)}
              </p>
            </div>

            <div className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-cocoa">
                <span>Cancelados</span>
                <XCircle
                  className={`h-4 w-4 ${
                    Number(resumen.pedidosCancelados) > 0 ? "text-danger" : "text-cocoa"
                  }`}
                  aria-hidden="true"
                />
              </div>
              <p
                className={`tabular-nums mt-2 text-2xl font-bold tracking-tight ${
                  Number(resumen.pedidosCancelados) > 0 ? "text-danger" : "text-cocoa"
                }`}
              >
                {resumen.pedidosCancelados}
              </p>
            </div>
          </section>

          {/* Detalle analítico alineado arriba (items-start, pills sin quiebre en móvil) */}
          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* Ventas por día + resumen de cierre */}
            <section
              aria-labelledby="ventas-dia-heading"
              className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) lg:col-span-6"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border-warm pb-3.5">
                <div className="min-w-0">
                  <h2
                    id="ventas-dia-heading"
                    className="text-lg font-bold tracking-tight text-espresso"
                  >
                    Ventas por día
                  </h2>
                  <p className="mt-0.5 text-xs text-cocoa">
                    Ingresos efectivos de pedidos entregados por jornada.
                  </p>
                </div>
                <span className="tabular-nums shrink-0 whitespace-nowrap rounded-full bg-surface-inset px-3 py-1 text-xs font-semibold text-espresso">
                  {pluralize(ventasPorDia.length, "día", "días")}
                </span>
              </div>

              {ventasPorDia.length === 0 ? (
                <div className="mt-4 rounded-xl bg-surface-inset px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-espresso">Sin ventas en este rango</p>
                  <p className="mt-1 text-xs text-cocoa">
                    No se registraron pedidos entregados durante las fechas consultadas.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-4 space-y-4">
                    {ventasPorDia.map((dia) => {
                      const pct = Math.max(
                        8,
                        Math.round((Number(dia.totalVentas) / maxDiaVentas) * 100)
                      );
                      return (
                        <div key={dia.fecha} className="space-y-1.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                            <span className="font-bold text-espresso">
                              {formatISODayLabel(dia.fecha)}
                            </span>
                            <span className="tabular-nums text-cocoa">
                              {pluralize(dia.cantidadPedidos, "pedido", "pedidos")} ·{" "}
                              <strong className="font-bold text-espresso">
                                {formatCOP(dia.totalVentas)}
                              </strong>
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-inset">
                            <div
                              className="h-full rounded-full bg-laurel transition-[width] duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Resumen de cierre integrado para equilibrar jornadas cortas */}
                  <div className="mt-5 rounded-xl bg-surface-inset p-4">
                    <p className="text-xs font-bold text-espresso">Resumen de cierre del período</p>
                    <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-cocoa">Promedio diario</dt>
                        <dd className="tabular-nums mt-0.5 text-sm font-bold text-espresso">
                          {formatCOP(closingInsights.promedioDiario)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-cocoa">Tasa de entrega</dt>
                        <dd className="tabular-nums mt-0.5 text-sm font-bold text-laurel">
                          {closingInsights.tasaCumplimiento}%
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-cocoa">Mayor jornada</dt>
                        <dd className="tabular-nums mt-0.5 truncate text-sm font-bold text-espresso">
                          {closingInsights.mejorDia
                            ? formatCOP(closingInsights.mejorDia.totalVentas)
                            : "—"}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </>
              )}
            </section>

            {/* Platos más solicitados */}
            <section
              aria-labelledby="platos-top-heading"
              className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) lg:col-span-6"
            >
              <div className="flex items-start justify-between gap-3 border-b border-border-warm pb-3.5">
                <div className="min-w-0">
                  <h2
                    id="platos-top-heading"
                    className="flex items-center gap-2 text-lg font-bold tracking-tight text-espresso"
                  >
                    <Award className="h-4.5 w-4.5 shrink-0 text-brand" aria-hidden="true" />
                    Platos más solicitados
                  </h2>
                  <p className="mt-0.5 text-xs text-cocoa">
                    Ranking acumulado incluyendo platos retirados de la carta activa.
                  </p>
                </div>
                <span className="tabular-nums shrink-0 whitespace-nowrap rounded-full bg-surface-inset px-3 py-1 text-xs font-semibold text-espresso">
                  Top {platos.length}
                </span>
              </div>

              {platos.length === 0 ? (
                <div className="mt-4 rounded-xl bg-surface-inset px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-espresso">Sin platos vendidos</p>
                  <p className="mt-1 text-xs text-cocoa">
                    Aún no existen entregas en este período para construir el ranking.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {platos.map((plato, idx) => {
                    const pct = Math.max(
                      10,
                      Math.round((Number(plato.cantidadVendida) / maxPlatoQty) * 100)
                    );
                    return (
                      <div key={plato.idProducto} className="rounded-xl bg-surface-inset p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg bg-rail px-1.5 font-mono text-xs font-bold text-rail-ink">
                                #{idx + 1}
                              </span>
                              <p className="truncate text-sm font-bold text-espresso">
                                {plato.nombre}
                              </p>
                              {!plato.activo && (
                                <span className="inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full border border-border-warm bg-surface px-2.5 py-0.5 text-xs font-semibold text-cocoa">
                                  <Archive className="h-3 w-3" aria-hidden="true" />
                                  Retirado de carta
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-cocoa">
                              {plato.categoria} · en{" "}
                              {pluralize(plato.pedidosIncluidos, "pedido", "pedidos")}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="tabular-nums text-sm font-bold text-espresso">
                              {pluralize(plato.cantidadVendida, "ud.", "uds.")}
                            </p>
                            <p className="tabular-nums text-xs font-semibold text-laurel">
                              {formatCOP(plato.ingresosGenerados)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface">
                          <div
                            className="h-full rounded-full bg-brand transition-[width] duration-300"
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
