import { Link } from "react-router-dom";

export function SignUpPage() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // La conexión con NestJS se agrega al confirmar endpoint y contrato.
  }

  return (
    <main className="min-h-screen bg-surface px-6 py-12">
      <section className="mx-auto max-w-md rounded-xl bg-white p-8 shadow-sm">
        <Link to="/" className="font-bold text-navy">
          Arreglao
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-navy">Crear cuenta</h1>
        <p className="mt-2 text-slate-600">Completa tus datos para comenzar.</p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block font-medium">Nombre completo</span>
            <input
              name="name"
              autoComplete="name"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Correo electrónico</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Contraseña</span>
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Quiero registrarme como</span>
            <select
              name="role"
              required
              defaultValue=""
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              <option value="" disabled>
                Selecciona un rol
              </option>
              <option value="customer">Cliente</option>
              <option value="professional">Técnico profesional</option>
            </select>
          </label>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary px-5 py-3 font-semibold text-navy"
          >
            Crear cuenta
          </button>
        </form>

        <p className="mt-6 text-sm">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </section>
    </main>
  );
}