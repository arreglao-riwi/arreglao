import { Link } from "react-router-dom";

export function ProfessionalProfilePage() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Más adelante: subir fotos a Supabase y enviar sus URLs al backend.
  }

  return (
    <main className="min-h-screen bg-surface px-6 py-12">
      <section className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow-sm">
        <Link to="/" className="font-bold text-navy">
          Arreglao
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-navy">
          Configura tu perfil profesional
        </h1>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-1 block font-medium">Especialidad</span>
            <input
              name="specialty"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Zona de servicio</span>
            <input
              name="serviceArea"
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Descripción</span>
            <textarea
              name="description"
              rows={4}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Foto de perfil</span>
            <input name="profilePhoto" type="file" accept="image/*" />
          </label>

          <label className="block">
            <span className="mb-1 block font-medium">Fotos del portafolio</span>
            <input
              name="portfolioPhotos"
              type="file"
              accept="image/*"
              multiple
            />
          </label>

          <button
            type="submit"
            className="rounded-xl bg-primary px-5 py-3 font-semibold text-navy"
          >
            Guardar perfil
          </button>
        </form>
      </section>
    </main>
  );
}