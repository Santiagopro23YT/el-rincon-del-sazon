import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Archive,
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
import { formatCOP, pluralize } from "../utils/format";

function ConfirmDeactivateMenuModal({ target, busy, onClose, onConfirm }) {
  useEffect(() => {
    if (!target) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [target, busy, onClose]);

  if (!target) return null;

  const isCategory = target.type === "categoria";

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-rail/60 p-4 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-retire-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
            <Archive className="h-5 w-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Cerrar confirmación"
            className="btn-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-cocoa hover:bg-surface-inset hover:text-espresso disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2
          id="confirm-retire-title"
          className="mt-4 text-lg font-bold tracking-tight text-espresso"
        >
          {isCategory ? "¿Desactivar categoría?" : "¿Retirar plato de la carta?"}
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
          {isCategory ? (
            <>
              Al desactivar <strong className="font-semibold text-espresso">{target.item.nombre}</strong>
              , todos sus platos dejarán de aparecer para nuevas comandas. Podrás reactivarla cuando
              lo necesites y se conservará el historial de ventas.
            </>
          ) : (
            <>
              <strong className="font-semibold text-espresso">{target.item.nombre}</strong> dejará
              de estar visible en la carta activa, pero permanecerá intacto en los reportes
              históricos de ventas.
            </>
          )}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface px-4 py-2 text-sm font-semibold text-espresso hover:bg-surface-inset disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger-dark disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isCategory ? "Sí, desactivar" : "Sí, retirar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductoFormModal({ open, editingProduct, activeCategories, onClose, onSaved }) {
  const [form, setForm] = useState({
    idCategoria: "",
    nombre: "",
    descripcion: "",
    precio: "",
    disponible: true,
  });
  const [fieldErrors, setFieldErrors] = useState({ idCategoria: "", nombre: "", precio: "" });
  const [submitError, setSubmitError] = useState("");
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
    setFieldErrors({ idCategoria: "", nombre: "", precio: "" });
    setSubmitError("");
  }, [open, editingProduct, activeCategories]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const isEdit = Boolean(editingProduct);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    const descripcion = form.descripcion.trim() || null;
    const precio = Number(form.precio);
    const idCategoria = Number(form.idCategoria);

    const nextErrors = { idCategoria: "", nombre: "", precio: "" };
    if (!idCategoria) nextErrors.idCategoria = "Selecciona una categoría activa.";
    if (nombre.length < 2) nextErrors.nombre = "Ingresa un nombre de al menos 2 caracteres.";
    if (!Number.isFinite(precio) || precio <= 0) {
      nextErrors.precio = "Ingresa un precio mayor a 0.";
    }

    if (nextErrors.idCategoria || nextErrors.nombre || nextErrors.precio) {
      setFieldErrors(nextErrors);
      setSubmitError("");
      return;
    }

    setSaving(true);
    setSubmitError("");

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
      setSubmitError(err.message || "No se pudo guardar el plato.");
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
      aria-labelledby="producto-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="producto-modal-title" className="text-xl font-bold tracking-tight text-espresso">
              {isEdit ? "Editar plato" : "Nuevo plato"}
            </h2>
            <p className="mt-1 text-xs text-cocoa">
              {isEdit
                ? "Los cambios de precio aplican únicamente a nuevas comandas."
                : "Registra un nuevo plato en la carta activa."}
            </p>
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
          <div className="space-y-1.5">
            <label htmlFor="p-categoria" className="block text-xs font-semibold text-espresso">
              Categoría
            </label>
            <select
              id="p-categoria"
              value={form.idCategoria}
              onChange={(e) => {
                setForm((f) => ({ ...f, idCategoria: e.target.value }));
                if (fieldErrors.idCategoria) setFieldErrors((p) => ({ ...p, idCategoria: "" }));
              }}
              aria-invalid={Boolean(fieldErrors.idCategoria)}
              aria-describedby={fieldErrors.idCategoria ? "p-categoria-error" : undefined}
              className={`min-h-11 w-full rounded-xl border bg-surface-inset px-3.5 py-2 text-sm text-espresso focus:bg-surface ${
                fieldErrors.idCategoria
                  ? "border-danger bg-danger-soft/30"
                  : "border-border-warm focus:border-brand"
              }`}
            >
              {activeCategories.map((c) => (
                <option key={c.idCategoria} value={c.idCategoria}>
                  {c.nombre}
                </option>
              ))}
            </select>
            {fieldErrors.idCategoria && (
              <p id="p-categoria-error" className="text-xs font-medium text-danger">
                {fieldErrors.idCategoria}
              </p>
            )}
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
              onChange={(e) => {
                setForm((f) => ({ ...f, nombre: e.target.value }));
                if (fieldErrors.nombre) setFieldErrors((p) => ({ ...p, nombre: "" }));
              }}
              aria-invalid={Boolean(fieldErrors.nombre)}
              aria-describedby={fieldErrors.nombre ? "p-nombre-error" : undefined}
              placeholder="Ej. Cazuela de Frijoles"
              className={`min-h-11 w-full rounded-xl border bg-surface-inset px-3.5 py-2 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                fieldErrors.nombre
                  ? "border-danger bg-danger-soft/30"
                  : "border-border-warm focus:border-brand"
              }`}
            />
            {fieldErrors.nombre && (
              <p id="p-nombre-error" className="text-xs font-medium text-danger">
                {fieldErrors.nombre}
              </p>
            )}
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
              className="w-full resize-none rounded-xl border border-border-warm bg-surface-inset px-3.5 py-2.5 text-sm text-espresso placeholder:text-cocoa focus:border-brand focus:bg-surface"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                onChange={(e) => {
                  setForm((f) => ({ ...f, precio: e.target.value }));
                  if (fieldErrors.precio) setFieldErrors((p) => ({ ...p, precio: "" }));
                }}
                aria-invalid={Boolean(fieldErrors.precio)}
                aria-describedby={fieldErrors.precio ? "p-precio-error" : undefined}
                placeholder="28000"
                className={`tabular-nums min-h-11 w-full rounded-xl border bg-surface-inset px-3.5 py-2 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                  fieldErrors.precio
                    ? "border-danger bg-danger-soft/30"
                    : "border-border-warm focus:border-brand"
                }`}
              />
              {fieldErrors.precio && (
                <p id="p-precio-error" className="text-xs font-medium text-danger">
                  {fieldErrors.precio}
                </p>
              )}
            </div>

            <div className="flex items-end">
              <label className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-xs font-semibold text-espresso select-none">
                <input
                  type="checkbox"
                  checked={form.disponible}
                  onChange={(e) => setForm((f) => ({ ...f, disponible: e.target.checked }))}
                  className="h-4 w-4 accent-laurel"
                />
                Disponible ahora
              </label>
            </div>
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
              className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isEdit ? "Guardar cambios" : "Registrar plato"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoriasModal({ open, categories, onClose, onChanged, onRequestDeactivateCategory }) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNombre("");
    setDescripcion("");
    setEditingId(null);
    setNameError("");
    setSubmitError("");
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busy, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = nombre.trim();
    if (cleanName.length < 2) {
      setNameError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    setBusy(true);
    setNameError("");
    setSubmitError("");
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
      setSubmitError(err.message || "No se pudo guardar la categoría.");
    } finally {
      setBusy(false);
    }
  };

  const handleReactivateCategory = async (cat) => {
    setBusy(true);
    try {
      await updateCategoriaRequest(cat.idCategoria, { activa: true });
      toast.success("Categoría reactivada", { description: cat.nombre });
      onChanged();
    } catch (err) {
      toast.error("Error al reactivar categoría", { description: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rail/60 p-4 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="categorias-modal-title"
    >
      <div
        className="flex max-h-[86dvh] w-full max-w-lg flex-col rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="categorias-modal-title"
              className="text-xl font-bold tracking-tight text-espresso"
            >
              Categorías del menú
            </h2>
            <p className="mt-1 text-xs text-cocoa">
              Organiza las secciones de la carta. Las categorías inactivas ocultan sus platos sin
              perder el histórico.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Cerrar ventana de categorías"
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-xl bg-surface-inset p-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="cat-nombre" className="block text-xs font-semibold text-espresso">
              {editingId ? "Editar nombre de categoría" : "Nueva categoría"}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="cat-nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  if (nameError) setNameError("");
                }}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? "cat-nombre-error" : undefined}
                placeholder="Ej. Sopas tradicionales"
                className={`min-h-11 flex-1 rounded-xl border bg-surface px-3 py-2 text-sm text-espresso placeholder:text-cocoa ${
                  nameError ? "border-danger" : "border-border-warm focus:border-brand"
                }`}
              />
              <button
                type="submit"
                disabled={busy}
                className="btn-press inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                {editingId ? "Guardar" : "Crear"}
              </button>
            </div>
            {nameError && (
              <p id="cat-nombre-error" className="text-xs font-medium text-danger">
                {nameError}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cat-desc" className="block text-xs font-semibold text-espresso">
              Descripción breve (opcional)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="cat-desc"
                type="text"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ej. Caldos y sopas hechas al día"
                className="min-h-10 flex-1 rounded-xl border border-border-warm bg-surface px-3 py-1.5 text-xs text-espresso placeholder:text-cocoa focus:border-brand"
              />
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setNombre("");
                    setDescripcion("");
                    setNameError("");
                  }}
                  className="btn-press min-h-10 cursor-pointer rounded-xl px-3 text-xs font-semibold text-cocoa hover:bg-surface hover:text-espresso"
                >
                  Cancelar
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <div
              key={cat.idCategoria}
              className="flex items-center justify-between gap-3 rounded-xl bg-surface-inset px-3.5 py-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-espresso">{cat.nombre}</p>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                      cat.activa
                        ? "border-laurel/25 bg-laurel-soft text-laurel"
                        : "border-border-warm bg-surface text-cocoa"
                    }`}
                  >
                    {cat.activa ? "Activa" : "Inactiva"}
                  </span>
                </div>
                {cat.descripcion && (
                  <p className="mt-0.5 truncate text-xs text-cocoa">{cat.descripcion}</p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.idCategoria);
                    setNombre(cat.nombre);
                    setDescripcion(cat.descripcion || "");
                    setNameError("");
                  }}
                  aria-label={`Editar categoría ${cat.nombre}`}
                  className="btn-press flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-surface text-espresso hover:bg-surface-warm"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>

                {cat.activa ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onRequestDeactivateCategory(cat)}
                    className="btn-press min-h-10 cursor-pointer rounded-xl border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger hover:text-white disabled:opacity-50"
                  >
                    Desactivar
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleReactivateCategory(cat)}
                    className="btn-press min-h-10 cursor-pointer rounded-xl border border-laurel/30 bg-laurel-soft px-3 py-1.5 text-xs font-semibold text-laurel hover:bg-laurel hover:text-white disabled:opacity-50"
                  >
                    Reactivar
                  </button>
                )}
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
  const searchInputRef = useRef(null);

  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategoriaId, setSelectedCategoriaId] = useState("");
  const [disponibleFilter, setDisponibleFilter] = useState("todos");
  const [showInactive, setShowInactive] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [confirmRetireTarget, setConfirmRetireTarget] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [retiringBusy, setRetiringBusy] = useState(false);

  const loadData = useCallback(
    async (silent = false) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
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
        setErrorMsg(err.message || "No fue posible cargar el menú.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isAdmin, showInactive]
  );

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  // Atajo "/" en escritorio para enfocar el buscador de platos
  useEffect(() => {
    const onKeyDown = (event) => {
      if (productModalOpen || categoriesModalOpen || confirmRetireTarget) return;
      if (event.key === "/") {
        const tag = event.target?.tagName;
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
          event.preventDefault();
          searchInputRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [productModalOpen, categoriesModalOpen, confirmRetireTarget]);

  const activeCategories = useMemo(
    () => categorias.filter((c) => c.activa),
    [categorias]
  );

  const stats = useMemo(() => {
    const visibles = productos.filter((p) => p.activo && p.categoriaActiva);
    const disponibles = visibles.filter((p) => p.disponible).length;
    const countByCat = new Map();
    productos.forEach((p) => {
      const key = String(p.idCategoria);
      countByCat.set(key, (countByCat.get(key) || 0) + 1);
    });
    return {
      total: visibles.length,
      disponibles,
      agotados: visibles.length - disponibles,
      countByCat,
    };
  }, [productos]);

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

  const hasActiveFilters = Boolean(search.trim() || selectedCategoriaId || disponibleFilter !== "todos");

  const clearFilters = () => {
    setSearch("");
    setSelectedCategoriaId("");
    setDisponibleFilter("todos");
  };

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
        nuevoValor ? "Plato disponible nuevamente" : "Plato marcado como agotado",
        { description: producto.nombre }
      );
    } catch (err) {
      toast.error("No se pudo actualizar disponibilidad", { description: err.message });
    } finally {
      setTogglingId(null);
    }
  };

  const handleReactivateProducto = async (producto) => {
    setTogglingId(producto.idProducto);
    try {
      await updateProductoRequest(producto.idProducto, { activo: true, disponible: true });
      toast.success("Plato reactivado en la carta", { description: producto.nombre });
      await loadData(true);
    } catch (err) {
      toast.error("No se pudo reactivar el plato", { description: err.message });
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmRetire = async () => {
    if (!confirmRetireTarget) return;
    setRetiringBusy(true);
    try {
      if (confirmRetireTarget.type === "categoria") {
        await desactivarCategoriaRequest(confirmRetireTarget.item.idCategoria);
        toast.info("Categoría desactivada", {
          description: `${confirmRetireTarget.item.nombre} y sus platos quedaron fuera de carta activa`,
        });
      } else {
        await desactivarProductoRequest(confirmRetireTarget.item.idProducto);
        toast.info("Plato retirado de carta", {
          description: `${confirmRetireTarget.item.nombre} permanece en el histórico de ventas`,
        });
      }
      setConfirmRetireTarget(null);
      await loadData(true);
    } catch (err) {
      toast.error("No se pudo completar la acción", { description: err.message });
    } finally {
      setRetiringBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Cabecera compacta (sin kicker ni bloque de 4 KPIs que empuje los platos bajo el pliegue) */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            {isAdmin ? "Gestión del Menú" : "Carta del Restaurante"}
          </h1>
          <p className="mt-1 text-xs font-medium text-cocoa sm:text-sm">
            {loading
              ? "Cargando disponibilidad de carta…"
              : `${pluralize(stats.total, "plato activo", "platos activos")} · ${stats.disponibles} disponibles · ${stats.agotados} agotados`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={loading || refreshing}
            className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3 py-2 text-xs font-semibold text-espresso hover:bg-surface-inset disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Actualizar
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setCategoriesModalOpen(true)}
                className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3 py-2 text-xs font-semibold text-espresso hover:bg-surface-inset"
              >
                <FolderPlus className="h-4 w-4 text-brand" aria-hidden="true" />
                Categorías
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setProductModalOpen(true);
                }}
                className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-dark"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nuevo plato
              </button>
            </>
          )}
        </div>
      </header>

      {/* Barra compacta de categorías en 1 fila scrollable + buscador + disponibilidad */}
      <section
        aria-label="Filtros del menú"
        className="space-y-2.5 rounded-2xl border border-border-warm bg-surface p-3 shadow-(--shadow-card) sm:p-4"
      >
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategoriaId("")}
            aria-pressed={selectedCategoriaId === ""}
            className={`btn-press inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              selectedCategoriaId === ""
                ? "border-rail bg-rail text-rail-ink"
                : "border-border-warm bg-surface-inset text-espresso hover:bg-surface-warm"
            }`}
          >
            <span>Todas</span>
            <span
              className={`tabular-nums rounded-full px-1.5 py-0.5 text-xs font-bold ${
                selectedCategoriaId === "" ? "bg-white/15 text-rail-ink" : "bg-surface text-cocoa"
              }`}
            >
              {productos.length}
            </span>
          </button>

          {activeCategories.map((cat) => {
            const active = String(selectedCategoriaId) === String(cat.idCategoria);
            const count = stats.countByCat.get(String(cat.idCategoria)) || 0;
            return (
              <button
                key={cat.idCategoria}
                type="button"
                onClick={() => setSelectedCategoriaId(String(cat.idCategoria))}
                aria-pressed={active}
                className={`btn-press inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  active
                    ? "border-rail bg-rail text-rail-ink"
                    : "border-border-warm bg-surface-inset text-espresso hover:bg-surface-warm"
                }`}
              >
                <span>{cat.nombre}</span>
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-xs font-bold ${
                    active ? "bg-white/15 text-rail-ink" : "bg-surface text-cocoa"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar plato por nombre o ingrediente"
              placeholder="Buscar plato por nombre o ingrediente…"
              className="min-h-10 w-full rounded-xl border border-border-warm bg-surface-inset py-2 pr-11 pl-10 text-sm text-espresso placeholder:text-cocoa focus:border-brand focus:bg-surface"
            />
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-border-warm bg-surface px-1.5 py-0.5 font-mono text-xs font-semibold text-cocoa lg:inline-flex"
            >
              /
            </kbd>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-surface-inset p-1">
              {[
                { key: "todos", label: "Todos" },
                { key: "disponibles", label: `Disponibles (${stats.disponibles})` },
                { key: "agotados", label: `Agotados (${stats.agotados})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setDisponibleFilter(tab.key)}
                  aria-pressed={disponibleFilter === tab.key}
                  className={`min-h-8 cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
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
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-warm bg-surface-inset px-3 py-1.5 text-xs font-semibold text-espresso select-none">
                <input
                  type="checkbox"
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                Inactivos
              </label>
            )}
          </div>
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card)"
            >
              <div className="flex items-center justify-between">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-5 w-20 rounded-full" />
              </div>
              <div className="skeleton mt-3 h-6 w-44" />
              <div className="skeleton mt-2 h-4 w-full" />
              <div className="skeleton mt-5 h-9 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredProductos.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface px-6 py-12 text-center shadow-(--shadow-card)">
          <p className="text-sm font-semibold text-espresso">
            No encontramos platos con los filtros actuales
          </p>
          <p className="mt-1 text-xs text-cocoa">
            Ajusta la categoría, disponibilidad o término de búsqueda para ver la carta.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="btn-press mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-border-warm bg-surface-inset px-4 py-2 text-xs font-semibold text-espresso hover:bg-surface-warm"
            >
              Limpiar filtros
            </button>
          )}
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
                    ? "border-border-warm opacity-75"
                    : p.disponible
                      ? "border-border-warm"
                      : "border-saffron/40 bg-saffron-soft/20"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cocoa">
                      <Tag className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                      {p.categoria}
                    </span>

                    {!isAdmin && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          isArchived
                            ? "border-border-warm bg-surface-inset text-cocoa"
                            : p.disponible
                              ? "border-laurel/25 bg-laurel-soft text-laurel"
                              : "border-saffron/30 bg-saffron-soft text-saffron-ink"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isArchived
                              ? "bg-cocoa"
                              : p.disponible
                                ? "bg-laurel"
                                : "bg-saffron"
                          }`}
                          aria-hidden="true"
                        />
                        {isArchived ? "Retirado" : p.disponible ? "Disponible" : "Agotado"}
                      </span>
                    )}

                    {isAdmin && isArchived && (
                      <span className="inline-flex items-center rounded-full border border-border-warm bg-surface-inset px-2.5 py-0.5 text-xs font-semibold text-cocoa">
                        Retirado de carta
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg font-bold tracking-tight text-espresso">
                    {p.nombre}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-cocoa">
                    {p.descripcion || "Especialidad tradicional preparada al momento."}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-border-warm pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="tabular-nums text-xl font-bold tracking-tight text-espresso">
                      {formatCOP(p.precio)}
                    </p>

                    {isAdmin && !isArchived && (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(p.disponible)}
                        aria-label={`Disponibilidad de ${p.nombre}: ${p.disponible ? "Disponible" : "Agotado"}`}
                        disabled={busy}
                        onClick={() => handleToggleDisponible(p)}
                        className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl bg-surface-inset px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-warm disabled:opacity-60"
                      >
                        <span
                          className={p.disponible ? "text-laurel" : "text-saffron-ink"}
                        >
                          {p.disponible ? "Disponible" : "Agotado"}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                            p.disponible ? "bg-laurel" : "bg-saffron"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-2xs transition-transform ${
                              p.disponible ? "translate-x-4.5" : "translate-x-1"
                            }`}
                          />
                        </span>
                      </button>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setProductModalOpen(true);
                        }}
                        className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-inset"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Editar
                      </button>

                      {p.activo ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setConfirmRetireTarget({ type: "producto", item: p })
                          }
                          className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger hover:text-white disabled:opacity-50"
                        >
                          <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                          Retirar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleReactivateProducto(p)}
                          className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-laurel/30 bg-laurel-soft px-3 py-1.5 text-xs font-semibold text-laurel hover:bg-laurel hover:text-white disabled:opacity-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Reactivar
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

      {isAdmin && (
        <>
          <ProductoFormModal
            open={productModalOpen}
            editingProduct={editingProduct}
            activeCategories={activeCategories}
            onClose={() => setProductModalOpen(false)}
            onSaved={() => loadData(true)}
          />
          <CategoriasModal
            open={categoriesModalOpen}
            categories={categorias}
            onClose={() => setCategoriesModalOpen(false)}
            onChanged={() => loadData(true)}
            onRequestDeactivateCategory={(cat) =>
              setConfirmRetireTarget({ type: "categoria", item: cat })
            }
          />
          <ConfirmDeactivateMenuModal
            target={confirmRetireTarget}
            busy={retiringBusy}
            onClose={() => setConfirmRetireTarget(null)}
            onConfirm={handleConfirmRetire}
          />
        </>
      )}
    </div>
  );
}
