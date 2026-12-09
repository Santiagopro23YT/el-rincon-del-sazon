import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  FolderPlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Tag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createCategoriaRequest,
  createProductoRequest,
  desactivarCategoriaRequest,
  desactivarProductoRequest,
  listCategoriasRequest,
  listProductosRequest,
  toggleDisponibilidadRequest,
  updateCategoriaRequest,
  updateProductoRequest,
} from "../api/menu.api";
import { useAuth } from "../context/AuthContext";
import { formatCOP } from "../utils/format";

function ProductoFormModal({ open, editingProduct, activeCategories, onClose, onSaved }) {
  const [form, setForm] = useState({
    idCategoria: "",
    nombre: "",
    descripcion: "",
    precio: "",
    disponible: true,
  });
  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setForm({
        idCategoria: String(editingProduct.idCategoria),
        nombre: editingProduct.nombre || "",
        descripcion: editingProduct.descripcion || "",
        precio: String(editingProduct.precio ?? ""),
        disponible: Boolean(editingProduct.disponible),
      });
    } else {
      setForm({
        idCategoria: String(activeCategories[0]?.idCategoria || ""),
        nombre: "",
        descripcion: "",
        precio: "",
        disponible: true,
      });
    }
    setErrorMsg("");
  }, [open, editingProduct, activeCategories]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isEdit = Boolean(editingProduct);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    const descripcion = form.descripcion.trim() || null;
    const precio = Number(form.precio);
    const idCategoria = Number(form.idCategoria);

    if (!idCategoria) {
      setErrorMsg("Selecciona una categoría activa para el plato.");
      return;
    }
    if (nombre.length < 2) {
      setErrorMsg("El nombre del plato debe tener al menos 2 caracteres.");
      return;
    }
    if (!Number.isFinite(precio) || precio <= 0) {
      setErrorMsg("El precio del plato debe ser un número mayor a cero.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    try {
      const payload = {
        idCategoria,
        nombre,
        descripcion,
        precio,
        disponible: form.disponible,
      };
      if (isEdit) {
        const res = await updateProductoRequest(editingProduct.idProducto, payload);
        toast.success("Plato actualizado", { description: res.data.nombre });
      } else {
        const res = await createProductoRequest(payload);
        toast.success("Plato registrado en la carta", { description: res.data.nombre });
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo guardar el plato");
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
      aria-labelledby="producto-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="producto-modal-title" className="font-display text-xl font-bold text-espresso">
              {isEdit ? "Editar plato" : "Nuevo plato"}
            </h2>
            <p className="mt-0.5 text-xs text-cocoa">
              {isEdit
                ? "Modifica el precio, categoría o descripción sin afectar pedidos históricos."
                : "Agrega un nuevo producto a la carta de El Rincón del Sazón."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="cursor-pointer rounded-lg p-1.5 text-cocoa hover:bg-surface-warm hover:text-espresso"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-terracotta/30 bg-terracotta-soft px-3 py-2.5 text-xs font-medium text-terracotta"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="p-categoria" className="block text-xs font-semibold text-espresso">
              Categoría
            </label>
            <select
              id="p-categoria"
              value={form.idCategoria}
              onChange={(e) => setForm((f) => ({ ...f, idCategoria: e.target.value }))}
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            >
              {activeCategories.map((c) => (
                <option key={c.idCategoria} value={c.idCategoria}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="p-nombre" className="block text-xs font-semibold text-espresso">
              Nombre del plato
            </label>
            <input
              id="p-nombre"
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              placeholder="Ej. Cazuela de Frijoles"
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="p-desc" className="block text-xs font-semibold text-espresso">
              Descripción (opcional)
            </label>
            <textarea
              id="p-desc"
              rows={3}
              maxLength={255}
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              placeholder="Ingredientes principales y acompañamientos…"
              className="w-full resize-none rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="p-precio" className="block text-xs font-semibold text-espresso">
                Precio (COP)
              </label>
              <input
                id="p-precio"
                type="number"
                min="1"
                step="100"
                required
                value={form.precio}
                onChange={(e) => setForm((f) => ({ ...f, precio: e.target.value }))}
                placeholder="28000"
                className="tabular-nums w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-warm bg-canvas/50 px-3 py-2.5 text-xs font-semibold text-espresso select-none">
                <input
                  type="checkbox"
                  checked={form.disponible}
                  onChange={(e) => setForm((f) => ({ ...f, disponible: e.target.checked }))}
                  className="accent-sage"
                />
                Disponible ahora
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-press cursor-pointer rounded-xl border border-border-warm bg-surface px-4 py-2.5 text-xs font-semibold text-cocoa hover:bg-surface-warm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-press inline-flex cursor-pointer items-center gap-2 rounded-xl bg-terracotta px-4 py-2.5 text-xs font-semibold text-white hover:bg-terracotta-dark disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEdit ? "Guardar cambios" : "Registrar plato"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoriasModal({ open, categories, onClose, onChanged }) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNombre("");
    setDescripcion("");
    setEditingId(null);
    setErrorMsg("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = nombre.trim();
    if (cleanName.length < 2) {
      setErrorMsg("El nombre de la categoría debe tener al menos 2 caracteres.");
      return;
    }

    setBusy(true);
    setErrorMsg("");
    try {
      const payload = { nombre: cleanName, descripcion: descripcion.trim() || null };
      if (editingId) {
        await updateCategoriaRequest(editingId, payload);
        toast.success("Categoría actualizada");
      } else {
        await createCategoriaRequest(payload);
        toast.success("Categoría creada", { description: cleanName });
      }
      setNombre("");
      setDescripcion("");
      setEditingId(null);
      onChanged();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo guardar la categoría");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (cat) => {
    setBusy(true);
    setErrorMsg("");
    try {
      if (cat.activa) {
        await desactivarCategoriaRequest(cat.idCategoria);
        toast.info("Categoría desactivada (RN-01 / RN-06)", {
          description: `Sus platos quedaron ocultos en el catálogo normal`,
        });
      } else {
        await updateCategoriaRequest(cat.idCategoria, { activa: true });
        toast.success("Categoría reactivada", { description: cat.nombre });
      }
      onChanged();
    } catch (err) {
      toast.error("Error al actualizar categoría", { description: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="categorias-modal-title"
    >
      <div
        className="flex max-h-[85dvh] w-full max-w-lg flex-col rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="categorias-modal-title"
              className="font-display text-xl font-bold text-espresso"
            >
              Categorías del menú
            </h2>
            <p className="mt-0.5 text-xs text-cocoa">
              Organiza la carta. Al desactivar una categoría sus platos se ocultan (RN-01 / RN-06).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="cursor-pointer rounded-lg p-1.5 text-cocoa hover:bg-surface-warm hover:text-espresso"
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

        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-2.5 rounded-xl border border-border-warm bg-canvas/60 p-3.5"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={editingId ? "Nuevo nombre…" : "Nueva categoría (ej. Sopas)"}
              className="flex-1 rounded-xl border border-border-warm bg-surface px-3 py-2 text-sm text-espresso focus:border-terracotta focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="btn-press inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-dark disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              {editingId ? "Guardar" : "Crear"}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Descripción breve (opcional)"
              className="flex-1 rounded-xl border border-border-warm bg-surface px-3 py-1.5 text-xs text-espresso focus:border-terracotta focus:outline-none"
            />
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setNombre("");
                  setDescripcion("");
                }}
                className="cursor-pointer text-xs font-semibold text-cocoa hover:text-espresso"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <div
              key={cat.idCategoria}
              className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-espresso">{cat.nombre}</p>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      cat.activa
                        ? "border-sage/25 bg-sage-soft text-sage"
                        : "border-border-warm bg-surface-warm text-cocoa"
                    }`}
                  >
                    {cat.activa ? "Activa" : "Inactiva"}
                  </span>
                </div>
                {cat.descripcion && (
                  <p className="truncate text-xs text-cocoa">{cat.descripcion}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.idCategoria);
                    setNombre(cat.nombre);
                    setDescripcion(cat.descripcion || "");
                  }}
                  title="Editar categoría"
                  className="btn-press cursor-pointer rounded-lg border border-border-warm bg-canvas p-1.5 text-cocoa hover:text-espresso"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleToggleActive(cat)}
                  className={`btn-press cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    cat.activa
                      ? "border-terracotta/25 bg-terracotta-soft text-terracotta hover:bg-terracotta hover:text-white"
                      : "border-sage/25 bg-sage-soft text-sage hover:bg-sage hover:text-white"
                  }`}
                >
                  {cat.activa ? "Desactivar" : "Reactivar"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MenuPage() {
  const { user } = useAuth();
  const isAdmin = user?.rol === "Administrador";

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategoriaId, setSelectedCategoriaId] = useState("");
  const [disponibleFilter, setDisponibleFilter] = useState("todos");
  const [showInactive, setShowInactive] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [catRes, prodRes] = await Promise.all([
        listCategoriasRequest({ incluirInactivas: isAdmin }),
        listProductosRequest({
          incluirInactivos: isAdmin && showInactive,
        }),
      ]);
      setCategorias(catRes?.data || []);
      setProductos(prodRes?.data || []);
    } catch (err) {
      setErrorMsg(err.message || "No fue posible cargar el menú");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, showInactive]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeCategories = useMemo(
    () => categorias.filter((c) => c.activa),
    [categorias]
  );

  const stats = useMemo(() => {
    const visibles = productos.filter((p) => p.activo && p.categoriaActiva);
    const disponibles = visibles.filter((p) => p.disponible).length;
    return {
      total: visibles.length,
      disponibles,
      agotados: visibles.length - disponibles,
      categoriasActivas: activeCategories.length,
    };
  }, [productos, activeCategories]);

  const filteredProductos = useMemo(() => {
    const term = search.trim().toLowerCase();
    return productos.filter((p) => {
      if (selectedCategoriaId && String(p.idCategoria) !== String(selectedCategoriaId)) {
        return false;
      }
      if (disponibleFilter === "disponibles" && !p.disponible) return false;
      if (disponibleFilter === "agotados" && p.disponible) return false;
      if (term) {
        const match =
          p.nombre.toLowerCase().includes(term) ||
          (p.descripcion || "").toLowerCase().includes(term) ||
          (p.categoria || "").toLowerCase().includes(term);
        if (!match) return false;
      }
      return true;
    });
  }, [productos, search, selectedCategoriaId, disponibleFilter]);

  const handleToggleDisponible = async (producto) => {
    if (!isAdmin || !producto.activo) return;
    setTogglingId(producto.idProducto);
    try {
      const nuevoValor = !producto.disponible;
      const res = await toggleDisponibilidadRequest(producto.idProducto, nuevoValor);
      setProductos((prev) =>
        prev.map((p) => (p.idProducto === producto.idProducto ? res.data : p))
      );
      toast.success(
        nuevoValor ? "Plato marcado como disponible" : "Plato marcado como agotado",
        { description: producto.nombre }
      );
    } catch (err) {
      toast.error("No se pudo actualizar disponibilidad", { description: err.message });
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleLogicalActive = async (producto) => {
    setTogglingId(producto.idProducto);
    try {
      if (producto.activo) {
        await desactivarProductoRequest(producto.idProducto);
        toast.info("Plato desactivado lógicamente (RN-06)", {
          description: `${producto.nombre} permanece en reportes históricos`,
        });
      } else {
        await updateProductoRequest(producto.idProducto, { activo: true, disponible: true });
        toast.success("Plato reactivado en la carta", { description: producto.nombre });
      }
      await loadData();
    } catch (err) {
      toast.error("No se pudo actualizar el plato", { description: err.message });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-terracotta uppercase">
            {isAdmin ? "Administración · Catálogo" : "Consulta de Carta"}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            {isAdmin ? "Gestión del Menú" : "Carta del Restaurante"}
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            {isAdmin
              ? "Administra categorías, platos, precios en COP y disponibilidad inmediata en cocina."
              : "Consulta precios vigentes y disponibilidad en tiempo real de todos los platos."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-xs font-semibold text-cocoa hover:bg-surface-warm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setCategoriesModalOpen(true)}
                className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-xs font-semibold text-espresso hover:bg-surface-warm"
              >
                <FolderPlus className="h-4 w-4 text-terracotta" />
                Categorías
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-terracotta px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-terracotta-dark"
              >
                <Plus className="h-4 w-4" />
                Nuevo plato
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Platos activos</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-espresso">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Disponibles</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-sage">
            {stats.disponibles}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Agotados</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-saffron">
            {stats.agotados}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Categorías</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-espresso">
            {stats.categoriasActivas}
          </p>
        </div>
      </div>

      {/* Chips de categoría + buscador */}
      <div className="space-y-3 rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategoriaId("")}
            className={`btn-press cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              selectedCategoriaId === ""
                ? "border-terracotta bg-terracotta text-white"
                : "border-border-warm bg-canvas text-cocoa hover:text-espresso"
            }`}
          >
            Todas
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.idCategoria}
              type="button"
              onClick={() => setSelectedCategoriaId(String(cat.idCategoria))}
              className={`btn-press cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                String(selectedCategoriaId) === String(cat.idCategoria)
                  ? "border-terracotta bg-terracotta text-white"
                  : "border-border-warm bg-canvas text-cocoa hover:text-espresso"
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa/70" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar plato por nombre o ingredientes…"
              className="w-full rounded-xl border border-border-warm bg-canvas/50 py-2 pr-3.5 pl-10 text-sm text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-border-warm bg-canvas/70 p-1">
              {[
                { key: "todos", label: "Todos" },
                { key: "disponibles", label: "Disponibles" },
                { key: "agotados", label: "Agotados" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setDisponibleFilter(tab.key)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    disponibleFilter === tab.key
                      ? "bg-surface text-espresso shadow-2xs"
                      : "text-cocoa hover:text-espresso"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {isAdmin && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-warm bg-canvas/50 px-3 py-2 text-xs font-semibold text-cocoa select-none">
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                  className="accent-terracotta"
                />
                Inactivos
              </label>
            )}
          </div>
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
          Cargando carta…
        </div>
      ) : filteredProductos.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface py-14 text-center text-sm text-cocoa">
          No hay platos que coincidan con la búsqueda o filtros seleccionados.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProductos.map((p) => {
            const busy = togglingId === p.idProducto;
            const isArchived = !p.activo || !p.categoriaActiva;
            return (
              <article
                key={p.idProducto}
                className={`card-hover flex flex-col justify-between rounded-2xl border bg-surface p-5 shadow-(--shadow-card) ${
                  isArchived
                    ? "border-border-warm/80 opacity-75"
                    : p.disponible
                      ? "border-border-warm"
                      : "border-saffron/35 bg-saffron-soft/20"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-terracotta uppercase">
                      <Tag className="h-3 w-3" />
                      {p.categoria}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        isArchived
                          ? "border-border-warm bg-surface-warm text-cocoa"
                          : p.disponible
                            ? "border-sage/25 bg-sage-soft text-sage"
                            : "border-saffron/30 bg-saffron-soft text-saffron"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isArchived
                            ? "bg-cocoa/60"
                            : p.disponible
                              ? "bg-sage"
                              : "bg-saffron"
                        }`}
                      />
                      {isArchived ? "Inactivo" : p.disponible ? "Disponible" : "Agotado"}
                    </span>
                  </div>

                  <h3 className="font-display mt-2.5 text-lg font-bold text-espresso">
                    {p.nombre}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-cocoa">
                    {p.descripcion || "Especialidad tradicional preparada al momento."}
                  </p>
                </div>

                <div className="mt-5 border-t border-border-warm pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="tabular-nums font-display text-xl font-bold text-espresso">
                      {formatCOP(p.precio)}
                    </p>

                    {isAdmin && !isArchived && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleDisponible(p)}
                        className={`btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${
                          p.disponible
                            ? "border-saffron/30 bg-saffron-soft text-saffron hover:bg-saffron hover:text-white"
                            : "border-sage/30 bg-sage-soft text-sage hover:bg-sage hover:text-white"
                        }`}
                      >
                        {busy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {p.disponible ? "Marcar agotado" : "Habilitar"}
                      </button>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="mt-3 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setProductModalOpen(true);
                        }}
                        className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-warm bg-canvas px-2.5 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-warm"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleToggleLogicalActive(p)}
                        className={`btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          p.activo
                            ? "border-terracotta/25 bg-terracotta-soft text-terracotta hover:bg-terracotta hover:text-white"
                            : "border-sage/25 bg-sage-soft text-sage hover:bg-sage hover:text-white"
                        }`}
                      >
                        {p.activo ? (
                          <>
                            <Archive className="h-3.5 w-3.5" />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reactivar
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {isAdmin && (
        <>
          <ProductoFormModal
            open={productModalOpen}
            editingProduct={editingProduct}
            activeCategories={activeCategories}
            onClose={() => setProductModalOpen(false)}
            onSaved={loadData}
          />
          <CategoriasModal
            open={categoriesModalOpen}
            categories={categorias}
            onClose={() => setCategoriesModalOpen(false)}
            onChanged={loadData}
          />
        </>
      )}
    </div>
  );
}
