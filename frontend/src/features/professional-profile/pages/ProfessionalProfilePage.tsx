import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { arreglaoHeroImage } from "../../../shared/constants/images";
import { ArrowLeft, ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import { SiteHeader } from "../../../components/SiteHeader";
import { PhotoUploader } from "../components/PhotoUploader";
import { zonesApi, type ServiceZone } from "../api/zonesApi";

const fieldClassName =
  "mt-1.5 w-full rounded-xl border-0 bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:ring-2 focus:ring-navy";

export function ProfessionalProfilePage() {
  const [profilePhoto, setProfilePhoto] = useState<File[]>([]);
  const [portfolioPhotos, setPortfolioPhotos] = useState<File[]>([]);
  const [zones, setZones] = useState<ServiceZone[]>([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState<number | null>(null);
  const [zonesLoading, setZonesLoading] = useState(true);
  const [zonesError, setZonesError] = useState("");
  const [notice, setNotice] = useState("");

  const cities = useMemo(
    () => [...new Set(zones.map((zone) => zone.city))],
    [zones],
  );
  const cityZones = zones.filter((zone) => zone.city === selectedCity);

  useEffect(() => {
    let isCurrent = true;

    zonesApi.getAll()
      .then((items) => {
        if (!isCurrent) return;
        setZones(items);
        setSelectedCity(items[0]?.city ?? "");
      })
      .catch(() => {
        if (isCurrent) setZonesError("No fue posible cargar las ciudades y zonas. Intenta de nuevo más tarde.");
      })
      .finally(() => {
        if (isCurrent) setZonesLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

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

              <fieldset>
                <legend className="text-sm font-medium text-navy">Ciudad donde trabajas</legend>
                {zonesLoading ? (
                  <p className="mt-2 text-sm text-ink-muted" role="status">Cargando ciudades…</p>
                ) : zonesError ? (
                  <p className="mt-2 rounded-xl bg-surface px-4 py-3 text-sm text-ink-muted" role="alert">{zonesError}</p>
                ) : (
                  <>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {cities.map((city) => {
                        const isSelected = selectedCity === city;
                        return (
                          <button
                            key={city}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              setSelectedCity(city);
                              setSelectedZoneId(null);
                            }}
                            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm transition ${isSelected ? "bg-navy text-white" : "bg-surface text-on-surface hover:bg-surface-container"}`}
                          >
                            <MapPin aria-hidden="true" className="h-3.5 w-3.5" />
                            {city}
                          </button>
                        );
                      })}
                    </div>

                    {selectedCity && (
                      <div className="mt-4 rounded-xl bg-surface p-4">
                        <p className="text-sm font-medium text-navy">Zona de {selectedCity}</p>
                        {cityZones.length > 0 ? (
                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {cityZones.map((zone) => (
                              <label
                                key={zone.id}
                                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-3 text-sm transition ${selectedZoneId === zone.id ? "border-navy bg-white text-navy" : "border-transparent bg-white/60 text-on-surface hover:border-outline-subtle"}`}
                              >
                                <input
                                  type="radio"
                                  name="zoneId"
                                  value={zone.id}
                                  checked={selectedZoneId === zone.id}
                                  onChange={() => setSelectedZoneId(zone.id)}
                                  className="mt-0.5 accent-navy"
                                  required
                                />
                                <span>{zone.sectorName}</span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-sm text-ink-muted">No hay zonas disponibles para esta ciudad.</p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </fieldset>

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
                  disabled={zonesLoading || Boolean(zonesError) || selectedZoneId === null || (profilePhoto.length === 0 && portfolioPhotos.length === 0)}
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
                  src={arreglaoHeroImage}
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
