import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createUsuarioRequest,
  desactivarUsuarioRequest,
  listRolesRequest,
  listUsuariosRequest,
  updateUsuarioRequest,
} from "../api/usuarios.api";
import { useAuth } from "../context/AuthContext";
import { getInitials, ROL_BADGES } from "../utils/format";

const EMPTY_FORM = {
  nombre: "",
  correo: "",
  idRol: "2",
  password: "",
};

function UsuarioFormModal({ open, editingUser, roles, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ nombre: "", correo: "", password: "" });
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingUser) {
      setForm({
        nombre: editingUser.nombre || "",
        correo: editingUser.correo || "",
        idRol: String(editingUser.idRol || roles[0]?.idRol || "2"),
        password: "",
      });
    } else {
      setForm({
        nombre: "",
        correo: "",
        idRol: String(roles.find((r) => r.nombre === "Mesero")?.idRol || roles[0]?.idRol || "2"),
        password: "",
      });
    }
    setShowPassword(false);
    setFieldErrors({ nombre: "", correo: "", password: "" });
    setSubmitError("");
  }, [open, editingUser, roles]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const isEdit = Boolean(editingUser);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    const correo = form.correo.trim().toLowerCase();
    const idRol = Number(form.idRol);
    const nextErrors = { nombre: "", correo: "", password: "" };

    if (nombre.length < 2) {
      nextErrors.nombre = "Ingresa un nombre de al menos 2 caracteres.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      nextErrors.correo = "Ingresa un correo electrónico válido.";
    }
    if (!isEdit && form.password.length < 6) {
      nextErrors.password = "La contraseña inicial debe tener al menos 6 caracteres.";
    } else if (isEdit && form.password && form.password.length < 6) {
      nextErrors.password = "La nueva contraseña debe tener al menos 6 caracteres.";
    }

    if (nextErrors.nombre || nextErrors.correo || nextErrors.password) {
      setFieldErrors(nextErrors);
      setSubmitError("");
      return;
    }

    setSaving(true);
    setSubmitError("");

    try {
      if (isEdit) {
        const payload = { nombre, correo, idRol };
        if (form.password) payload.password = form.password;
        const res = await updateUsuarioRequest(editingUser.idUsuario, payload);
        toast.success("Integrante actualizado", { description: res.data.nombre });
      } else {
        const res = await createUsuarioRequest({
          nombre,
          correo,
          idRol,
          password: form.password,
        });
        toast.success("Integrante registrado", { description: res.data.nombre });
      }
      onSaved();
      onClose();
    } catch (err) {
      setSubmitError(err.message || "No se pudo guardar el usuario.");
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
      aria-labelledby="usuario-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="usuario-modal-title" className="text-xl font-bold tracking-tight text-espresso">
              {isEdit ? "Editar integrante" : "Nuevo integrante"}
            </h2>
            <p className="mt-1 text-xs text-cocoa">
              {isEdit
                ? "Actualiza los datos, rol o contraseña de acceso al turno."
                : "Registra a una persona del equipo y asigna su rol operativo."}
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
            <label htmlFor="u-nombre" className="block text-xs font-semibold text-espresso">
              Nombre completo
            </label>
            <input
              id="u-nombre"
              type="text"
              required
              value={form.nombre}
              onChange={(e) => {
                setForm((f) => ({ ...f, nombre: e.target.value }));
                if (fieldErrors.nombre) setFieldErrors((p) => ({ ...p, nombre: "" }));
              }}
              aria-invalid={Boolean(fieldErrors.nombre)}
              aria-describedby={fieldErrors.nombre ? "u-nombre-error" : undefined}
              placeholder="Ej. Andrés Morales"
              className={`min-h-11 w-full rounded-xl border bg-surface-inset px-3.5 py-2 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                fieldErrors.nombre
                  ? "border-danger bg-danger-soft/30"
                  : "border-border-warm focus:border-brand"
              }`}
            />
            {fieldErrors.nombre && (
              <p id="u-nombre-error" className="text-xs font-medium text-danger">
                {fieldErrors.nombre}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="u-correo" className="block text-xs font-semibold text-espresso">
              Correo electrónico
            </label>
            <input
              id="u-correo"
              type="email"
              required
              value={form.correo}
              onChange={(e) => {
                setForm((f) => ({ ...f, correo: e.target.value }));
                if (fieldErrors.correo) setFieldErrors((p) => ({ ...p, correo: "" }));
              }}
              aria-invalid={Boolean(fieldErrors.correo)}
              aria-describedby={fieldErrors.correo ? "u-correo-error" : undefined}
              placeholder="nombre@elrincondelsazon.co"
              className={`min-h-11 w-full rounded-xl border bg-surface-inset px-3.5 py-2 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                fieldErrors.correo
                  ? "border-danger bg-danger-soft/30"
                  : "border-border-warm focus:border-brand"
              }`}
            />
            {fieldErrors.correo && (
              <p id="u-correo-error" className="text-xs font-medium text-danger">
                {fieldErrors.correo}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="u-rol" className="block text-xs font-semibold text-espresso">
              Rol operativo
            </label>
            <select
              id="u-rol"
              value={form.idRol}
              onChange={(e) => setForm((f) => ({ ...f, idRol: e.target.value }))}
              className="min-h-11 w-full rounded-xl border border-border-warm bg-surface-inset px-3.5 py-2 text-sm text-espresso focus:border-brand focus:bg-surface"
            >
              {roles.map((r) => (
                <option key={r.idRol} value={r.idRol}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="u-pass" className="block text-xs font-semibold text-espresso">
              {isEdit ? "Nueva contraseña (opcional)" : "Contraseña temporal"}
            </label>
            <div className="relative">
              <input
                id="u-pass"
                type={showPassword ? "text" : "password"}
                required={!isEdit}
                value={form.password}
                onChange={(e) => {
                  setForm((f) => ({ ...f, password: e.target.value }));
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                }}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "u-pass-error" : undefined}
                placeholder={
                  isEdit ? "Dejar vacío para conservar la actual" : "Mínimo 6 caracteres"
                }
                className={`min-h-11 w-full rounded-xl border bg-surface-inset py-2 pr-12 pl-3.5 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                  fieldErrors.password
                    ? "border-danger bg-danger-soft/30"
                    : "border-border-warm focus:border-brand"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-pressed={showPassword}
                aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                className="btn-press absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-cocoa hover:bg-surface-warm hover:text-espresso"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="u-pass-error" className="text-xs font-medium text-danger">
                {fieldErrors.password}
              </p>
            )}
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
              {isEdit ? "Guardar cambios" : "Registrar integrante"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmDeactivateModal({ targetUser, onClose, onConfirm, busy }) {
  useEffect(() => {
    if (!targetUser) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [targetUser, busy, onClose]);

  if (!targetUser) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-rail/60 p-4 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-deactivate-user-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
            <UserX className="h-5 w-5" aria-hidden="true" />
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
          id="confirm-deactivate-user-title"
          className="mt-4 text-lg font-bold tracking-tight text-espresso"
        >
          ¿Desactivar acceso de {targetUser.nombre}?
        </h2>

        <p className="mt-1.5 text-sm leading-relaxed text-cocoa">
          La cuenta <strong className="font-semibold text-espresso">{targetUser.correo}</strong> ya
          no podrá iniciar sesión, pero todo su historial de pedidos se conservará en los reportes.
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
            disabled={busy}
            onClick={onConfirm}
            className="btn-press inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger-dark disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Sí, desactivar cuenta
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UsuariosPage() {
  const { user: currentUser } = useAuth();
  const searchInputRef = useRef(null);

  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("todos");
  const [showInactive, setShowInactive] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMsg("");
    try {
      const [usersRes, rolesRes] = await Promise.all([
        listUsuariosRequest(),
        listRolesRequest(),
      ]);
      setUsuarios(usersRes?.data || []);
      setRoles(rolesRes?.data || []);
    } catch (err) {
      setErrorMsg(err.message || "No fue posible cargar la lista del equipo.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  // Atajo "/" en escritorio para enfocar el buscador del equipo
  useEffect(() => {
    const onKeyDown = (event) => {
      if (modalOpen || deactivateTarget) return;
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
  }, [modalOpen, deactivateTarget]);

  const stats = useMemo(() => {
    const activos = usuarios.filter((u) => u.activo).length;
    return {
      total: usuarios.length,
      activos,
      inactivos: usuarios.length - activos,
    };
  }, [usuarios]);

  const filteredUsuarios = useMemo(() => {
    const term = search.trim().toLowerCase();
    return usuarios.filter((u) => {
      if (!showInactive && !u.activo) return false;
      if (roleFilter !== "todos" && u.rol !== roleFilter) return false;
      if (term) {
        const match =
          u.nombre.toLowerCase().includes(term) ||
          u.correo.toLowerCase().includes(term) ||
          u.rol.toLowerCase().includes(term);
        if (!match) return false;
      }
      return true;
    });
  }, [usuarios, search, roleFilter, showInactive]);

  const hasActiveFilters = Boolean(search.trim() || roleFilter !== "todos" || !showInactive);

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("todos");
    setShowInactive(true);
  };

  const handleOpenCreate = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (u) => {
    setEditingUser(u);
    setModalOpen(true);
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivateTarget) return;
    setActionBusy(true);
    try {
      await desactivarUsuarioRequest(deactivateTarget.idUsuario);
      toast.success("Cuenta desactivada", {
        description: `${deactivateTarget.nombre} ya no tiene acceso al sistema`,
      });
      setDeactivateTarget(null);
      await loadData(true);
    } catch (err) {
      toast.error("No se pudo desactivar", { description: err.message });
    } finally {
      setActionBusy(false);
    }
  };

  const handleReactivate = async (u) => {
    setActionBusy(true);
    try {
      await updateUsuarioRequest(u.idUsuario, { activo: true });
      toast.success("Cuenta reactivada", { description: u.nombre });
      await loadData(true);
    } catch (err) {
      toast.error("No se pudo reactivar", { description: err.message });
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Cabecera limpia (sin kicker sobre H1 ni códigos internos) */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Equipo y Usuarios
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Administra cuentas del personal, roles por estación y accesos sin perder historial.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={loading || refreshing}
            className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2 text-xs font-semibold text-espresso hover:bg-surface-inset disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Actualizar
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-dark"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Nuevo integrante
          </button>
        </div>
      </header>

      {/* Franja compacta de 3 métricas perfectamente alineadas en PC y móvil */}
      <section
        aria-label="Resumen de personal"
        className="grid grid-cols-3 divide-x divide-border-warm overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-card)"
      >
        <div className="px-3.5 py-3.5 sm:px-5 sm:py-4">
          <p className="truncate text-xs font-semibold text-cocoa">Personal</p>
          <p className="tabular-nums mt-1 text-xl font-bold tracking-tight text-espresso sm:text-2xl">
            {loading ? "–" : stats.total}
          </p>
        </div>
        <div className="px-3.5 py-3.5 sm:px-5 sm:py-4">
          <p className="truncate text-xs font-semibold text-cocoa">Activos</p>
          <p className="tabular-nums mt-1 text-xl font-bold tracking-tight text-laurel sm:text-2xl">
            {loading ? "–" : stats.activos}
          </p>
        </div>
        <div className="px-3.5 py-3.5 sm:px-5 sm:py-4">
          <p className="truncate text-xs font-semibold text-cocoa">Inactivos</p>
          <p className="tabular-nums mt-1 text-xl font-bold tracking-tight text-cocoa sm:text-2xl">
            {loading ? "–" : stats.inactivos}
          </p>
        </div>
      </section>

      {/* Barra de filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-warm bg-surface p-3.5 shadow-(--shadow-card) sm:flex-row sm:items-center sm:p-4">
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
            aria-label="Buscar por nombre, correo o rol"
            placeholder="Buscar por nombre, correo o rol…"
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
          <select
            aria-label="Filtrar por rol"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="min-h-10 rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-xs font-semibold text-espresso focus:border-brand focus:bg-surface"
          >
            <option value="todos">Todos los roles</option>
            {roles.map((r) => (
              <option key={r.idRol} value={r.nombre}>
                {r.nombre}
              </option>
            ))}
          </select>

          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-warm bg-surface-inset px-3 py-2 text-xs font-semibold text-espresso select-none">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            Mostrar inactivos
          </label>
        </div>
      </div>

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
        <div className="space-y-3 rounded-2xl border border-border-warm bg-surface p-5 shadow-(--shadow-card)">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-2">
              <div className="flex items-center gap-3">
                <div className="skeleton h-10 w-10 rounded-xl" />
                <div className="space-y-2">
                  <div className="skeleton h-4 w-36" />
                  <div className="skeleton h-3.5 w-48" />
                </div>
              </div>
              <div className="skeleton h-8 w-24 rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredUsuarios.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface px-6 py-12 text-center shadow-(--shadow-card)">
          <p className="text-sm font-semibold text-espresso">
            No encontramos integrantes con los filtros actuales
          </p>
          <p className="mt-1 text-xs text-cocoa">
            Ajusta la búsqueda o muestra las cuentas inactivas para ver todo el equipo.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-press mt-4 inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-border-warm bg-surface-inset px-4 py-2 text-xs font-semibold text-espresso hover:bg-surface-warm"
            >
              Restablecer filtros
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Tabla escritorio */}
          <div className="hidden overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-card) md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-warm bg-surface-inset text-xs font-semibold text-cocoa">
                <tr>
                  <th className="px-5 py-3.5">Integrante</th>
                  <th className="px-5 py-3.5">Rol</th>
                  <th className="px-5 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {filteredUsuarios.map((u) => {
                  const isSelf = currentUser?.idUsuario === u.idUsuario;
                  const roleClass =
                    ROL_BADGES[u.rol] || "bg-surface-inset text-cocoa border-border-warm";
                  return (
                    <tr key={u.idUsuario} className="hover:bg-surface-inset/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                              u.activo
                                ? "bg-rail text-rail-ink"
                                : "bg-surface-inset text-cocoa"
                            }`}
                          >
                            {getInitials(u.nombre)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-espresso">{u.nombre}</p>
                            <p className="truncate text-xs text-cocoa">{u.correo}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleClass}`}
                        >
                          {u.rol}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            u.activo
                              ? "border-laurel/25 bg-laurel-soft text-laurel"
                              : "border-border-warm bg-surface-inset text-cocoa"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.activo ? "bg-laurel" : "bg-cocoa"
                            }`}
                            aria-hidden="true"
                          />
                          {u.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(u)}
                            className="btn-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-inset"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Editar
                          </button>

                          {isSelf ? (
                            <span className="inline-flex min-h-9 shrink-0 whitespace-nowrap items-center rounded-xl border border-border-warm bg-surface-inset px-3 py-1.5 text-xs font-semibold text-cocoa">
                              Sesión actual
                            </span>
                          ) : u.activo ? (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => setDeactivateTarget(u)}
                              className="btn-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger hover:text-white disabled:opacity-50"
                            >
                              <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                              Desactivar
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleReactivate(u)}
                              className="btn-press inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-laurel/30 bg-laurel-soft px-3 py-1.5 text-xs font-semibold text-laurel hover:bg-laurel hover:text-white disabled:opacity-50"
                            >
                              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              Reactivar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tarjetas móvil */}
          <div className="space-y-3 md:hidden">
            {filteredUsuarios.map((u) => {
              const isSelf = currentUser?.idUsuario === u.idUsuario;
              const roleClass =
                ROL_BADGES[u.rol] || "bg-surface-inset text-cocoa border-border-warm";
              return (
                <article
                  key={u.idUsuario}
                  className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          u.activo ? "bg-rail text-rail-ink" : "bg-surface-inset text-cocoa"
                        }`}
                      >
                        {getInitials(u.nombre)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-espresso">{u.nombre}</p>
                        <p className="truncate text-xs text-cocoa">{u.correo}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        u.activo
                          ? "border-laurel/25 bg-laurel-soft text-laurel"
                          : "border-border-warm bg-surface-inset text-cocoa"
                      }`}
                    >
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3">
                    <span
                      className={`inline-flex shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleClass}`}
                    >
                      {u.rol}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(u)}
                        className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface-inset px-3 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-warm"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Editar
                      </button>

                      {isSelf ? (
                        <span className="inline-flex min-h-10 shrink-0 whitespace-nowrap items-center rounded-xl border border-border-warm bg-surface-inset px-3 py-1.5 text-xs font-semibold text-cocoa">
                          Sesión actual
                        </span>
                      ) : u.activo ? (
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => setDeactivateTarget(u)}
                          className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-danger/30 bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger hover:text-white disabled:opacity-50"
                        >
                          <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                          Desactivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleReactivate(u)}
                          className="btn-press inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-laurel/30 bg-laurel-soft px-3 py-1.5 text-xs font-semibold text-laurel hover:bg-laurel hover:text-white disabled:opacity-50"
                        >
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Reactivar
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <UsuarioFormModal
        open={modalOpen}
        editingUser={editingUser}
        roles={roles}
        onClose={() => setModalOpen(false)}
        onSaved={() => loadData(true)}
      />

      <ConfirmDeactivateModal
        targetUser={deactivateTarget}
        onClose={() => setDeactivateTarget(null)}
        onConfirm={handleConfirmDeactivate}
        busy={actionBusy}
      />
    </div>
  );
}
