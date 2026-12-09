import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { getDefaultRouteForRole, useAuth } from "../context/AuthContext";

const STATIONS = [
  {
    station: "Salón",
    detail: "Plano de mesas en vivo, toma ágil de comandas y entrega coordinada.",
  },
  {
    station: "Cocina",
    detail: "Cola en orden de llegada con tiempos de espera visibles en cada etapa.",
  },
  {
    station: "Administración",
    detail: "Control de carta diaria, cierres de ventas y gestión de equipo.",
  },
];

const ADMIN_ONLY_PREFIXES = ["/usuarios", "/reportes"];

function resolvePostLoginRoute(rol, fromPath) {
  const fallback = getDefaultRouteForRole(rol);
  if (!fromPath || fromPath === "/login") return fallback;
  if (rol !== "Administrador") {
    if (fromPath === "/" || ADMIN_ONLY_PREFIXES.some((p) => fromPath.startsWith(p))) {
      return fallback;
    }
  }
  return fromPath;
}

export default function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({ correo: "", password: "" });

  if (isAuthenticated && user) {
    const target = resolvePostLoginRoute(user.rol, location.state?.from?.pathname);
    return <Navigate to={target} replace />;
  }

  const handleCorreoChange = (value) => {
    setCorreo(value);
    if (fieldErrors.correo) setFieldErrors((prev) => ({ ...prev, correo: "" }));
    if (submitError) setSubmitError("");
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailClean = correo.trim().toLowerCase();
    const nextErrors = { correo: "", password: "" };

    if (!emailClean) {
      nextErrors.correo = "Ingresa tu correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailClean)) {
      nextErrors.correo = "Ingresa un correo electrónico válido.";
    }

    if (!password) {
      nextErrors.password = "Ingresa tu contraseña.";
    }

    if (nextErrors.correo || nextErrors.password) {
      setFieldErrors(nextErrors);
      setSubmitError("");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const usuario = await login({ correo: emailClean, password });
      toast.success(`Bienvenido, ${usuario.nombre}`, {
        description: `Sesión iniciada como ${usuario.rol}`,
      });
      const target = resolvePostLoginRoute(usuario.rol, location.state?.from?.pathname);
      navigate(target, { replace: true });
    } catch (err) {
      if (err.status === 429) {
        setSubmitError(
          err.message ||
            "Demasiados intentos fallidos. Espera unos minutos antes de intentar de nuevo."
        );
      } else {
        setSubmitError(err.message || "Credenciales inválidas o cuenta inactiva.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-canvas text-espresso lg:grid lg:grid-cols-12">
      {/* Panel editorial izquierdo en --color-rail (sobrio, sin blobs ni clichés) */}
      <aside className="hidden flex-col justify-between border-r border-rail-border bg-rail px-12 py-12 text-rail-ink lg:col-span-6 lg:flex">
        <div className="flex items-center gap-3.5">
          <img
            src="/logo.png"
            alt="Logo El Rincón del Sazón"
            width="44"
            height="44"
            className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-xs"
          />
          <div>
            <p className="text-lg font-bold tracking-tight text-rail-ink">El Rincón del Sazón</p>
            <p className="text-xs font-medium text-rail-muted">Cocina tradicional colombiana</p>
          </div>
        </div>

        <div className="max-w-md space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl leading-[1.12] font-bold tracking-tight text-rail-ink">
              Del salón al fogón, cada comanda en su punto.
            </h1>
            <p className="text-sm leading-relaxed text-rail-muted">
              Coordina mesas, pedidos y tiempos de preparación en una sola vista pensada para el
              ritmo real del servicio.
            </p>
          </div>

          <dl className="divide-y divide-rail-border border-y border-rail-border">
            {STATIONS.map(({ station, detail }) => (
              <div key={station} className="grid grid-cols-12 gap-3 py-4">
                <dt className="col-span-4 text-xs font-semibold text-rail-ink">{station}</dt>
                <dd className="col-span-8 text-xs leading-relaxed text-rail-muted">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-xs text-rail-muted">
          Operación integrada de salón, cocina y administración
        </p>
      </aside>

      {/* Panel derecho: acceso al turno */}
      <main className="flex min-h-dvh flex-col justify-center px-5 py-8 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="mx-auto w-full max-w-md space-y-5">
          {/* Marca compacta en móvil */}
          <div className="flex items-center gap-3 lg:hidden">
            <img
              src="/logo.png"
              alt="Logo El Rincón del Sazón"
              width="40"
              height="40"
              className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs"
            />
            <div>
              <p className="text-base font-bold tracking-tight text-espresso">
                El Rincón del Sazón
              </p>
              <p className="text-xs text-cocoa">Cocina tradicional · Salón y fogón</p>
            </div>
          </div>

          <section
            aria-labelledby="login-heading"
            className="rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-card) sm:p-8"
          >
            <div className="space-y-1.5">
              <h2
                id="login-heading"
                className="text-2xl font-bold tracking-tight text-espresso"
              >
                Iniciar sesión
              </h2>
              <p className="text-sm text-cocoa">
                Ingresa tus credenciales para abrir tu turno.
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-xs font-semibold text-espresso">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa"
                    aria-hidden="true"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={correo}
                    onChange={(e) => handleCorreoChange(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.correo)}
                    aria-describedby={fieldErrors.correo ? "login-email-error" : undefined}
                    placeholder="usuario@elrincondelsazon.co"
                    className={`min-h-11 w-full rounded-xl border bg-surface-inset py-2.5 pr-3.5 pl-10 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
                      fieldErrors.correo
                        ? "border-danger bg-danger-soft/30"
                        : "border-border-warm focus:border-brand"
                    }`}
                  />
                </div>
                {fieldErrors.correo && (
                  <p id="login-email-error" className="text-xs font-medium text-danger">
                    {fieldErrors.correo}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-espresso"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                    placeholder="••••••••"
                    className={`min-h-11 w-full rounded-xl border bg-surface-inset py-2.5 pr-12 pl-10 text-sm text-espresso placeholder:text-cocoa focus:bg-surface ${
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
                  <p id="login-password-error" className="text-xs font-medium text-danger">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-press mt-2 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Verificando credenciales…
                  </>
                ) : (
                  "Ingresar al turno"
                )}
              </button>
            </form>
          </section>

          <p className="text-center text-xs text-cocoa">
            ¿Problemas de acceso? Solicita la activación o restablecimiento al administrador del
            turno.
          </p>
        </div>
      </main>
    </div>
  );
}
