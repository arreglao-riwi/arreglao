import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Camera, Mail, MapPin, Pencil, Phone, UserRound } from "lucide-react";
import { SiteHeader } from "../../../components/SiteHeader";
import { useAuth } from "../context/AuthContext";

type ProfileDetails = {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  about: string;
};

const emptyProfile: ProfileDetails = {
  fullName: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  about: "",
};

const fieldClassName =
  "mt-1.5 w-full rounded-xl border border-outline-subtle bg-surface px-4 py-3 text-sm text-on-surface outline-none transition focus:border-navy focus:ring-2 focus:ring-navy/15 disabled:cursor-default disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:focus:ring-0";

export function MyProfilePage() {
  const { user } = useAuth();
  const isProfessional = user?.role === "PROFESSIONAL";
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileDetails>(emptyProfile);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => () => {
    if (avatarUrl) URL.revokeObjectURL(avatarUrl);
  }, [avatarUrl]);

  function updateField(field: keyof ProfileDetails, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function selectPhoto(file?: File) {
    if (!file) return;
    setPhotoError("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("Selecciona un archivo de imagen.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("La foto debe pesar menos de 5 MB.");
      return;
    }

    setAvatarUrl(URL.createObjectURL(file));
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    selectPhoto(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function handlePhotoDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDraggingPhoto(false);
    selectPhoto(event.dataTransfer.files[0]);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsEditing(false);
    setNotice("Cambios aplicados a esta vista.");
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader variant="flow" />
      <main className="mx-auto max-w-6xl px-5 py-7 md:px-8 md:py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted transition hover:text-navy">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Volver al inicio
        </Link>

        <section className="mt-6 overflow-hidden rounded-3xl bg-surface-card fluent-shadow">
          <div className="relative h-36 bg-gradient-to-r from-[#0b1a5c] via-[#2f58ff] to-[#72a5ff] sm:h-48">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.35),transparent_38%)]" />
          </div>

          <div className="px-5 pb-7 sm:px-8 sm:pb-9">
            <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDraggingPhoto(true);
                  }}
                  onDragLeave={() => setIsDraggingPhoto(false)}
                  onDrop={handlePhotoDrop}
                  aria-label="Elegir o soltar una foto de perfil"
                  className={`group relative inline-flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-surface text-navy shadow-lg transition sm:h-32 sm:w-32 ${isDraggingPhoto ? "scale-105 ring-4 ring-primary" : "hover:ring-4 hover:ring-primary/50"}`}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Vista previa de foto de perfil" className="h-full w-full object-cover" />
                  ) : (
                    <UserRound aria-hidden="true" className="h-12 w-12 text-ink-muted" />
                  )}
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-navy/75 py-2 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Camera aria-hidden="true" className="h-3.5 w-3.5" />
                    Foto
                  </span>
                </button>
                <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
                <div className="min-w-0 pb-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    {isProfessional ? "Perfil profesional" : "Perfil de cliente"}
                  </p>
                  <h1 className="mt-1 truncate font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                    {profile.fullName || "Tu perfil"}
                  </h1>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink-muted">
                    <MapPin aria-hidden="true" className="h-4 w-4" />
                    {profile.city || "Añade tu ciudad"}
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    setNotice("");
                  }}
                  className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#162d7a] sm:self-auto"
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  Editar perfil
                </button>
              )}
            </div>

            <p className="ml-1 mt-3 text-xs text-ink-muted sm:ml-36">
              Arrastra una foto al círculo o tócalo para elegirla. Máximo 5 MB.
            </p>
            {photoError && <p className="mt-2 text-sm text-red-700" role="alert">{photoError}</p>}
          </div>
        </section>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl bg-surface-card p-5 fluent-shadow sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-xl font-bold text-navy">Información personal</h2>
              <p className="mt-1 text-sm text-ink-muted">Mantén tus datos de contacto actualizados.</p>
            </div>

            <form onSubmit={handleSave}>
              <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-navy">Nombre completo</span>
                  <input value={profile.fullName} onChange={(event) => updateField("fullName", event.target.value)} disabled={!isEditing} maxLength={100} placeholder="Tu nombre y apellido" className={fieldClassName} />
                </label>
                <label className="block">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-navy"><Mail aria-hidden="true" className="h-4 w-4" /> Correo electrónico</span>
                  <input value={profile.email} onChange={(event) => updateField("email", event.target.value)} disabled={!isEditing} type="email" maxLength={120} placeholder="tu@correo.com" className={fieldClassName} />
                </label>
                <label className="block">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-navy"><Phone aria-hidden="true" className="h-4 w-4" /> Teléfono</span>
                  <input value={profile.phone} onChange={(event) => updateField("phone", event.target.value)} disabled={!isEditing} type="tel" maxLength={20} placeholder="Tu número de contacto" className={fieldClassName} />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-navy">Ciudad</span>
                  <select value={profile.city} onChange={(event) => updateField("city", event.target.value)} disabled={!isEditing} className={fieldClassName}>
                    <option value="">Selecciona tu ciudad</option>
                    <option value="Barranquilla">Barranquilla</option>
                    <option value="Soledad">Soledad</option>
                    <option value="Puerto Colombia">Puerto Colombia</option>
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-navy">Dirección</span>
                  <input value={profile.address} onChange={(event) => updateField("address", event.target.value)} disabled={!isEditing} maxLength={200} placeholder="Tu dirección (opcional)" className={fieldClassName} />
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-sm font-medium text-navy">Sobre mí</span>
                  <textarea value={profile.about} onChange={(event) => updateField("about", event.target.value)} disabled={!isEditing} rows={4} maxLength={500} placeholder="Cuéntanos un poco sobre ti." className={`${fieldClassName} resize-y`} />
                </label>
              </div>

              {isEditing && (
                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-outline-subtle pt-5 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => setIsEditing(false)} className="rounded-xl px-5 py-3 text-sm font-semibold text-ink-muted transition hover:bg-surface">
                    Cancelar
                  </button>
                  <button type="submit" className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-navy transition hover:bg-primary-hover">
                    Guardar cambios
                  </button>
                </div>
              )}
              {notice && <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm text-ink-muted" role="status">{notice}</p>}
            </form>
          </section>

          <aside className="rounded-2xl bg-surface-card p-6 fluent-shadow">
            <p className="text-sm font-medium text-ink-muted">Tipo de cuenta</p>
            <p className="mt-1 font-display text-lg font-bold text-navy">
              {isProfessional ? "Profesional" : "Cliente"}
            </p>
            {isProfessional && (
              <Link to="/perfil-profesional" className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-navy transition hover:bg-surface-container">
                Completar perfil profesional
              </Link>
            )}
            <div className="mt-6 border-t border-outline-subtle pt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">ID de cuenta</p>
              <p className="mt-2 break-all font-mono text-xs text-ink-muted">{user?.user_id}</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
