import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <main className="min-h-screen bg-surface text-slate-800">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link to="/" className="text-2xl font-bold text-navy">
          Arreglao
        </Link>

        <nav className="flex items-center gap-5">
          <a href="#como-funciona">Cómo funciona</a>
          <Link to="/login">Ingresar</Link>
          <Link
            to="/registro"
            className="rounded-xl bg-primary px-4 py-2 font-semibold text-navy"
          >
            Crear cuenta
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20 sm:py-28">
        <p className="mb-4 text-sm text-slate-600">
          Barranquilla · Soledad · Puerto Colombia
        </p>

        <h1 className="max-w-3xl text-4xl font-bold text-navy sm:text-6xl">
          Técnicos de confianza para tu hogar
        </h1>

        <p className="mt-6 max-w-xl text-lg">
          Encuentra profesionales para aire acondicionado, plomería y
          electricidad.
        </p>

        <Link
          to="/registro"
          className="mt-8 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-navy"
        >
          Empezar
        </Link>
      </section>

      <section id="como-funciona" className="bg-white px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-navy">Cómo funciona</h2>
          <p className="mt-4">Describe el trabajo y encuentra profesionales.</p>
        </div>
      </section>
    </main>
  );
}