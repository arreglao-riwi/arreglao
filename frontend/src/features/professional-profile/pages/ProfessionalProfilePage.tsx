import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import { SiteHeader } from "../../../components/SiteHeader";
import { PhotoUploader } from "../components/PhotoUploader";

const fieldClassName =
  "mt-1.5 w-full rounded-xl border-0 bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:ring-2 focus:ring-navy";

const serviceCities = ["Barranquilla", "Soledad", "Puerto Colombia"];

export function ProfessionalProfilePage() {
  const [profilePhoto, setProfilePhoto] = useState<File[]>([]);
  const [portfolioPhotos, setPortfolioPhotos] = useState<File[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>(["Barranquilla"]);
  const [notice, setNotice] = useState("");

  function toggleCity(city: string) {
    setSelectedCities((current) =>
      current.includes(city)
        ? current.filter((selectedCity) => selectedCity !== city)
        : [...current, city],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      "El formulario está listo. El guardado del perfil y la carga de fotos se conectarán cuando esté definido el endpoint y el bucket de Supabase.",
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader variant="flow" />
      <main className="mx-auto max-w-5xl px-6 py-8 md:px-8 md:py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition hover:text-navy">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Volver al inicio
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="min-w-0 rounded-2xl bg-surface-card p-6 fluent-shadow sm:p-9">
            <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink-muted">Paso 2 de 2 · Perfil profesional</p>
                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-navy">
                  Cuéntales sobre tu trabajo
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-ink-muted">
                  Completa tu perfil para que las personas de tu zona conozcan tu experiencia y tus trabajos.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-2 text-xs font-medium text-ink-muted">
                <ShieldCheck aria-hidden="true" className="h-4 w-4 text-tertiary" />
                Tus datos están protegidos
              </span>
            </div>

            <form className="space-y-7" onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-navy">Especialidad principal</span>
                  <select name="specialty" required defaultValue="" className={fieldClassName}>
                    <option value="" disabled>Selecciona una categoría</option>
                    <option value="Aire acondicionado">Aire acondicionado</option>
                    <option value="Plomería">Plomería</option>
                    <option value="Electricidad">Electricidad</option>
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-navy">Años de experiencia</span>
                  <select name="experience" required defaultValue="" className={fieldClassName}>
                    <option value="" disabled>Selecciona una opción</option>
                    <option value="0-1">Menos de 1 año</option>
                    <option value="1-3">1 a 3 años</option>
                    <option value="4-7">4 a 7 años</option>
                    <option value="8+">8 años o más</option>
                  </select>
                </label>
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-navy">Zonas donde trabajas</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {serviceCities.map((city) => {
                    const isSelected = selectedCities.includes(city);
                    return (
                      <label
                        key={city}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-sm transition ${isSelected ? "bg-navy text-white" : "bg-surface text-on-surface hover:bg-surface-container"}`}
                      >
                        <input
                          type="checkbox"
                          name="serviceCities"
                          value={city}
                          checked={isSelected}
                          onChange={() => toggleCity(city)}
                          className="sr-only"
                        />
                        <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                        {city}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <label className="block">
                <span className="text-sm font-medium text-navy">Presentación</span>
                <textarea
                  name="description"
                  rows={5}
                  required
                  maxLength={700}
                  placeholder="Cuéntales qué servicios realizas y cómo es tu forma de trabajar."
                  className={`${fieldClassName} resize-y`}
                />
                <span className="mt-1 block text-xs text-ink-muted">Evita incluir datos personales en esta descripción.</span>
              </label>

              <div className="grid gap-6 sm:grid-cols-2">
                <PhotoUploader
                  label="Foto de perfil"
                  description="Usa una foto clara para que tus clientes te reconozcan."
                  onFilesChange={setProfilePhoto}
                />
                <PhotoUploader
                  label="Fotos de tu trabajo"
                  description="Agrega ejemplos de proyectos que hayas realizado."
                  multiple
                  onFilesChange={setPortfolioPhotos}
                />
              </div>

              {notice && (
                <p className="rounded-xl bg-surface px-4 py-3 text-sm leading-6 text-ink-muted" role="status">
                  {notice}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-outline-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
                <Link to="/" className="text-center text-sm font-semibold text-navy underline-offset-4 hover:underline">
                  Lo completaré después
                </Link>
                <button
                  type="submit"
                  disabled={selectedCities.length === 0 || (profilePhoto.length === 0 && portfolioPhotos.length === 0)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Guardar y continuar
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </button>
              </div>
            </form>
          </section>

          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl bg-surface-card p-6 fluent-shadow">
              <p className="font-display text-lg font-bold text-navy">Un perfil completo genera confianza</p>
              <p className="mt-3 text-sm leading-6 text-ink-muted">
                Una descripción clara y fotos reales de tus trabajos ayudan a que los clientes sepan qué esperar.
              </p>
              <div className="mt-6 overflow-hidden rounded-xl">
                <img
                  src="https://lh3.googleusercontent.com/aida/ALJJyrDo-1OoAUXq9pDa98hakdwP4fg__jvi97LRXJVb_UquzLt5f-rybugVXQa8igExcfzg9UGHdzhObZ3t6di2aS8VECd5wuWwzXoTxNHm73HRMmEM-MxcbUlHMnSIr28pNGNzrO6Vu_pL4w71IMKhPWmFJ2t6hKMf9NZvjaKLL3YEDadH5GBcL7RVdDjAhmEPqcF4T6JjV8n_YOLOVUXYHlGBsJ3HqpWC9vdc1dyB_3gN-zji"
                  alt="Ejemplo de trabajo de mantenimiento de aire acondicionado"
                  className="h-44 w-full object-cover"
                />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
