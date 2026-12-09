import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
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
  const [errorMsg, setErrorMsg] = useState("");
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
    setErrorMsg("");
  }, [open, editingUser, roles]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isEdit = Boolean(editingUser);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nombre = form.nombre.trim();
    const correo = form.correo.trim().toLowerCase();
    const idRol = Number(form.idRol);

    if (nombre.length < 2) {
      setErrorMsg("El nombre debe tener al menos 2 caracteres.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      setErrorMsg("Ingresa un correo electrónico válido.");
      return;
    }
    if (!isEdit && form.password.length < 6) {
      setErrorMsg("La contraseña inicial debe tener al menos 6 caracteres.");
      return;
    }
    if (isEdit && form.password && form.password.length < 6) {
      setErrorMsg("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    try {
      if (isEdit) {
        const payload = { nombre, correo, idRol };
        if (form.password) payload.password = form.password;
        const res = await updateUsuarioRequest(editingUser.idUsuario, payload);
        toast.success("Usuario actualizado", { description: res.data.nombre });
      } else {
        const res = await createUsuarioRequest({
          nombre,
          correo,
          idRol,
          password: form.password,
        });
        toast.success("Usuario registrado", { description: res.data.nombre });
      }
      onSaved();
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "No se pudo guardar el usuario");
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
      aria-labelledby="usuario-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="usuario-modal-title" className="font-display text-xl font-bold text-espresso">
              {isEdit ? "Editar usuario" : "Nuevo usuario"}
            </h2>
            <p className="mt-0.5 text-xs text-cocoa">
              {isEdit
                ? "Actualiza los datos, rol o contraseña de acceso."
                : "Registra un integrante del equipo y asigna su rol operativo."}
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
            <label htmlFor="u-nombre" className="block text-xs font-semibold text-espresso">
              Nombre completo
            </label>
            <input
              id="u-nombre"
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              placeholder="Ej. Andrés Morales"
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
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
              onChange={(e) => setForm((f) => ({ ...f, correo: e.target.value }))}
              placeholder="nombre@elrincondelsazon.co"
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="u-rol" className="block text-xs font-semibold text-espresso">
              Rol operativo
            </label>
            <select
              id="u-rol"
              value={form.idRol}
              onChange={(e) => setForm((f) => ({ ...f, idRol: e.target.value }))}
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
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
            <input
              id="u-pass"
              type="password"
              required={!isEdit}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder={isEdit ? "Dejar vacío para conservar la actual" : "Mínimo 6 caracteres"}
              className="w-full rounded-xl border border-border-warm bg-canvas/50 px-3.5 py-2.5 text-sm text-espresso focus:border-terracotta focus:bg-surface focus:outline-none"
            />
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
              {isEdit ? "Guardar cambios" : "Crear usuario"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmDeactivateModal({ targetUser, onClose, onConfirm, busy }) {
  if (!targetUser) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-elevated)"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta-soft text-terracotta">
            <UserX className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-espresso">
              Desactivar usuario
            </h2>
            <p className="text-xs text-cocoa">Desactivación lógica (RN-06)</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-cocoa">
          ¿Confirmas que deseas desactivar la cuenta de{" "}
          <strong className="text-espresso">{targetUser.nombre}</strong> ({targetUser.correo})? No
          podrá iniciar sesión, pero se conservará todo su historial de pedidos en los reportes.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="btn-press cursor-pointer rounded-xl border border-border-warm bg-surface px-4 py-2 text-xs font-semibold text-cocoa hover:bg-surface-warm"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="btn-press inline-flex cursor-pointer items-center gap-2 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-dark disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Sí, desactivar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UsuariosPage() {
  const { user: currentUser } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("todos");
  const [showInactive, setShowInactive] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [usersRes, rolesRes] = await Promise.all([
        listUsuariosRequest(),
        listRolesRequest(),
      ]);
      setUsuarios(usersRes?.data || []);
      setRoles(rolesRes?.data || []);
    } catch (err) {
      setErrorMsg(err.message || "No fue posible cargar la lista de usuarios");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
      toast.success("Usuario desactivado", {
        description: `${deactivateTarget.nombre} ya no tiene acceso (RN-06)`,
      });
      setDeactivateTarget(null);
      await loadData();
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
      toast.success("Usuario reactivado", { description: u.nombre });
      await loadData();
    } catch (err) {
      toast.error("No se pudo reactivar", { description: err.message });
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-terracotta uppercase">
            Administración · RBAC
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-espresso sm:text-3xl">
            Gestión de Usuarios
          </h1>
          <p className="mt-1 text-sm text-cocoa">
            Administra cuentas, roles operativos y desactivación lógica sin pérdida de historial.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-warm bg-surface px-3.5 py-2.5 text-xs font-semibold text-cocoa hover:bg-surface-warm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn-press inline-flex cursor-pointer items-center gap-2 rounded-xl bg-terracotta px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-terracotta-dark"
          >
            <UserPlus className="h-4 w-4" />
            Nuevo usuario
          </button>
        </div>
      </div>

      {/* KPIs rápidos */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Total personal</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-espresso">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Activos</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-sage">
            {stats.activos}
          </p>
        </div>
        <div className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)">
          <p className="text-xs font-medium text-cocoa">Inactivos (RN-06)</p>
          <p className="tabular-nums font-display mt-1 text-2xl font-bold text-cocoa">
            {stats.inactivos}
          </p>
        </div>
      </div>

      {/* Barra de filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card) sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa/70" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo o rol…"
            className="w-full rounded-xl border border-border-warm bg-canvas/50 py-2 pr-3.5 pl-10 text-sm text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filtrar por rol"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-border-warm bg-canvas/50 px-3 py-2 text-xs font-semibold text-espresso focus:border-terracotta focus:outline-none"
          >
            <option value="todos">Todos los roles</option>
            {roles.map((r) => (
              <option key={r.idRol} value={r.nombre}>
                {r.nombre}
              </option>
            ))}
          </select>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-warm bg-canvas/50 px-3 py-2 text-xs font-semibold text-cocoa select-none">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="accent-terracotta"
            />
            Mostrar inactivos
          </label>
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
          Cargando usuarios…
        </div>
      ) : filteredUsuarios.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface py-14 text-center text-sm text-cocoa">
          No se encontraron usuarios que coincidan con los filtros actuales.
        </div>
      ) : (
        <>
          {/* Tabla escritorio */}
          <div className="hidden overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-(--shadow-card) md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-warm bg-canvas/80 text-xs font-semibold text-cocoa uppercase">
                <tr>
                  <th className="px-5 py-3.5">Usuario</th>
                  <th className="px-5 py-3.5">Rol</th>
                  <th className="px-5 py-3.5">Estado</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {filteredUsuarios.map((u) => {
                  const isSelf = currentUser?.idUsuario === u.idUsuario;
                  const roleClass =
                    ROL_BADGES[u.rol] || "bg-surface-warm text-cocoa border-border-warm";
                  return (
                    <tr key={u.idUsuario} className="hover:bg-canvas/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                              u.activo
                                ? "bg-espresso text-white"
                                : "bg-surface-warm text-cocoa"
                            }`}
                          >
                            {getInitials(u.nombre)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="truncate font-semibold text-espresso">{u.nombre}</p>
                              {isSelf && (
                                <span className="rounded-full bg-surface-warm px-2 py-0.5 text-[10px] font-bold text-cocoa">
                                  Tú
                                </span>
                              )}
                            </div>
                            <p className="truncate text-xs text-cocoa">{u.correo}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleClass}`}
                        >
                          {u.rol}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            u.activo
                              ? "border-sage/25 bg-sage-soft text-sage"
                              : "border-border-warm bg-surface-warm text-cocoa"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.activo ? "bg-sage" : "bg-cocoa/60"
                            }`}
                          />
                          {u.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(u)}
                            className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border-warm bg-surface px-2.5 py-1.5 text-xs font-semibold text-espresso hover:bg-surface-warm"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Editar
                          </button>

                          {u.activo ? (
                            <button
                              type="button"
                              disabled={isSelf || actionBusy}
                              title={
                                isSelf
                                  ? "No puedes desactivar tu propia sesión"
                                  : "Desactivar lógicamente (RN-06)"
                              }
                              onClick={() => setDeactivateTarget(u)}
                              className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-terracotta/25 bg-terracotta-soft px-2.5 py-1.5 text-xs font-semibold text-terracotta hover:bg-terracotta hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <UserX className="h-3.5 w-3.5" />
                              Desactivar
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() => handleReactivate(u)}
                              className="btn-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sage/25 bg-sage-soft px-2.5 py-1.5 text-xs font-semibold text-sage hover:bg-sage hover:text-white disabled:opacity-50"
                            >
                              <UserCheck className="h-3.5 w-3.5" />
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
                ROL_BADGES[u.rol] || "bg-surface-warm text-cocoa border-border-warm";
              return (
                <article
                  key={u.idUsuario}
                  className="rounded-2xl border border-border-warm bg-surface p-4 shadow-(--shadow-card)"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          u.activo ? "bg-espresso text-white" : "bg-surface-warm text-cocoa"
                        }`}
                      >
                        {getInitials(u.nombre)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-espresso">
                          {u.nombre} {isSelf ? "(Tú)" : ""}
                        </p>
                        <p className="truncate text-xs text-cocoa">{u.correo}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                        u.activo
                          ? "border-sage/25 bg-sage-soft text-sage"
                          : "border-border-warm bg-surface-warm text-cocoa"
                      }`}
                    >
                      {u.activo ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-border-warm pt-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${roleClass}`}
                    >
                      {u.rol}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(u)}
                        className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border-warm bg-canvas px-2.5 py-1.5 text-xs font-semibold text-espresso"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </button>
                      {u.activo ? (
                        <button
                          type="button"
                          disabled={isSelf || actionBusy}
                          onClick={() => setDeactivateTarget(u)}
                          className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-terracotta/25 bg-terracotta-soft px-2.5 py-1.5 text-xs font-semibold text-terracotta disabled:opacity-40"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          Desactivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleReactivate(u)}
                          className="btn-press inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sage/25 bg-sage-soft px-2.5 py-1.5 text-xs font-semibold text-sage"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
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
        onSaved={loadData}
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
