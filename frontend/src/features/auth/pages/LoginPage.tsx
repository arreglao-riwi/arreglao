import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { getAuthErrorMessage } from "../api/authApi";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

const fieldClassName =
  "mt-1.5 w-full rounded-xl border-0 bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:ring-2 focus:ring-navy";

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const user = await login({ email, password });
      navigate(user.role === "PROFESSIONAL" ? "/perfil-profesional" : "/", { replace: true });
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-[#0b0f14] sm:text-5xl">
          Bienvenido<br /> de nuevo
        </h1>
        <p className="mt-4 text-sm text-ink-muted">Ingresa con tu correo y contraseña para continuar.</p>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-xl bg-surface p-1" role="tablist" aria-label="Tipo de acceso">
        <span
          role="tab"
          aria-selected="true"
          className="rounded-lg bg-white px-3 py-2.5 text-center text-sm font-semibold text-navy shadow-sm"
        >
          Iniciar sesión
        </span>
        <Link
          to="/registro"
          role="tab"
          aria-selected="false"
          className="rounded-lg px-3 py-2.5 text-center text-sm font-medium text-ink-muted transition hover:text-navy"
        >
          Crear cuenta
        </Link>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block">
          <span className="text-sm font-medium text-navy">Correo electrónico</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={120}
            placeholder="nombre@correo.com"
            className={fieldClassName}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-navy">Contraseña</span>
          <span className="relative mt-1.5 block">
            <input
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              maxLength={72}
              placeholder="Tu contraseña"
              className={`${fieldClassName} pr-12`}
            />
            <button
              type="button"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 inline-flex items-center px-4 text-ink-muted hover:text-navy"
            >
              {showPassword ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
            </button>
          </span>
        </label>

        {errorMessage && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || isLoading}
          className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
        >
          {isSubmitting ? "Ingresando…" : "Ingresar"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        ¿Aún no tienes cuenta?{" "}
        <Link to="/registro" className="font-semibold text-navy underline-offset-4 hover:underline">
          Crear cuenta
        </Link>
      </p>
    </AuthLayout>
  );
}
