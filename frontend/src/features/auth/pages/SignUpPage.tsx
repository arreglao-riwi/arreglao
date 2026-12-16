import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import {
  getAuthErrorMessage,
  type RegisterPayload,
} from "../api/authApi";
import { AuthLayout } from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

const fieldClassName =
  "mt-1.5 w-full rounded-xl border-0 bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:ring-2 focus:ring-navy";

export function SignUpPage() {
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState<RegisterPayload["role"]>(
    searchParams.get("role") === "PROFESSIONAL" ? "PROFESSIONAL" : "CLIENT",
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const address = String(formData.get("address") ?? "").trim();
    const payload: RegisterPayload = {
      fullName: String(formData.get("fullName") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
      phone: String(formData.get("phone") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      role,
      ...(address ? { address } : {}),
    };

    try {
      const user = await register(payload);
      navigate(user.role === "PROFESSIONAL" ? "/perfil-profesional" : "/", { replace: true });
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-navy">
          Crea tu cuenta
        </h1>
        <span className="text-sm text-ink-muted">
          {role === "PROFESSIONAL" ? "Paso 1 de 2" : "Registro"}
        </span>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-xl bg-surface p-1" role="tablist" aria-label="Tipo de acceso">
        <Link
          to="/login"
          role="tab"
          aria-selected="false"
          className="rounded-lg px-3 py-2.5 text-center text-sm font-medium text-ink-muted transition hover:text-navy"
        >
          Iniciar sesión
        </Link>
        <span
          role="tab"
          aria-selected="true"
          className="rounded-lg bg-white px-3 py-2.5 text-center text-sm font-semibold text-navy shadow-sm"
        >
          Crear cuenta
        </span>
      </div>

      <p className="mb-5 text-sm text-ink-muted">
        Elige cómo vas a usar Arreglao y completa tus datos.
      </p>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-navy">¿Cómo vas a usar Arreglao?</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-primary ${role === "CLIENT" ? "bg-navy text-white" : "bg-surface text-on-surface hover:bg-surface-container"}`}>
              <input
                type="radio"
                name="role"
                value="CLIENT"
                checked={role === "CLIENT"}
                onChange={() => setRole("CLIENT")}
                className="sr-only"
              />
              Cliente
            </label>
            <label className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-primary ${role === "PROFESSIONAL" ? "bg-navy text-white" : "bg-surface text-on-surface hover:bg-surface-container"}`}>
              <input
                type="radio"
                name="role"
                value="PROFESSIONAL"
                checked={role === "PROFESSIONAL"}
                onChange={() => setRole("PROFESSIONAL")}
                className="sr-only"
              />
              Soy profesional
            </label>
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-navy">Nombre completo</span>
            <input name="fullName" autoComplete="name" required maxLength={100} placeholder="Ej. Laura Gómez" className={fieldClassName} />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-navy">Correo electrónico</span>
            <input name="email" type="email" autoComplete="email" required maxLength={120} placeholder="nombre@correo.com" className={fieldClassName} />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-navy">Teléfono</span>
            <input name="phone" type="tel" autoComplete="tel" required maxLength={20} placeholder="300 123 4567" className={fieldClassName} />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-navy">Ciudad</span>
            <select name="city" autoComplete="address-level2" required defaultValue="" className={fieldClassName}>
              <option value="" disabled>Selecciona tu zona</option>
              <option value="Barranquilla">Barranquilla</option>
              <option value="Soledad">Soledad</option>
              <option value="Puerto Colombia">Puerto Colombia</option>
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-navy">Dirección <span className="font-normal text-ink-muted">(opcional)</span></span>
            <input name="address" autoComplete="street-address" maxLength={200} placeholder="Dirección de residencia" className={fieldClassName} />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-navy">Contraseña</span>
            <span className="relative mt-1.5 block">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                placeholder="Mínimo 8 caracteres"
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
            <span className="mt-1 block text-xs text-ink-muted">Usa al menos 8 caracteres.</span>
          </label>
        </div>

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
          {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>
    </AuthLayout>
  );
}
