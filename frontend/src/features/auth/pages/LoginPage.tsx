import { Link } from "react-router-dom";

export function LoginPage() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // No se envía nada hasta confirmar el endpoint de login de NestJS.
  }

  return (
    <main className="min-h-screen bg-surface px-6 py-12">
      <section className="mx-auto max-w-md rounded-xl bg-white p-8 shadow-sm">
        <Link to="/" className="font-bold text-navy">
          Arreglao
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-navy">Ingresar</h1>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <button
            type="submit"
            className="w-full rounded-xl bg-primary px-5 py-3 font-semibold text-navy"
          >
            Iniciar sesión
          </button>
        </form>

        <p className="mt-6 text-sm">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </section>
    </main>
  );
}