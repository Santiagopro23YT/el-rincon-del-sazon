import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Lock,
  Minus,
  Pencil,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  cambiarEstadoMesaRequest,
  createMesaRequest,
  listMesasRequest,
} from "../api/mesas.api";
import { listCategoriasRequest, listProductosRequest } from "../api/menu.api";
import {
  avanzarEstadoPedidoRequest,
  cancelarPedidoRequest,
  createPedidoRequest,
  listPedidosRequest,
  updatePedidoRequest,
} from "../api/pedidos.api";
import { useAuth } from "../context/AuthContext";
import {
  formatCOP,
  formatDateTime,
  MESA_ESTADOS,
  PEDIDO_ESTADOS,
  pluralize,
} from "../utils/format";

function getMesaBandClass(estado, hasReady) {
  if (hasReady) return "bg-teal";
  if (estado === "ocupada") return "bg-occupied";
  if (estado === "reservada") return "bg-saffron";
  return "bg-laurel";
}

function NuevaMesaModal({ open, suggestedNumber, onClose, onSaved }) {
  const [numero, setNumero] = useState("");
  const [capacidad, setCapacidad] = useState("4");
  const [estado, setEstado] = useState("disponible");
  const [fieldErrors, setFieldErrors] = useState({ numero: "", capacidad: "" });
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNumero(suggestedNumber ? String(suggestedNumber) : "");
    setCapacidad("4");
    setEstado("disponible");
    setFieldErrors({ numero: "", capacidad: "" });
    setSubmitError("");
  }, [open, suggestedNumber]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = Number(numero);
    const cap = Number(capacidad);
    const nextErrors = { numero: "", capacidad: "" };

    if (!numero.trim() || !Number.isInteger(num) || num <= 0) {
      nextErrors.numero = "Ingresa un número entero mayor a 0.";
    }
    if (!capacidad.trim() || !Number.isInteger(cap) || cap <= 0) {
      nextErrors.capacidad = "Ingresa una capacidad válida (mín. 1).";
    }

    if (nextErrors.numero || nextErrors.capacidad) {
      setFieldErrors(nextErrors);
      setSubmitError("");
      return;
    }

    setSaving(true);
    setSubmitError("");
    try {
      const res = await createMesaRequest({ numero: num, capacidad: cap, estado });
      toast.success(`Mesa ${res.data.numero} registrada`);
      onSaved(res.data.idMesa);
      onClose();
    } catch (err) {
      setSubmitError(err.message || "No se pudo registrar la mesa.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rail/60 p-4 backdrop-blur-[2px]"
      onClick={() => !saving && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="nueva-mesa-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="nueva-mesa-title" className="text-xl font-bold tracking-tight text-espresso">
              Nueva mesa
            </h2>
            <p className="mt-1 text-xs text-cocoa">Agrega una mesa al plano del salón.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar ventana"
            className="btn-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset hover:text-espresso disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="m-num" className="block text-xs font-semibold text-espresso">
                Número
              </label>
              <input
                id="m-num"
                type="number"
                min="1"
                required
                value={numero}
                onChange={(e) => {
                  setNumero(e.target.value);
                  if (fieldErrors.numero) setFieldErrors((p) => ({ ...p, numero: "" }));
                  if (submitError) setSubmitError("");
                }}
                aria-invalid={Boolean(fieldErrors.numero)}
                aria-describedby={fieldErrors.numero ? "m-num-error" : undefined}
                placeholder={suggestedNumber ? String(suggestedNumber) : "1"}
                className={`tabular-nums min-h-11 w-full rounded-xl border bg-surface-inset px-3 py-2 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                  fieldErrors.numero
                    ? "border-danger bg-danger-soft/30"
                    : "border-border-warm focus:border-brand"
                }`}
              />
              {fieldErrors.numero && (
                <p id="m-num-error" className="text-xs font-medium text-danger">
                  {fieldErrors.numero}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="m-cap" className="block text-xs font-semibold text-espresso">
                Capacidad
              </label>
              <input
                id="m-cap"
                type="number"
                min="1"
                required
                value={capacidad}
                onChange={(e) => {
                  setCapacidad(e.target.value);
                  if (fieldErrors.capacidad) setFieldErrors((p) => ({ ...p, capacidad: "" }));
                  if (submitError) setSubmitError("");
                }}
                aria-invalid={Boolean(fieldErrors.capacidad)}
                aria-describedby={fieldErrors.capacidad ? "m-cap-error" : undefined}
                placeholder="4"
                className={`tabular-nums min-h-11 w-full rounded-xl border bg-surface-inset px-3 py-2 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                  fieldErrors.capacidad
                    ? "border-danger bg-danger-soft/30"
                    : "border-border-warm focus:border-brand"
                }`}
              />
              {fieldErrors.capacidad && (
                <p id="m-cap-error" className="text-xs font-medium text-danger">
                  {fieldErrors.capacidad}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="m-estado" className="block text-xs font-semibold text-espresso">
              Estado inicial
            </label>
            <select
              id="m-estado"
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-sm text-espresso focus:border-brand focus:bg-surface"
            >
              <option value="disponible">Disponible</option>
              <option value="reservada">Reservada</option>
            </select>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-espresso hover:bg-surface-inset disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Registrar mesa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmCancelPedidoModal({ pedido, busy, onCancel, onConfirm }) {
  useEffect(() => {
    if (!pedido) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pedido, busy, onCancel]);

  if (!pedido) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rail/60 p-4 backdrop-blur-[2px]"
      onClick={() => !busy && onCancel()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-pedido-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
            <XCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Cerrar confirmación"
            className="btn-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset hover:text-espresso disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2
          id="cancel-pedido-title"
          className="mt-4 text-lg font-bold tracking-tight text-espresso"
        >
          ¿Cancelar pedido #{pedido.idPedido}?
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
          Esta acción anulará la comanda de{" "}
          <strong className="font-semibold text-espresso">Mesa {pedido.mesaNumero}</strong> por{" "}
          <strong className="tabular-nums font-semibold text-espresso">
            {formatCOP(pedido.total)}
          </strong>
          . Si no quedan otros pedidos activos, la mesa volverá a quedar disponible.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-espresso hover:bg-surface-inset disabled:opacity-50"
          >
            Conservar pedido
          </button>
          <button
            type="button"
            onClick={() => onConfirm(pedido)}
            disabled={busy}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger-dark disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Sí, cancelar pedido
          </button>
        </div>
      </div>
    </div>
  );
}

function PedidoFormModal({
  open,
  mesa,
  editingPedido,
  productos,
  categorias,
  onClose,
  onSaved,
}) {
  const searchInputRef = useRef(null);

  const [search, setSearch] = useState("");
  const [catId, setCatId] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [cart, setCart] = useState([]);
  const [initialSignature, setInitialSignature] = useState("");
  const [mobileTab, setMobileTab] = useState("carta");
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const serializeState = (items, obs) =>
    JSON.stringify({
      obs: obs.trim(),
      items: items.map((it) => ({
        id: it.idProducto,
        q: it.cantidad,
        n: (it.notas || "").trim(),
      })),
    });

  useEffect(() => {
    if (!open) return;
    setSearch("");
    setCatId("");
    setErrorMsg("");
    setMobileTab(editingPedido ? "comanda" : "carta");
    setConfirmDiscardOpen(false);

    if (editingPedido) {
      const obsInit = editingPedido.observaciones || "";
      const cartInit = (editingPedido.items || []).map((it) => {
        const prod = productos.find((p) => p.idProducto === it.idProducto);
        return {
          idProducto: it.idProducto,
          nombre: it.producto || prod?.nombre || `Plato #${it.idProducto}`,
          precio: prod ? Number(prod.precio) : Number(it.precioUnitario),
          cantidad: Number(it.cantidad),
          notas: it.notas || "",
        };
      });
      setObservaciones(obsInit);
      setCart(cartInit);
      setInitialSignature(serializeState(cartInit, obsInit));
    } else {
      setObservaciones("");
      setCart([]);
      setInitialSignature(serializeState([], ""));
    }
  }, [open, editingPedido, productos]);

  const hasUnsavedChanges = useMemo(() => {
    if (!open) return false;
    return serializeState(cart, observaciones) !== initialSignature;
  }, [open, cart, observaciones, initialSignature]);

  const requestClose = useCallback(() => {
    if (saving) return;
    if (hasUnsavedChanges) {
      setConfirmDiscardOpen(true);
    } else {
      onClose();
    }
  }, [saving, hasUnsavedChanges, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        if (confirmDiscardOpen) {
          setConfirmDiscardOpen(false);
        } else {
          requestClose();
        }
        return;
      }

      if (event.key === "/" && !confirmDiscardOpen) {
        const tag = event.target?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          event.preventDefault();
          setMobileTab("carta");
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, confirmDiscardOpen, requestClose]);

  const filteredMenu = useMemo(() => {
    const term = search.trim().toLowerCase();
    return productos.filter((p) => {
      if (!p.activo || !p.categoriaActiva) return false;
      if (catId && String(p.idCategoria) !== String(catId)) return false;
      if (term) {
        const match =
          p.nombre.toLowerCase().includes(term) ||
          (p.descripcion || "").toLowerCase().includes(term);
        if (!match) return false;
      }
      return true;
    });
  }, [productos, search, catId]);

  const totalUnits = useMemo(
    () => cart.reduce((acc, it) => acc + Number(it.cantidad), 0),
    [cart]
  );

  const estimatedTotal = useMemo(
    () => cart.reduce((acc, item) => acc + Number(item.precio) * Number(item.cantidad), 0),
    [cart]
  );

  if (!open || !mesa) return null;

  const isEdit = Boolean(editingPedido);

  const addProductToCart = (prod) => {
    if (!prod.disponible) return;
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.idProducto === prod.idProducto);
      if (idx !== -1) {
        return prev.map((x, i) => (i === idx ? { ...x, cantidad: x.cantidad + 1 } : x));
      }
      return [
        ...prev,
        {
          idProducto: prod.idProducto,
          nombre: prod.nombre,
          precio: Number(prod.precio),
          cantidad: 1,
          notas: "",
        },
      ];
    });
    setErrorMsg("");
  };

  const updateQty = (idProducto, delta) => {
    setCart((prev) =>
      prev
        .map((it) =>
          it.idProducto === idProducto ? { ...it, cantidad: it.cantidad + delta } : it
        )
        .filter((it) => it.cantidad > 0)
    );
  };

  const updateNotas = (idProducto, notas) => {
    setCart((prev) =>
      prev.map((it) => (it.idProducto === idProducto ? { ...it, notas } : it))
    );
  };

  const removeItem = (idProducto) => {
    setCart((prev) => prev.filter((it) => it.idProducto !== idProducto));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setErrorMsg("Agrega al menos un plato disponible antes de enviar la comanda.");
      setMobileTab("comanda");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    const itemsPayload = cart.map((it) => ({
      idProducto: it.idProducto,
      cantidad: it.cantidad,
      notas: it.notas.trim() || null,
    }));

    try {
      if (isEdit) {
        const res = await updatePedidoRequest(editingPedido.idPedido, {
          observaciones: observaciones.trim() || null,
          items: itemsPayload,
        });
        toast.success(`Pedido #${res.data.idPedido} actualizado`, {
          description: `Total confirmado: ${formatCOP(res.data.total)}`,
        });
      } else {
        const res = await createPedidoRequest({
          idMesa: mesa.idMesa,
          observaciones: observaciones.trim() || null,
          items: itemsPayload,
        });
        toast.success(`Comanda #${res.data.idPedido} enviada a cocina`, {
          description: `Mesa ${res.data.mesaNumero} ocupada · Total ${formatCOP(res.data.total)}`,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo registrar el pedido.");
      setMobileTab("comanda");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-rail/60 backdrop-blur-[2px] lg:items-center lg:p-5"
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pedido-modal-title"
    >
      <div
        className="relative flex h-dvh w-full flex-col overflow-hidden bg-surface shadow-(--shadow-elevated) lg:h-auto lg:max-h-[92dvh] lg:max-w-5xl lg:rounded-2xl lg:border lg:border-border-warm"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado limpio del constructor POS (sin kicker uppercase sobre H2) */}
        <div className="flex items-center justify-between gap-3 border-b border-border-warm bg-surface px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2
              id="pedido-modal-title"
              className="truncate text-lg font-bold tracking-tight text-espresso sm:text-xl"
            >
              {isEdit
                ? `Editar pedido #${editingPedido.idPedido} · Mesa ${mesa.numero}`
                : `Nueva comanda · Mesa ${mesa.numero}`}
            </h2>
            <p className="mt-0.5 text-xs text-cocoa">
              {pluralize(mesa.capacidad, "persona", "personas")} · Toca los platos para sumar a la
              comanda
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={saving}
            aria-label="Cerrar constructor de comanda"
            className="btn-press flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset hover:text-espresso disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pestañas móvil Carta | Comanda (N) */}
        <div className="grid grid-cols-2 border-b border-border-warm bg-surface-inset p-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab("carta")}
            className={`btn-press flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-semibold ${
              mobileTab === "carta"
                ? "bg-surface text-espresso shadow-xs"
                : "text-cocoa hover:text-espresso"
            }`}
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Carta
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("comanda")}
            className={`btn-press flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-semibold ${
              mobileTab === "comanda"
                ? "bg-surface text-espresso shadow-xs"
                : "text-cocoa hover:text-espresso"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Comanda</span>
            <span
              className={`tabular-nums rounded-full px-2 py-0.5 text-xs font-bold ${
                totalUnits > 0 ? "bg-brand text-white" : "bg-surface-warm text-cocoa"
              }`}
            >
              {totalUnits}
            </span>
          </button>
        </div>

        {/* Cuerpo principal 60/40 en escritorio, vista enfocada en móvil */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-12 lg:overflow-hidden"
        >
          {/* Panel Carta */}
          <div
            className={`${
              mobileTab === "carta" ? "flex" : "hidden"
            } min-h-0 flex-1 flex-col lg:col-span-7 lg:flex lg:border-r lg:border-border-warm`}
          >
            <div className="space-y-2.5 border-b border-border-warm px-4 py-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Buscar plato en la carta"
                  placeholder="Buscar plato por nombre o ingrediente…"
                  className="min-h-11 w-full rounded-xl border border-border-warm bg-surface-inset py-2 pr-12 pl-10 text-sm text-espresso placeholder:text-cocoa focus:border-brand focus:bg-surface"
                />
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-border-warm bg-surface px-1.5 py-0.5 font-mono text-xs font-semibold text-cocoa lg:inline-flex"
                >
                  /
                </kbd>
              </div>

              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => setCatId("")}
                  className={`btn-press min-h-9 shrink-0 cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold ${
                    catId === ""
                      ? "border-rail bg-rail text-rail-ink"
                      : "border-border-warm bg-surface-inset text-cocoa hover:text-espresso"
                  }`}
                >
                  Todas
                </button>
                {categorias.map((c) => (
                  <button
                    key={c.idCategoria}
                    type="button"
                    onClick={() => setCatId(String(c.idCategoria))}
                    className={`btn-press min-h-9 shrink-0 cursor-pointer rounded-full border px-3.5 py-1 text-xs font-semibold ${
                      String(catId) === String(c.idCategoria)
                        ? "border-rail bg-rail text-rail-ink"
                        : "border-border-warm bg-surface-inset text-cocoa hover:text-espresso"
                    }`}
                  >
                    {c.nombre}
                  </button>
                ))}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {filteredMenu.length === 0 ? (
                <div className="rounded-xl bg-surface-inset px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-espresso">
                    No encontramos platos con ese criterio
                  </p>
                  <p className="mt-1 text-xs text-cocoa">
                    Prueba con otro término o revisa todas las categorías.
                  </p>
                  {(search || catId) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setCatId("");
                      }}
                      className="btn-press mt-3 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-surface-warm"
                    >
                      Limpiar búsqueda
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {filteredMenu.map((prod) => {
                    const inCart = cart.find((x) => x.idProducto === prod.idProducto);
                    const isAvailable = Boolean(prod.disponible);

                    return (
                      <div
                        key={prod.idProducto}
                        role={isAvailable ? "button" : undefined}
                        tabIndex={isAvailable ? 0 : undefined}
                        aria-disabled={!isAvailable}
                        onClick={() => isAvailable && addProductToCart(prod)}
                        onKeyDown={(e) => {
                          if (!isAvailable) return;
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            addProductToCart(prod);
                          }
                        }}
                        className={`group flex flex-col justify-between rounded-xl border p-3.5 transition-colors ${
                          !isAvailable
                            ? "cursor-not-allowed border-saffron/30 bg-saffron-soft/35 opacity-80"
                            : inCart
                              ? "cursor-pointer border-brand bg-brand-soft/45"
                              : "cursor-pointer border-border-warm bg-surface hover:border-border-strong hover:bg-surface-inset"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-bold text-espresso">{prod.nombre}</p>
                            {!isAvailable && (
                              <span className="shrink-0 rounded-full border border-saffron/30 bg-saffron-soft px-2.5 py-0.5 text-xs font-semibold text-saffron-ink">
                                Agotado
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-cocoa">{prod.categoria}</p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="tabular-nums text-sm font-bold text-espresso">
                            {formatCOP(prod.precio)}
                          </span>

                          {isAvailable ? (
                            inCart ? (
                              <div
                                className="inline-flex items-center rounded-xl border border-brand/30 bg-surface p-0.5 shadow-2xs"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={() => updateQty(prod.idProducto, -1)}
                                  aria-label={`Quitar una unidad de ${prod.nombre}`}
                                  className="btn-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-espresso hover:bg-surface-inset"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="tabular-nums min-w-7 text-center text-sm font-bold text-brand">
                                  {inCart.cantidad}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(prod.idProducto, 1)}
                                  aria-label={`Sumar una unidad de ${prod.nombre}`}
                                  className="btn-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-brand text-white hover:bg-brand-dark"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <span className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-surface-inset px-3 py-1.5 text-xs font-semibold text-espresso transition-colors group-hover:bg-rail group-hover:text-rail-ink">
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                Sumar
                              </span>
                            )
                          ) : (
                            <span className="text-xs font-medium text-saffron-ink">
                              No disponible
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Barra inferior fija de resumen en móvil mientras se navega la Carta */}
            {totalUnits > 0 && (
              <div className="border-t border-rail-border bg-rail px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-rail-ink lg:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-rail-muted">
                      {pluralize(totalUnits, "ítem", "ítems")} en comanda
                    </p>
                    <p className="tabular-nums text-base font-bold text-rail-ink">
                      {formatCOP(estimatedTotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileTab("comanda")}
                    className="btn-press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
                  >
                    Revisar comanda
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Panel Comanda / Carrito */}
          <div
            className={`${
              mobileTab === "comanda" ? "flex" : "hidden"
            } min-h-0 flex-1 flex-col bg-surface-inset lg:col-span-5 lg:flex`}
          >
            <div className="flex items-center justify-between border-b border-border-warm px-4 py-3">
              <h3 className="text-sm font-bold text-espresso">Resumen de comanda</h3>
              <span className="tabular-nums rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-espresso">
                {pluralize(totalUnits, "ítem", "ítems")}
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="rounded-xl bg-surface px-4 py-10 text-center">
                  <p className="text-sm font-semibold text-espresso">Comanda vacía</p>
                  <p className="mt-1 text-xs text-cocoa">
                    Selecciona platos de la carta para armar el pedido de Mesa {mesa.numero}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMobileTab("carta")}
                    className="btn-press mt-4 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white lg:hidden"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Agregar platos
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.idProducto}
                    className="rounded-xl border border-border-warm bg-surface p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-espresso">{item.nombre}</p>
                        <p className="tabular-nums mt-0.5 text-xs text-cocoa">
                          {formatCOP(item.precio)} c/u · Subtotal{" "}
                          <strong className="font-semibold text-espresso">
                            {formatCOP(item.precio * item.cantidad)}
                          </strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.idProducto)}
                        aria-label={`Quitar ${item.nombre}`}
                        className="btn-press flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-cocoa hover:bg-danger-soft hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div className="inline-flex items-center rounded-xl border border-border-warm bg-surface-inset p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.idProducto, -1)}
                          aria-label={`Disminuir cantidad de ${item.nombre}`}
                          className="btn-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-espresso hover:bg-surface"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="tabular-nums min-w-7 text-center text-xs font-bold text-espresso">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.idProducto, 1)}
                          aria-label={`Aumentar cantidad de ${item.nombre}`}
                          className="btn-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-espresso hover:bg-surface"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <input
                        type="text"
                        maxLength={200}
                        value={item.notas}
                        onChange={(e) => updateNotas(item.idProducto, e.target.value)}
                        aria-label={`Nota de cocina para ${item.nombre}`}
                        placeholder="Nota cocina (ej. sin cebolla)"
                        className="min-h-10 min-w-0 flex-1 rounded-xl border border-border-warm bg-surface-inset px-3 py-1.5 text-xs text-espresso placeholder:text-cocoa focus:border-brand focus:bg-surface"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3 border-t border-border-warm bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <input
                type="text"
                maxLength={255}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                aria-label="Observaciones generales del pedido"
                placeholder="Observaciones generales del pedido (opcional)"
                className="min-h-10 w-full rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-xs text-espresso placeholder:text-cocoa focus:border-brand focus:bg-surface"
              />

              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-espresso">Total estimado</p>
                  <p className="text-xs text-cocoa">Confirmado con precios vigentes</p>
                </div>
                <p className="tabular-nums text-2xl font-bold tracking-tight text-espresso">
                  {formatCOP(estimatedTotal)}
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || cart.length === 0}
                className="btn-press inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {isEdit ? "Guardar cambios del pedido" : "Enviar comanda a cocina"}
              </button>
            </div>
          </div>
        </form>

        {/* Confirmación interna antes de descartar cambios del carrito */}
        {confirmDiscardOpen && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-rail/65 p-4 backdrop-blur-[2px]"
            onClick={() => setConfirmDiscardOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="discard-comanda-title"
          >
            <div
              className="w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                id="discard-comanda-title"
                className="text-lg font-bold tracking-tight text-espresso"
              >
                ¿Descartar esta comanda?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
                Tienes{" "}
                <strong className="font-semibold text-espresso">
                  {pluralize(totalUnits, "plato seleccionado", "platos seleccionados")}
                </strong>{" "}
                ({formatCOP(estimatedTotal)}). Si sales ahora perderás estos cambios.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmDiscardOpen(false)}
                  className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-espresso hover:bg-surface-inset"
                >
                  Seguir editando
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDiscardOpen(false);
                    onClose();
                  }}
                  className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger-dark"
                >
                  Descartar cambios
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MesaDetailPanel({
  mesa,
  pedidos,
  canOperate,
  isAdmin,
  busyAction,
  onNewPedido,
  onChangeMesaEstado,
  onEditPedido,
  onDeliverPedido,
  onRequestCancelPedido,
  onCloseSheet,
  isMobileSheet = false,
}) {
  if (!mesa) {
    return (
      <div className="rounded-2xl border border-border-warm bg-surface p-8 text-center shadow-(--shadow-card)">
        <p className="text-sm font-semibold text-espresso">Ninguna mesa seleccionada</p>
        <p className="mt-1 text-xs text-cocoa">
          Selecciona una mesa del salón para gestionar sus pedidos y estado.
        </p>
      </div>
    );
  }

  const mesaCfg = MESA_ESTADOS[mesa.estado] || MESA_ESTADOS.disponible;
  const hasActiveOrders = Number(mesa.pedidosActivos) > 0;
  const readyCount = pedidos.filter((p) => p.estado === "listo").length;

  return (
    <div className="flex max-h-[88dvh] flex-col overflow-hidden rounded-t-2xl border border-border-warm bg-surface shadow-(--shadow-card) lg:max-h-[calc(100dvh-3rem)] lg:rounded-2xl">
      {/* Encabezado de la mesa */}
      <div className="flex items-start justify-between gap-3 border-b border-border-warm px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id={isMobileSheet ? "mobile-mesa-sheet-title" : undefined}
              className="text-xl font-bold tracking-tight text-espresso"
            >
              Mesa {mesa.numero}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${mesaCfg.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${mesaCfg.dotClass}`} aria-hidden="true" />
              {mesaCfg.label}
            </span>
            {readyCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-teal/30 bg-teal-soft px-2.5 py-0.5 text-xs font-semibold text-teal">
                <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                Listo para servir
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-cocoa">
            {pluralize(mesa.capacidad, "comensal", "comensales")} ·{" "}
            {pluralize(mesa.pedidosActivos, "pedido activo", "pedidos activos")}
          </p>
        </div>

        {isMobileSheet && onCloseSheet && (
          <button
            type="button"
            onClick={onCloseSheet}
            aria-label="Cerrar detalle de mesa"
            className="btn-press flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset hover:text-espresso"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Cuerpo scrollable único (sin contenedores anidados de scroll) */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* CTA principal en escritorio (en móvil vive fijo en el pie para el pulgar) */}
        {canOperate && !isMobileSheet && (
          <button
            type="button"
            onClick={onNewPedido}
            className="btn-press inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-dark"
          >
            <ClipboardList className="h-4.5 w-4.5" aria-hidden="true" />
            Nueva comanda en Mesa {mesa.numero}
          </button>
        )}

        {/* Estado manual de mesa */}
        {canOperate && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-espresso">Estado manual de mesa</p>
              {hasActiveOrders && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-cocoa">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Bloqueado por pedidos
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {["disponible", "reservada", "ocupada"].map((st) => {
                const isCurrent = mesa.estado === st;
                const isLocked = hasActiveOrders && st !== "ocupada";
                return (
                  <button
                    key={st}
                    type="button"
                    disabled={busyAction || isCurrent || isLocked}
                    onClick={() => onChangeMesaEstado(st)}
                    className={`btn-press min-h-10 cursor-pointer rounded-xl border px-2.5 py-2 text-xs font-semibold capitalize disabled:cursor-not-allowed ${
                      isCurrent
                        ? "border-rail bg-rail text-rail-ink"
                        : isLocked
                          ? "border-border-warm bg-surface-inset text-cocoa/60 opacity-65"
                          : "border-border-warm bg-surface-inset text-espresso hover:bg-surface-warm disabled:opacity-50"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>

            {hasActiveOrders && (
              <p className="text-xs text-cocoa">
                Entrega o cancela los pedidos activos para liberar o reservar esta mesa.
              </p>
            )}
          </div>
        )}

        {/* Listado de pedidos de esta mesa */}
        <div className="space-y-3 border-t border-border-warm pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-espresso">
              <ReceiptText className="h-4 w-4 text-cocoa" aria-hidden="true" />
              Pedidos de la jornada
            </h3>
            <span className="tabular-nums rounded-full bg-surface-inset px-2.5 py-0.5 text-xs font-semibold text-cocoa">
              {pedidos.length}
            </span>
          </div>

          {pedidos.length === 0 ? (
            <div className="rounded-xl bg-surface-inset px-4 py-8 text-center">
              <p className="text-sm font-semibold text-espresso">Sin pedidos registrados</p>
              <p className="mt-1 text-xs text-cocoa">
                Inicia una nueva comanda cuando los comensales estén listos para ordenar.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pedidos.map((ped) => {
                const stCfg = PEDIDO_ESTADOS[ped.estado] || PEDIDO_ESTADOS.pendiente;
                const canEdit = canOperate && ped.estado === "pendiente";
                const canDeliver = canOperate && ped.estado === "listo";
                const canCancel =
                  (ped.estado === "pendiente" && canOperate) ||
                  (["en_preparacion", "listo"].includes(ped.estado) && isAdmin);

                return (
                  <article
                    key={ped.idPedido}
                    className={`rounded-xl p-4 ${
                      ped.estado === "listo"
                        ? "border border-teal/35 bg-teal-soft/55"
                        : "bg-surface-inset"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-espresso">
                          Pedido{" "}
                          <span className="font-mono font-semibold text-cocoa">
                            #{ped.idPedido}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-cocoa">
                          {ped.mesero} · {formatDateTime(ped.creadoEn)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${stCfg.badgeClass}`}
                      >
                        {stCfg.label}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1.5 border-t border-border-warm pt-2.5 text-xs">
                      {(ped.items || []).map((it) => (
                        <li
                          key={it.idDetallePedido}
                          className="flex items-start justify-between gap-2"
                        >
                          <span className="text-espresso">
                            <strong className="tabular-nums font-bold">{it.cantidad}×</strong>{" "}
                            {it.producto}
                            {it.notas && (
                              <span className="mt-0.5 block text-xs font-medium text-saffron-ink">
                                Nota: “{it.notas}”
                              </span>
                            )}
                          </span>
                          <span className="tabular-nums shrink-0 font-semibold text-cocoa">
                            {formatCOP(it.subtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {ped.observaciones && (
                      <p className="mt-2.5 rounded-lg bg-surface px-3 py-2 text-xs text-cocoa">
                        <strong className="font-semibold text-espresso">Obs.:</strong>{" "}
                        {ped.observaciones}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border-warm pt-3">
                      <p className="tabular-nums text-base font-bold text-espresso">
                        {formatCOP(ped.total)}
                      </p>

                      {(canDeliver || canEdit || canCancel) && (
                        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
                          {canDeliver && (
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => onDeliverPedido(ped)}
                              className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-laurel px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                              Entregar
                            </button>
                          )}

                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => onEditPedido(ped)}
                              className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-surface-warm"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Editar
                            </button>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => onRequestCancelPedido(ped)}
                              className="btn-press ml-1 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2 text-xs font-semibold text-danger hover:bg-danger hover:text-white disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              Cancelar
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pie fijo en zona del pulgar para móvil/tablet */}
      {canOperate && isMobileSheet && (
        <div className="border-t border-border-warm bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onNewPedido}
            className="btn-press inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-dark"
          >
            <ClipboardList className="h-4.5 w-4.5" aria-hidden="true" />
            Nueva comanda en Mesa {mesa.numero}
          </button>
        </div>
      )}
    </div>
  );
}

export default function MesasPedidosPage() {
  const { user } = useAuth();
  const isAdmin = user?.rol === "Administrador";
  const canOperate = user?.rol === "Administrador" || user?.rol === "Mesero";

  const [mesas, setMesas] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [estadoFilter, setEstadoFilter] = useState("todas");
  const [selectedMesaId, setSelectedMesaId] = useState(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(false);

  const [mesaModalOpen, setMesaModalOpen] = useState(false);
  const [pedidoModalOpen, setPedidoModalOpen] = useState(false);
  const [editingPedido, setEditingPedido] = useState(null);
  const [pedidoToCancel, setPedidoToCancel] = useState(null);

  const loadAll = useCallback(async (focusMesaId = null, silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg("");
    try {
      const [mesasRes, pedidosRes, prodRes, catRes] = await Promise.all([
        listMesasRequest(),
        listPedidosRequest(),
        listProductosRequest(),
        listCategoriasRequest(),
      ]);
      const loadedMesas = mesasRes?.data || [];
      setMesas(loadedMesas);
      setPedidos(pedidosRes?.data || []);
      setProductos(prodRes?.data || []);
      setCategorias(catRes?.data || []);

      if (focusMesaId) {
        setSelectedMesaId(focusMesaId);
      } else {
        setSelectedMesaId((prev) =>
          prev && loadedMesas.some((m) => m.idMesa === prev)
            ? prev
            : loadedMesas[0]?.idMesa || null
        );
      }
    } catch (err) {
      setErrorMsg(err.message || "No fue posible cargar el salón y pedidos.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAll(null, false);
  }, [loadAll]);

  useEffect(() => {
    if (!mobileDetailOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !pedidoModalOpen && !pedidoToCancel) {
        setMobileDetailOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileDetailOpen, pedidoModalOpen, pedidoToCancel]);

  const readyMesaIds = useMemo(() => {
    const set = new Set();
    pedidos.forEach((p) => {
      if (p.estado === "listo") set.add(p.idMesa);
    });
    return set;
  }, [pedidos]);

  const stats = useMemo(() => {
    const total = mesas.length;
    const disponibles = mesas.filter((m) => m.estado === "disponible").length;
    const ocupadas = mesas.filter((m) => m.estado === "ocupada").length;
    const reservadas = mesas.filter((m) => m.estado === "reservada").length;
    const pedidosActivos = pedidos.filter((p) =>
      ["pendiente", "en_preparacion", "listo"].includes(p.estado)
    ).length;
    const listos = readyMesaIds.size;
    return { total, disponibles, ocupadas, reservadas, pedidosActivos, listos };
  }, [mesas, pedidos, readyMesaIds]);

  const suggestedMesaNumber = useMemo(
    () => Math.max(0, ...mesas.map((m) => Number(m.numero) || 0)) + 1,
    [mesas]
  );

  const filteredMesas = useMemo(() => {
    if (estadoFilter === "todas") return mesas;
    if (estadoFilter === "listos") return mesas.filter((m) => readyMesaIds.has(m.idMesa));
    return mesas.filter((m) => m.estado === estadoFilter);
  }, [mesas, estadoFilter, readyMesaIds]);

  const selectedMesa = useMemo(
    () => mesas.find((m) => m.idMesa === selectedMesaId) || null,
    [mesas, selectedMesaId]
  );

  const selectedMesaPedidos = useMemo(() => {
    if (!selectedMesa) return [];
    return pedidos.filter((p) => p.idMesa === selectedMesa.idMesa);
  }, [pedidos, selectedMesa]);

  const handleSelectMesa = (idMesa) => {
    setSelectedMesaId(idMesa);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      setMobileDetailOpen(true);
    }
  };

  const handleChangeMesaEstado = async (nuevoEstado) => {
    if (!selectedMesa || !canOperate || selectedMesa.estado === nuevoEstado) return;
    setBusyAction(true);
    try {
      await cambiarEstadoMesaRequest(selectedMesa.idMesa, nuevoEstado);
      toast.success(`Mesa ${selectedMesa.numero} marcada como ${nuevoEstado}`);
      await loadAll(selectedMesa.idMesa, true);
    } catch (err) {
      toast.error("No se pudo cambiar el estado", { description: err.message });
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeliverPedido = async (pedido) => {
    setBusyAction(true);
    try {
      const res = await avanzarEstadoPedidoRequest(pedido.idPedido, "entregado");
      toast.success(`Pedido #${pedido.idPedido} entregado`, {
        description:
          res.data.mesaEstado === "disponible"
            ? `Mesa ${pedido.mesaNumero} liberada automáticamente`
            : "Entrega confirmada en mesa",
      });
      await loadAll(selectedMesa?.idMesa, true);
    } catch (err) {
      toast.error("No se pudo confirmar la entrega", { description: err.message });
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmCancelPedido = async (pedido) => {
    setBusyAction(true);
    try {
      const res = await cancelarPedidoRequest(pedido.idPedido);
      toast.info(`Pedido #${pedido.idPedido} cancelado`, {
        description:
          res.data.mesaEstado === "disponible"
            ? `Mesa ${pedido.mesaNumero} liberada automáticamente`
            : "Cancelación registrada",
      });
      setPedidoToCancel(null);
      await loadAll(selectedMesa?.idMesa, true);
    } catch (err) {
      toast.error("No se pudo cancelar el pedido", { description: err.message });
    } finally {
      setBusyAction(false);
    }
  };

  const filterOptions = [
    { key: "todas", label: "Todas", count: stats.total, dot: "bg-espresso" },
    { key: "disponible", label: "Disponibles", count: stats.disponibles, dot: "bg-laurel" },
    { key: "ocupada", label: "Ocupadas", count: stats.ocupadas, dot: "bg-occupied" },
    { key: "reservada", label: "Reservadas", count: stats.reservadas, dot: "bg-saffron" },
  ];

  return (
    <div className="space-y-5">
      {/* Cabecera compacta (sin kicker sobre H1) */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Mesas y Pedidos
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Toca una mesa para tomar comandas, seguir su preparación o confirmar entregas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadAll(selectedMesaId, true)}
            disabled={loading || refreshing}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-surface-inset disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Actualizar
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setMesaModalOpen(true)}
              className="btn-press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-dark"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nueva mesa
            </button>
          )}
        </div>
      </header>

      {/* Franja unificada interactiva: KPIs + Filtros del salón en un solo bloque compacto */}
      <section
        aria-label="Filtros y resumen del salón"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-warm bg-surface p-2.5 shadow-(--shadow-card) sm:px-3.5"
      >
        <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:pb-0">
          {filterOptions.map((opt) => {
            const active = estadoFilter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setEstadoFilter(opt.key)}
                aria-pressed={active}
                className={`btn-press inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-rail bg-rail text-rail-ink"
                    : "border-border-warm bg-surface-inset text-espresso hover:bg-surface-warm"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${active ? "bg-brand-soft" : opt.dot}`}
                  aria-hidden="true"
                />
                <span>{opt.label}</span>
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    active ? "bg-white/15 text-rail-ink" : "bg-surface text-cocoa"
                  }`}
                >
                  {loading ? "–" : opt.count}
                </span>
              </button>
            );
          })}

          {stats.listos > 0 && (
            <button
              type="button"
              onClick={() =>
                setEstadoFilter((prev) => (prev === "listos" ? "todas" : "listos"))
              }
              aria-pressed={estadoFilter === "listos"}
              className={`btn-press inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                estadoFilter === "listos"
                  ? "border-teal bg-teal text-white"
                  : "border-teal/35 bg-teal-soft text-teal hover:bg-teal hover:text-white"
              }`}
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Listos</span>
              <span className="tabular-nums font-bold">{stats.listos}</span>
            </button>
          )}
        </div>

        <div className="hidden items-center gap-1.5 border-l border-border-warm pl-3 text-xs font-medium text-cocoa md:flex">
          <ReceiptText className="h-4 w-4 text-cocoa" aria-hidden="true" />
          <span className="tabular-nums font-semibold text-espresso">
            {loading ? "–" : stats.pedidosActivos}
          </span>
          <span>{stats.pedidosActivos === 1 ? "pedido activo" : "pedidos activos"}</span>
        </div>
      </section>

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
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7 xl:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)"
              >
                <div className="skeleton h-6 w-20" />
                <div className="skeleton mt-3 h-4 w-24" />
                <div className="skeleton mt-4 h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
          <div className="hidden rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card) lg:col-span-5 lg:block">
            <div className="skeleton h-7 w-32" />
            <div className="skeleton mt-3 h-4 w-44" />
            <div className="skeleton mt-5 h-12 w-full rounded-xl" />
            <div className="skeleton mt-5 h-32 w-full rounded-xl" />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Izquierda: Plano del salón */}
          <section aria-label="Plano de mesas" className="lg:col-span-7">
            {filteredMesas.length === 0 ? (
              <div className="rounded-2xl border border-border-warm bg-surface px-6 py-12 text-center shadow-(--shadow-card)">
                <p className="text-sm font-semibold text-espresso">
                  No hay mesas en este estado ahora mismo
                </p>
                <p className="mt-1 text-xs text-cocoa">
                  Cambia el filtro para ver el resto del salón.
                </p>
                <button
                  type="button"
                  onClick={() => setEstadoFilter("todas")}
                  className="btn-press mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-border-warm bg-surface-inset px-4 py-2 text-xs font-semibold text-espresso hover:bg-surface-warm"
                >
                  Ver todas las mesas
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {filteredMesas.map((m) => {
                  const cfg = MESA_ESTADOS[m.estado] || MESA_ESTADOS.disponible;
                  const isSelected = selectedMesa?.idMesa === m.idMesa;
                  const hasReady = readyMesaIds.has(m.idMesa);

                  return (
                    <button
                      key={m.idMesa}
                      type="button"
                      onClick={() => handleSelectMesa(m.idMesa)}
                      aria-pressed={isSelected}
                      className={`card-hover btn-press flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-surface text-left shadow-(--shadow-card) ${
                        isSelected
                          ? "border-brand ring-2 ring-brand/25"
                          : hasReady
                            ? "border-teal/45"
                            : "border-border-warm"
                      }`}
                    >
                      {/* Banda superior semántica */}
                      <div
                        className={`h-1.5 w-full ${getMesaBandClass(m.estado, hasReady)}`}
                        aria-hidden="true"
                      />

                      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="tabular-nums text-lg font-bold tracking-tight text-espresso">
                              Mesa {m.numero}
                            </span>
                            <span
                              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                                hasReady ? "bg-teal" : cfg.dotClass
                              }`}
                              aria-hidden="true"
                            />
                          </div>

                          <div className="mt-1.5 flex items-center gap-1.5 text-xs text-cocoa">
                            <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{pluralize(m.capacidad, "persona", "personas")}</span>
                          </div>
                        </div>

                        <div className="mt-3.5 flex flex-col items-start gap-1.5">
                          {hasReady ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-teal px-2.5 py-0.5 text-xs font-semibold text-white">
                              <BellRing className="h-3 w-3 shrink-0" aria-hidden="true" />
                              Listo para servir
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.badgeClass}`}
                            >
                              {cfg.label}
                            </span>
                          )}

                          {Number(m.pedidosActivos) > 0 && (
                            <span className="tabular-nums text-xs font-semibold text-espresso">
                              {pluralize(m.pedidosActivos, "pedido activo", "pedidos activos")}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Derecha: Panel operativo sticky en escritorio (>= lg) */}
          <aside className="hidden lg:sticky lg:top-6 lg:col-span-5 lg:block">
            <MesaDetailPanel
              mesa={selectedMesa}
              pedidos={selectedMesaPedidos}
              canOperate={canOperate}
              isAdmin={isAdmin}
              busyAction={busyAction}
              onNewPedido={() => {
                setEditingPedido(null);
                setPedidoModalOpen(true);
              }}
              onChangeMesaEstado={handleChangeMesaEstado}
              onEditPedido={(ped) => {
                setEditingPedido(ped);
                setPedidoModalOpen(true);
              }}
              onDeliverPedido={handleDeliverPedido}
              onRequestCancelPedido={(ped) => setPedidoToCancel(ped)}
            />
          </aside>
        </div>
      )}

      {/* Drawer / Bottom-sheet inmediato en móvil y tablet (< lg) */}
      {mobileDetailOpen && selectedMesa && (
        <div
          className="fixed inset-0 z-40 flex items-end bg-rail/60 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileDetailOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-mesa-sheet-title"
        >
          <div className="w-full" onClick={(e) => e.stopPropagation()}>
            <MesaDetailPanel
              mesa={selectedMesa}
              pedidos={selectedMesaPedidos}
              canOperate={canOperate}
              isAdmin={isAdmin}
              busyAction={busyAction}
              isMobileSheet
              onCloseSheet={() => setMobileDetailOpen(false)}
              onNewPedido={() => {
                setEditingPedido(null);
                setPedidoModalOpen(true);
              }}
              onChangeMesaEstado={handleChangeMesaEstado}
              onEditPedido={(ped) => {
                setEditingPedido(ped);
                setPedidoModalOpen(true);
              }}
              onDeliverPedido={handleDeliverPedido}
              onRequestCancelPedido={(ped) => setPedidoToCancel(ped)}
            />
          </div>
        </div>
      )}

      {isAdmin && (
        <NuevaMesaModal
          open={mesaModalOpen}
          suggestedNumber={suggestedMesaNumber}
          onClose={() => setMesaModalOpen(false)}
          onSaved={(newId) => loadAll(newId, true)}
        />
      )}

      {canOperate && (
        <PedidoFormModal
          open={pedidoModalOpen}
          mesa={selectedMesa}
          editingPedido={editingPedido}
          productos={productos}
          categorias={categorias}
          onClose={() => {
            setPedidoModalOpen(false);
            setEditingPedido(null);
          }}
          onSaved={() => loadAll(selectedMesa?.idMesa, true)}
        />
      )}

      <ConfirmCancelPedidoModal
        pedido={pedidoToCancel}
        busy={busyAction}
        onCancel={() => setPedidoToCancel(null)}
        onConfirm={handleConfirmCancelPedido}
      />
    </div>
  );
}
