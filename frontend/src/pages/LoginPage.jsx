import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ChefHat,
  Eye,
  EyeOff,
  Flame,
  LayoutGrid,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { getDefaultRouteForRole, useAuth } from "../context/AuthContext";

const DEMO_ACCOUNTS = [
  {
    rol: "Administrador",
    correo: "admin@elrincondelsazon.co",
    hint: "Acceso total",
  },
  {
    rol: "Mesero",
    correo: "mesero@elrincondelsazon.co",
    hint: "Salón y pedidos",
  },
  {
    rol: "Cocinero",
    correo: "cocinero@elrincondelsazon.co",
    hint: "Tablero FIFO",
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
  const [errorMsg, setErrorMsg] = useState("");

  if (isAuthenticated && user) {
    const target = resolvePostLoginRoute(user.rol, location.state?.from?.pathname);
    return <Navigate to={target} replace />;
  }

  const handleQuickFill = (account) => {
    setCorreo(account.correo);
    setPassword("Sazon2026!");
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailClean = correo.trim().toLowerCase();

    if (!emailClean || !password) {
      setErrorMsg("Ingresa tu correo electrónico y contraseña para continuar.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const usuario = await login({ correo: emailClean, password });
      toast.success(`Bienvenido, ${usuario.nombre}`, {
        description: `Sesión iniciada como ${usuario.rol}`,
      });
      const target = resolvePostLoginRoute(usuario.rol, location.state?.from?.pathname);
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || "Credenciales inválidas o usuario inactivo");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-canvas text-espresso lg:grid lg:grid-cols-12">
      {/* Panel editorial izquierdo (escritorio) */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-espresso px-12 py-12 text-white lg:col-span-6 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-terracotta/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-saffron/15 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-terracotta text-white shadow-sm">
            <Flame className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">
              El Rincón del Sazón
            </p>
            <p className="text-xs font-medium text-white/65">
              Sistema de pedidos · Cocina tradicional colombiana
            </p>
          </div>
        </div>

        <div className="relative max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-medium text-white/85">
            <Sparkles className="h-3.5 w-3.5 text-saffron-soft" />
            Operación sincronizada en tiempo real
          </span>
          <h1 className="font-display text-4xl leading-tight font-bold tracking-tight text-white">
            Del salón a la cocina, cada pedido en su punto.
          </h1>
          <p className="text-sm leading-relaxed text-white/75">
            Controla el estado de las mesas, registra comandas sin errores de inventario y
            coordina el tablero FIFO de cocina con trazabilidad completa por rol.
          </p>

          <div className="grid gap-3 pt-2">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <LayoutGrid className="h-4.5 w-4.5 shrink-0 text-terracotta-soft" />
              <p className="text-xs text-white/85">
                <strong className="text-white">Mesas y Pedidos:</strong> precios calculados en
                servidor y ocupación automática.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <ChefHat className="h-4.5 w-4.5 shrink-0 text-saffron-soft" />
              <p className="text-xs text-white/85">
                <strong className="text-white">Cocina FIFO:</strong> avance secuencial de
                comandas desde preparación hasta entrega.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-sage-soft" />
              <p className="text-xs text-white/85">
                <strong className="text-white">Seguridad RBAC:</strong> acceso diferenciado para
                Administrador, Mesero y Cocinero.
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/50">
          ADSO — Ficha 3407799 · SENA CIES · Proyecto Formativo #5
        </p>
      </aside>

      {/* Panel derecho: formulario de acceso */}
      <main className="flex min-h-dvh flex-col justify-center px-5 py-10 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="mx-auto w-full max-w-md space-y-6">
          {/* Marca visible en móvil */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta text-white shadow-sm">
              <Flame className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div>
              <p className="font-display text-base font-bold text-espresso">El Rincón del Sazón</p>
              <p className="text-xs text-cocoa">Sistema de pedidos para restaurantes</p>
            </div>
          </div>

          <div className="rounded-2xl border border-border-warm bg-surface p-6 shadow-(--shadow-card) sm:p-8">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-espresso">
                Iniciar sesión
              </h2>
              <p className="text-sm text-cocoa">
                Ingresa con tus credenciales asignadas para acceder a tu panel operativo.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-terracotta/30 bg-terracotta-soft px-3.5 py-3 text-sm text-terracotta"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-xs font-semibold text-espresso">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa/70" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="usuario@elrincondelsazon.co"
                    className="w-full rounded-xl border border-border-warm bg-canvas/50 py-2.5 pr-3.5 pl-10 text-sm text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:bg-surface focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-espresso"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-cocoa/70" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-border-warm bg-canvas/50 py-2.5 pr-11 pl-10 text-sm text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:bg-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Ocultar clave" : "Ver clave"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-cocoa hover:bg-surface-warm hover:text-espresso"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-press mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-terracotta px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verificando credenciales…
                  </>
                ) : (
                  "Ingresar al sistema"
                )}
              </button>
            </form>
          </div>

          {/* Accesos rápidos ficticios de demostración */}
          <div className="rounded-2xl border border-border-warm bg-surface/80 p-4">
            <p className="text-xs font-semibold text-cocoa">
              Cuentas ficticias de prueba (clic para autocompletar)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.rol}
                  type="button"
                  onClick={() => handleQuickFill(acc)}
                  className="btn-press cursor-pointer rounded-xl border border-border-warm bg-canvas px-2.5 py-2 text-left hover:border-terracotta/40 hover:bg-terracotta-soft/40"
                >
                  <p className="truncate text-xs font-bold text-espresso">{acc.rol}</p>
                  <p className="truncate text-[11px] text-cocoa">{acc.hint}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
