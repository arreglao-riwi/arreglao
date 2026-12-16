import { Link } from "react-router-dom";
import { Wind, Wrench, Zap } from "lucide-react";
import { SiteHeader } from "../../../components/SiteHeader";
import { arreglaoHeroImage } from "../../../shared/constants/images";

const services = [
  {
    name: "Aire acondicionado",
    description: "Instalación y reparación",
    icon: Wind,
  },
  {
    name: "Plomería",
    description: "Soluciones para tu hogar",
    icon: Wrench,
  },
  {
    name: "Electricidad",
    description: "Revisión y mantenimiento",
    icon: Zap,
  },
];

const steps = [
  ["1", "Describe el daño", "Explica qué ocurre, sube una foto y elige tu zona."],
  ["2", "Los profesionales cotizan", "Recibe hasta 5 propuestas válidas por 48 horas."],
  ["3", "Compara y acepta", "Revisa precio y calificación antes de elegir."],
  ["4", "Trabajo hecho", "Coordina por WhatsApp y paga directo al terminar."],
  ["5", "Califica", "Comparte tu experiencia con otros vecinos."],
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader />

      <main id="inicio">
        <section className="relative flex min-h-screen min-h-[100svh] items-center overflow-hidden bg-[#2f58ff] pt-20">
          <img
            src={arreglaoHeroImage}
            alt="Aire acondicionado y herramientas de trabajo"
            className="proposal-photo absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0b1a5c]/85 via-[#2f58ff]/55 to-[#2f58ff]/10"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-24 md:px-8 md:py-28">
            <div className="flex max-w-2xl flex-col items-start gap-6">
              <p className="text-sm font-semibold tracking-wide text-white/90">
                Barranquilla · Soledad · Puerto Colombia
              </p>
              <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-white text-balance sm:text-6xl md:text-7xl">
                Tu hogar,<br /> arreglao.
              </h1>
              <p className="max-w-xl text-lg leading-7 text-white/90 md:text-xl">
                Cuéntanos qué necesitas y recibe cotizaciones de profesionales verificados.
              </p>
              <div className="flex flex-col items-start gap-5 pt-1 sm:flex-row sm:items-center sm:gap-8">
                <Link
                  to="/registro?role=CLIENT"
                  className="inline-flex items-center justify-center rounded-xl bg-primary px-8 py-3.5 text-sm font-bold text-[#0b0f14] transition-colors hover:bg-primary-hover"
                >
                  Pedir cotización
                </Link>
                <Link
                  to="/registro?role=PROFESSIONAL"
                  className="text-sm font-semibold text-white underline-offset-4 transition hover:underline"
                >
                  Soy profesional
                </Link>
              </div>
            </div>
          </div>
          <aside className="absolute bottom-8 right-8 hidden max-w-xs rounded-2xl border border-white/70 bg-white/85 p-5 shadow-xl backdrop-blur-md lg:block">
            <p className="font-display text-lg font-bold text-navy">Aire acondicionado</p>
            <p className="mt-1 text-sm text-ink-muted">Compara cotizaciones de profesionales de tu zona.</p>
            <Link to="/registro?role=CLIENT" className="mt-4 inline-flex rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-[#162d7a]">
              Publicar solicitud
            </Link>
          </aside>
        </section>

        <section id="servicios" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8 md:py-[88px]">
          <div className="mb-8 max-w-xl">
            <h2 className="font-display text-[28px] font-bold leading-tight tracking-tight text-navy md:text-[40px]">
              Servicios para tu hogar
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {services.map((service) => {
              const ServiceIcon = service.icon;

              return (
                <Link
                  key={service.name}
                  to="/registro?role=CLIENT"
                  className="group flex min-h-56 flex-col justify-between rounded-2xl bg-white p-7 fluent-shadow fluent-shadow-hover md:min-h-64 md:p-8"
                >
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-navy">
                    <ServiceIcon aria-hidden="true" className="h-7 w-7" />
                  </span>
                  <span>
                    <span className="block font-display text-xl font-bold text-navy">
                      {service.name}
                    </span>
                    <span className="mt-1 block text-sm text-ink-muted">
                      {service.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="como-funciona" className="scroll-mt-24 bg-surface-card py-20 md:py-[88px]">
          <div className="mx-auto max-w-6xl px-6 md:px-8">
            <h2 className="mb-10 font-display text-[28px] font-bold leading-tight tracking-tight text-navy md:mb-12 md:text-[40px]">
              Cómo funciona
            </h2>
            <ol className="grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-5">
              {steps.map(([number, title, description]) => (
                <li key={number} className="flex flex-col gap-3">
                  <span className="font-display text-2xl font-bold tabular-nums text-navy">{number}</span>
                  <h3 className="text-base font-semibold text-navy">{title}</h3>
                  <p className="text-sm leading-6 text-ink-muted">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="confianza" className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:px-8 md:py-[88px]">
          <div className="relative h-80 overflow-hidden rounded-2xl bg-[#2f58ff] fluent-shadow md:h-[440px]">
            <img
              src={arreglaoHeroImage}
              alt="Aire acondicionado y herramientas de trabajo"
              className="proposal-photo h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/75 to-transparent" aria-hidden="true" />
            <p className="absolute bottom-6 left-6 max-w-xs font-display text-2xl font-bold text-white">
              Profesionales verificados para cuidar tu hogar.
            </p>
          </div>
          <div className="max-w-xl">
            <p className="mb-3 text-sm font-semibold text-ink-muted">Tu hogar, en buenas manos</p>
            <h2 className="font-display text-[28px] font-bold leading-tight tracking-tight text-navy md:text-[40px]">
              Seguridad antes de abrir la puerta
            </h2>
            <p className="mt-5 text-base leading-7 text-on-surface">
              Cada profesional pasa por una revisión progresiva antes de poder cotizar en Barranquilla, Soledad y Puerto Colombia.
            </p>
            <ol className="mt-7 space-y-4">
              {["Identidad", "Antecedentes", "Experiencia"].map((step, index) => (
                <li key={step} className="flex items-center gap-4 border-b border-outline-subtle pb-4">
                  <span className="font-display text-lg font-bold tabular-nums text-navy">0{index + 1}</span>
                  <span className="text-sm font-medium text-on-surface">Verificación de {step.toLowerCase()}</span>
                </li>
              ))}
            </ol>
            <Link to="/registro?role=CLIENT" className="mt-7 inline-flex text-sm font-semibold text-navy underline-offset-4 hover:underline">
              Encuentra un profesional
            </Link>
          </div>
        </section>

        <section id="planes-profesionales" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-20 md:px-8 md:pb-[88px]">
          <div className="mb-8 max-w-2xl">
            <h2 className="font-display text-[28px] font-bold leading-tight tracking-tight text-navy md:text-[40px]">
              Planes para profesionales
            </h2>
            <p className="mt-3 text-base leading-7 text-ink-muted">
              Elige cómo quieres empezar a recibir solicitudes en tu zona.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <article className="flex h-full flex-col justify-between gap-7 rounded-xl bg-surface-card p-7 fluent-shadow md:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold text-navy">Gratis</h3>
                <p className="mt-2 text-sm text-ink-muted">Para empezar a cotizar en tu zona</p>
                <p className="mt-5 font-display text-3xl font-bold text-navy">
                  $0 <span className="font-body text-sm font-normal text-ink-muted">/ mes</span>
                </p>
                <ul className="mt-6 space-y-3 text-sm text-on-surface">
                  <li>3 cotizaciones al mes</li>
                  <li>Perfil público verificado</li>
                  <li>Solicitudes de tu zona y categoría</li>
                </ul>
              </div>
              <Link to="/registro?role=PROFESSIONAL" className="inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-navy underline-offset-4 hover:underline">
                Empezar gratis
              </Link>
            </article>

            <article className="flex h-full flex-col justify-between gap-7 rounded-xl bg-surface-card p-7 fluent-shadow md:p-8">
              <div>
                <h3 className="font-display text-2xl font-bold text-navy">Pro</h3>
                <p className="mt-2 text-sm text-ink-muted">Más visibilidad y cotizaciones sin límite</p>
                <p className="mt-5 font-display text-3xl font-bold text-navy">
                  $39.900 <span className="font-body text-sm font-normal text-ink-muted">/ mes</span>
                </p>
                <ul className="mt-6 space-y-3 text-sm text-on-surface">
                  <li>Cotizaciones ilimitadas</li>
                  <li>Primero en resultados</li>
                  <li>Sello Pro en tu perfil</li>
                  <li>Estadísticas de desempeño</li>
                </ul>
              </div>
              <Link to="/registro?role=PROFESSIONAL" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-navy transition-colors hover:bg-primary-hover">
                Activar Plan Pro
              </Link>
            </article>
          </div>
        </section>
      </main>

      <footer className="bg-surface-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-6 py-8 sm:flex-row sm:items-center sm:justify-between md:px-8">
          <p className="text-sm text-ink-muted">Arreglao · Barranquilla, Soledad y Puerto Colombia</p>
          <nav aria-label="Navegación del pie de página" className="flex flex-wrap gap-6">
            <a href="#como-funciona" className="text-sm font-medium text-navy hover:underline">Cómo funciona</a>
            <a href="#planes-profesionales" className="text-sm font-medium text-navy hover:underline">Soy profesional</a>
            <Link to="/login" className="text-sm font-medium text-navy hover:underline">Ingresar</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
