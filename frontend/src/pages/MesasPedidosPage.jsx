import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Minus,
  Pencil,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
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
} from "../utils/format";

function NuevaMesaModal({ open, onClose, onSaved }) {
  const [numero, setNumero] = useState("");
  const [capacidad, setCapacidad] = useState("4");
  const [estado, setEstado] = useState("disponible");
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNumero("");
    setCapacidad("4");
    setEstado("disponible");
    setErrorMsg("");
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = Number(numero);
    const cap = Number(capacidad);
    if (!Number.isInteger(num) || num <= 0) {
      setErrorMsg("El número de mesa debe ser un entero positivo.");
      return;
    }
    if (!Number.isInteger(cap) || cap <= 0) {
      setErrorMsg("La capacidad debe ser un entero positivo.");
      return;
    }

    setSaving(true);
    setErrorMsg("");
    try {
      const res = await createMesaRequest({ numero: num, capacidad: cap, estado });
      toast.success(`Mesa #${res.data.numero} registrada`);
      onSaved(res.data.idMesa);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo crear la mesa");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-espresso">Nueva mesa</h2>
            <p className="mt-0.5 text-xs text-cocoa">Agrega una mesa al plano del salón.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="cursor-pointer rounded-lg p-1.5 text-cocoa hover:bg-surface-warm"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-terracotta/30 bg-terracotta-soft px-3 py-2 text-xs font-medium text-terracotta"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                onChange={(e) => setNumero(e.target.value)}
                placeholder="9"
                className="tabular-nums w-full rounded-xl border border-border-warm bg-canvas/50 px-3 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
              />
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
                onChange={(e) => setCapacidad(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-border-warm bg-canvas/50 px-3 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
              />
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
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            >
              <option value="disponible">Disponible</option>
              <option value="reservada">Reservada</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-press cursor-pointer rounded-xl border border-border-warm bg-surface px-4 py-2 text-xs font-semibold text-cocoa"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-dark disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Registrar
            </button>
          </div>
        </form>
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
  const [search, setSearch] = useState("");
  const [catId, setCatId] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [cart, setCart] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSearch("");
    setCatId("");
    setErrorMsg("");

    if (editingPedido) {
      setObservaciones(editingPedido.observaciones || "");
      setCart(
        (editingPedido.items || []).map((it) => {
          const prod = productos.find((p) => p.idProducto === it.idProducto);
          return {
            idProducto: it.idProducto,
            nombre: it.producto || prod?.nombre || `Plato #${it.idProducto}`,
            precio: prod ? Number(prod.precio) : Number(it.precioUnitario),
            cantidad: Number(it.cantidad),
            notas: it.notas || "",
          };
        })
      );
    } else {
      setObservaciones("");
      setCart([]);
    }
  }, [open, editingPedido, productos]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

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
        return prev.map((x, i) =>
          i === idx ? { ...x, cantidad: x.cantidad + 1 } : x
        );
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
          description: `Total recalculado: ${formatCOP(res.data.total)}`,
        });
      } else {
        const res = await createPedidoRequest({
          idMesa: mesa.idMesa,
          observaciones: observaciones.trim() || null,
          items: itemsPayload,
        });
        toast.success(`Comanda #${res.data.idPedido} enviada a cocina`, {
          description: `Mesa #${res.data.mesaNumero} ocupada · Total ${formatCOP(res.data.total)}`,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo registrar el pedido");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pedido-modal-title"
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado modal */}
        <div className="flex items-center justify-between gap-3 border-b border-border-warm px-5 py-4">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-terracotta uppercase">
              Mesa #{mesa.numero} · {mesa.capacidad} personas
            </p>
            <h2 id="pedido-modal-title" className="font-display text-xl font-bold text-espresso">
              {isEdit ? `Editar pedido #${editingPedido.idPedido}` : "Nueva comanda"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comanda"
            className="cursor-pointer rounded-lg p-1.5 text-cocoa hover:bg-surface-warm hover:text-espresso"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cuerpo dividido: selector de carta + resumen carrito */}
        <form
          onSubmit={handleSubmit}
          className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden"
        >
          {/* Izquierda: Catálogo de platos */}
          <div className="flex flex-col border-b border-border-warm p-4 lg:col-span-7 lg:min-h-0 lg:border-r lg:border-b-0">
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-cocoa/70" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar plato para agregar…"
                  className="w-full rounded-xl border border-border-warm bg-canvas/60 py-2 pr-3 pl-9 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCatId("")}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold ${
                    catId === ""
                      ? "border-terracotta bg-terracotta text-white"
                      : "border-border-warm bg-canvas text-cocoa"
                  }`}
                >
                  Todas
                </button>
                {categorias.map((c) => (
                  <button
                    key={c.idCategoria}
                    type="button"
                    onClick={() => setCatId(String(c.idCategoria))}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold ${
                      String(catId) === String(c.idCategoria)
                        ? "border-terracotta bg-terracotta text-white"
                        : "border-border-warm bg-canvas text-cocoa"
                    }`}
                  >
                    {c.nombre}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:flex-1 lg:overflow-y-auto lg:pr-1">
              {filteredMenu.map((prod) => {
                const inCart = cart.find((x) => x.idProducto === prod.idProducto);
                return (
                  <div
                    key={prod.idProducto}
                    className={`flex flex-col justify-between rounded-xl border p-3 ${
                      prod.disponible
                        ? "border-border-warm bg-canvas/40"
                        : "border-saffron/30 bg-saffron-soft/30 opacity-75"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-espresso">{prod.nombre}</p>
                        {!prod.disponible && (
                          <span className="shrink-0 rounded-full border border-saffron/30 bg-saffron-soft px-2 py-0.5 text-[10px] font-semibold text-saffron">
                            Agotado
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-cocoa">{prod.categoria}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="tabular-nums text-sm font-bold text-espresso">
                        {formatCOP(prod.precio)}
                      </span>
                      <button
                        type="button"
                        disabled={!prod.disponible}
                        onClick={() => addProductToCart(prod)}
                        className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg bg-terracotta px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:bg-surface-warm disabled:text-cocoa"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        {inCart ? `Sumar (${inCart.cantidad})` : "Agregar"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Derecha: Resumen de la comanda */}
          <div className="flex flex-col bg-canvas/50 p-4 lg:col-span-5 lg:min-h-0">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-espresso">
                Resumen de comanda
              </h3>
              <span className="rounded-full bg-surface-warm px-2.5 py-0.5 text-xs font-semibold text-cocoa">
                {cart.reduce((acc, it) => acc + it.cantidad, 0)} ítems
              </span>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-terracotta/30 bg-terracotta-soft px-3 py-2 text-xs font-medium text-terracotta"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="mt-3 space-y-2.5 lg:flex-1 lg:overflow-y-auto lg:pr-1">
              {cart.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border-warm bg-surface/70 px-4 py-10 text-center text-xs text-cocoa">
                  Selecciona platos de la carta para armar la comanda de la Mesa #{mesa.numero}.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.idProducto}
                    className="rounded-xl border border-border-warm bg-surface p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-espresso">
                          {item.nombre}
                        </p>
                        <p className="tabular-nums text-xs text-cocoa">
                          {formatCOP(item.precio)} c/u · Subtotal{" "}
                          <strong className="text-espresso">
                            {formatCOP(item.precio * item.cantidad)}
                          </strong>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.idProducto)}
                        aria-label={`Quitar ${item.nombre}`}
                        className="cursor-pointer rounded-lg p-1 text-cocoa hover:bg-terracotta-soft hover:text-terracotta"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="inline-flex items-center rounded-lg border border-border-warm bg-canvas">
                        <button
                          type="button"
                          onClick={() => updateQty(item.idProducto, -1)}
                          aria-label="Disminuir cantidad"
                          className="cursor-pointer p-1.5 text-espresso hover:bg-surface-warm"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="tabular-nums min-w-7 text-center text-xs font-bold text-espresso">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.idProducto, 1)}
                          aria-label="Aumentar cantidad"
                          className="cursor-pointer p-1.5 text-espresso hover:bg-surface-warm"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <input
                        type="text"
                        maxLength={200}
                        value={item.notas}
                        onChange={(e) => updateNotas(item.idProducto, e.target.value)}
                        placeholder="Nota cocina (ej. sin cebolla)"
                        className="min-w-0 flex-1 rounded-lg border border-border-warm bg-canvas/50 px-2.5 py-1.5 text-xs text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 space-y-3 border-t border-border-warm pt-3">
              <input
                type="text"
                maxLength={255}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Observaciones generales del pedido (opcional)"
                className="w-full rounded-xl border border-border-warm bg-surface px-3 py-2 text-xs text-espresso focus:border-terracotta focus:outline-none"
              />

              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-xs font-semibold text-cocoa">Total estimado</p>
                  <p className="text-[10px] text-cocoa/80">
                    Validado en servidor desde precios vigentes (RN-02)
                  </p>
                </div>
                <p className="tabular-nums font-display text-2xl font-bold text-espresso">
                  {formatCOP(estimatedTotal)}
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || cart.length === 0}
                className="btn-press inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {isEdit ? "Guardar cambios del pedido" : "Enviar comanda a cocina"}
              </button>
            </div>
          </div>
        </form>
      </div>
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
  const [errorMsg, setErrorMsg] = useState("");

  const [estadoFilter, setEstadoFilter] = useState("todas");
  const [selectedMesaId, setSelectedMesaId] = useState(null);
  const [busyAction, setBusyAction] = useState(false);

  const [mesaModalOpen, setMesaModalOpen] = useState(false);
  const [pedidoModalOpen, setPedidoModalOpen] = useState(false);
  const [editingPedido, setEditingPedido] = useState(null);

  const loadAll = useCallback(async (focusMesaId = null) => {
    setLoading(true);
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
      setErrorMsg(err.message || "No fue posible cargar el salón y pedidos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const stats = useMemo(() => {
    const disponibles = mesas.filter((m) => m.estado === "disponible").length;
    const ocupadas = mesas.filter((m) => m.estado === "ocupada").length;
    const reservadas = mesas.filter((m) => m.estado === "reservada").length;
    const pedidosActivos = pedidos.filter((p) =>
      ["pendiente", "en_preparacion", "listo"].includes(p.estado)
    ).length;
    return { disponibles, ocupadas, reservadas, pedidosActivos };
  }, [mesas, pedidos]);

  const filteredMesas = useMemo(() => {
    if (estadoFilter === "todas") return mesas;
    return mesas.filter((m) => m.estado === estadoFilter);
  }, [mesas, estadoFilter]);

  const selectedMesa = useMemo(
    () => mesas.find((m) => m.idMesa === selectedMesaId) || null,
    [mesas, selectedMesaId]
  );

  const selectedMesaPedidos = useMemo(() => {
    if (!selectedMesa) return [];
    return pedidos.filter((p) => p.idMesa === selectedMesa.idMesa);
  }, [pedidos, selectedMesa]);

  const handleChangeMesaEstado = async (nuevoEstado) => {
    if (!selectedMesa || !canOperate || selectedMesa.estado === nuevoEstado) return;
    setBusyAction(true);
    try {
      await cambiarEstadoMesaRequest(selectedMesa.idMesa, nuevoEstado);
      toast.success(`Mesa #${selectedMesa.numero} marcada como ${nuevoEstado}`);
      await loadAll(selectedMesa.idMesa);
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
            ? `Mesa #${pedido.mesaNumero} liberada automáticamente (RN-05)`
            : `Estado actualizado a entregado`,
      });
      await loadAll(selectedMesa?.idMesa);
    } catch (err) {
      toast.error("No se pudo confirmar la entrega", { description: err.message });
    } finally {
      setBusyAction(false);
    }
  };

  const handleCancelPedido = async (pedido) => {
    setBusyAction(true);
    try {
      const res = await cancelarPedidoRequest(pedido.idPedido);
      toast.info(`Pedido #${pedido.idPedido} cancelado`, {
        description:
          res.data.mesaEstado === "disponible"
            ? `Mesa #${pedido.mesaNumero} liberada automáticamente (RN-05)`
            : "Cancelación registrada",
      });
      await loadAll(selectedMesa?.idMesa);
    } catch (err) {
      toast.error("No se pudo cancelar el pedido", { description: err.message });
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-terracotta uppercase">
            Operación de Salón · POS
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Mesas y Pedidos
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Selecciona una mesa para registrar comandas, editar pedidos pendientes o consultar su
            estado en cocina.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadAll(selectedMesaId)}
            disabled={loading}
            className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-xs font-semibold text-cocoa hover:bg-surface-warm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setMesaModalOpen(true)}
              className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-terracotta px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-terracotta-dark"
            >
              <Plus className="h-4 w-4" />
              Nueva mesa
            </button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Disponibles</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-sage">
            {stats.disponibles}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Ocupadas</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-terracotta">
            {stats.ocupadas}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Reservadas</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-saffron">
            {stats.reservadas}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Pedidos activos</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-espresso">
            {stats.pedidosActivos}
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
          Cargando plano del salón…
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Izquierda: Mapa de mesas */}
          <section className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-warm bg-surface p-3.5 shadow-(--shadow-card)">
              <span className="text-xs font-bold text-espresso">Filtrar salón</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "todas", label: "Todas" },
                  { key: "disponible", label: "Disponibles" },
                  { key: "ocupada", label: "Ocupadas" },
                  { key: "reservada", label: "Reservadas" },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setEstadoFilter(opt.key)}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
                      estadoFilter === opt.key
                        ? "border-terracotta bg-terracotta text-white"
                        : "border-border-warm bg-canvas text-cocoa hover:text-espresso"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {filteredMesas.map((m) => {
                const cfg = MESA_ESTADOS[m.estado] || MESA_ESTADOS.disponible;
                const isSelected = selectedMesa?.idMesa === m.idMesa;
                return (
                  <button
                    key={m.idMesa}
                    type="button"
                    onClick={() => setSelectedMesaId(m.idMesa)}
                    className={`card-hover btn-press cursor-pointer rounded-2xl border p-4 text-left shadow-(--shadow-card) ${
                      isSelected
                        ? "border-terracotta bg-surface ring-2 ring-terracotta/25"
                        : "border-border-warm bg-surface"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xl font-bold text-espresso">
                        Mesa {m.numero}
                      </span>
                      <span className={`h-2.5 w-2.5 rounded-full ${cfg.dotClass}`} />
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-cocoa">
                      <Users className="h-3.5 w-3.5" />
                      <span>{m.capacidad} personas</span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cfg.badgeClass}`}
                      >
                        {cfg.label}
                      </span>
                      {m.pedidosActivos > 0 && (
                        <span className="tabular-nums rounded-full bg-espresso px-2 py-0.5 text-[10px] font-bold text-white">
                          {m.pedidosActivos} act.
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Derecha: Panel operativo de la mesa seleccionada */}
          <aside className="lg:col-span-5">
            {selectedMesa ? (
              <div className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card)">
                <div className="flex items-start justify-between gap-3 border-b border-border-warm pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-2xl font-bold text-espresso">
                        Mesa #{selectedMesa.numero}
                      </h2>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          (MESA_ESTADOS[selectedMesa.estado] || MESA_ESTADOS.disponible).badgeClass
                        }`}
                      >
                        {(MESA_ESTADOS[selectedMesa.estado] || MESA_ESTADOS.disponible).label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-cocoa">
                      Capacidad para {selectedMesa.capacidad} comensales ·{" "}
                      {selectedMesa.pedidosActivos} pedido(s) activo(s)
                    </p>
                  </div>
                </div>

                {/* Controles operativos para Mesero y Admin */}
                {canOperate && (
                  <div className="mt-4 space-y-3 border-b border-border-warm pb-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPedido(null);
                        setPedidoModalOpen(true);
                      }}
                      className="btn-press inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-terracotta-dark"
                    >
                      <ClipboardList className="h-4 w-4" />
                      Nuevo pedido en Mesa #{selectedMesa.numero}
                    </button>

                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold text-cocoa">
                        Cambiar estado manual{" "}
                        {selectedMesa.pedidosActivos > 0 && "(protegida por RN-05)"}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {["disponible", "reservada", "ocupada"].map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={busyAction || selectedMesa.estado === st}
                            onClick={() => handleChangeMesaEstado(st)}
                            className={`btn-press cursor-pointer rounded-xl border px-2 py-1.5 text-xs font-semibold capitalize disabled:cursor-not-allowed ${
                              selectedMesa.estado === st
                                ? "border-espresso bg-espresso text-white"
                                : "border-border-warm bg-canvas text-cocoa hover:text-espresso disabled:opacity-50"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Pedidos de la mesa */}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-cocoa uppercase">
                      <ReceiptText className="h-3.5 w-3.5" />
                      Pedidos de esta mesa ({selectedMesaPedidos.length})
                    </h3>
                  </div>

                  {selectedMesaPedidos.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border-warm bg-canvas/50 px-4 py-8 text-center text-xs text-cocoa">
                      Esta mesa aún no tiene pedidos registrados en la jornada.
                    </div>
                  ) : (
                    <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                      {selectedMesaPedidos.map((ped) => {
                        const stCfg = PEDIDO_ESTADOS[ped.estado] || PEDIDO_ESTADOS.pendiente;
                        const canEdit = canOperate && ped.estado === "pendiente";
                        const canDeliver = canOperate && ped.estado === "listo";
                        const canCancel =
                          (ped.estado === "pendiente" && canOperate) ||
                          (["en_preparacion", "listo"].includes(ped.estado) && isAdmin);

                        return (
                          <article
                            key={ped.idPedido}
                            className="rounded-xl border border-border-warm bg-canvas/60 p-3.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-espresso">
                                  Pedido #{ped.idPedido}
                                </p>
                                <p className="text-[11px] text-cocoa">
                                  {ped.mesero} · {formatDateTime(ped.creadoEn)}
                                </p>
                              </div>
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${stCfg.badgeClass}`}
                              >
                                {stCfg.label}
                              </span>
                            </div>

                            <ul className="mt-2.5 space-y-1 border-t border-border-warm/70 pt-2 text-xs">
                              {(ped.items || []).map((it) => (
                                <li
                                  key={it.idDetallePedido}
                                  className="flex items-start justify-between gap-2"
                                >
                                  <span className="text-espresso">
                                    <strong>{it.cantidad}×</strong> {it.producto}
                                    {it.notas && (
                                      <span className="block text-[11px] italic text-cocoa">
                                        “{it.notas}”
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
                              <p className="mt-2 rounded-lg bg-surface px-2.5 py-1.5 text-[11px] text-cocoa">
                                <strong>Obs.:</strong> {ped.observaciones}
                              </p>
                            )}

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-warm/70 pt-2.5">
                              <p className="tabular-nums font-display text-base font-bold text-espresso">
                                Total: {formatCOP(ped.total)}
                              </p>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {canEdit && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingPedido(ped);
                                      setPedidoModalOpen(true);
                                    }}
                                    className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-warm bg-surface px-2.5 py-1 text-[11px] font-semibold text-espresso hover:bg-surface-warm"
                                  >
                                    <Pencil className="h-3 w-3" />
                                    Editar
                                  </button>
                                )}

                                {canDeliver && (
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleDeliverPedido(ped)}
                                    className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg bg-sage px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sage/90 disabled:opacity-50"
                                  >
                                    <CheckCircle2 className="h-3 w-3" />
                                    Entregar
                                  </button>
                                )}

                                {canCancel && (
                                  <button
                                    type="button"
                                    disabled={busyAction}
                                    onClick={() => handleCancelPedido(ped)}
                                    className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-terracotta/25 bg-terracotta-soft px-2.5 py-1 text-[11px] font-semibold text-terracotta hover:bg-terracotta hover:text-white disabled:opacity-50"
                                  >
                                    <XCircle className="h-3 w-3" />
                                    Cancelar
                                  </button>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border-warm bg-surface p-8 text-center text-sm text-cocoa">
                Selecciona una mesa del salón para ver sus detalles y pedidos.
              </div>
            )}
          </aside>
        </div>
      )}

      {isAdmin && (
        <NuevaMesaModal
          open={mesaModalOpen}
          onClose={() => setMesaModalOpen(false)}
          onSaved={(newId) => loadAll(newId)}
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
          onSaved={() => loadAll(selectedMesa?.idMesa)}
        />
      )}
    </div>
  );
}
