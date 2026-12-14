import { Link } from "react-router-dom";
import { SiteHeader } from "../../../components/SiteHeader";

const heroPhoto =
  "https://lh3.googleusercontent.com/aida/ALJJyrCMZ3SLoq1Zyti1NoTZJJzv2cXn9NGv8Zow59PNGdDn6vvV3r5gONoYO2MHrgFYfE8PClLkTEW6VxpTl9E80_3aC8qqEtP2-61IvgqSR0QPUTmZRGwIvZN5OACiEefoqShx59icdqx0U5iOzyCl5MExDvaThwr087GP9yPM-opbQJyiJM5tF466N6nK-NBe3UPLTw9abQE_lRCinnl9_5cU0gsJhCl649riz1xlsoplFvwrgoLMBg";

const services = [
  {
    name: "Aire acondicionado",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrDo-1OoAUXq9pDa98hakdwP4fg__jvi97LRXJVb_UquzLt5f-rybugVXQa8igExcfzg9UGHdzhObZ3t6di2aS8VECd5wuWwzXoTxNHm73HRMmEM-MxcbUlHMnSIr28pNGNzrO6Vu_pL4w71IMKhPWmFJ2t6hKMf9NZvjaKLL3YEDadH5GBcL7RVdDjAhmEPqcF4T6JjV8n_YOLOVUXYHlGBsJ3HqpWC9vdc1dyB_3gN-zji",
    alt: "Servicio de aire acondicionado en un hogar",
  },
  {
    name: "Plomería",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrDRxzZl15RcuCrt1-YRy_NzClFkcMMf6TfME6zd4iHvarwvPXP03BJKBn7pU7RFkda-yCyGzh2mrOcTvh1q55HX-SAqPdMPBP6iFdIpGf9bB3JMS-WlciLR9qSuh0TSknD-kvRLn4gU6gXQd-JjpxsOjPh-4VPiScF3MC5hIyY4Vx2VVS2VvIVdc8v5vCV70jaWINmDYb_FccV2hvYsxMyAzgCcFUXEwzBzLufDJwrnmgqHBeLc",
    alt: "Servicio de plomería residencial",
  },
  {
    name: "Electricidad",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCvFf05S6t1s9u5J_bVlR0TbMXbOaYiGy89SZ5znJj4NSv-g3lNUZk5EV16mpu1lTv0-sbZwoefzgzJ_T37dqVG65_kb_iU_NB9070B8tWdjDMu04fWrE1q4BwYaxcUM3fBKdpheUbzBfw18AdWtv8St9wIfyWVNPSbcBX0au7XEZ6czmFHdP2-0NXm6LbQBsd6QpkEEXIFNprP9euZNfdIUH0btcSYTJLv2RlL1fYTQ5zA3G_6wJzGvls",
    alt: "Servicio de electricidad residencial",
  },
];

const steps = [
  ["1", "Describe el daño", "Explica qué ocurre, sube una foto y elige tu zona."],
  ["2", "Los profesionales cotizan", "Recibe hasta 5 propuestas válidas por 48 horas."],
  ["3", "Compara y acepta", "Revisa precio y calificación antes de elegir."],
  ["4", "Trabajo hecho", "Coordina por WhatsApp y paga directo al terminar."],
  ["5", "Califica", "Comparte tu experiencia con otros vecinos."],
];

const technicianPhoto =
  "https://lh3.googleusercontent.com/aida/ALJJyrDHUVgOsQG04Lz7L3gZ0m5rOnno-_lPe7WI2ihul2ppkphTJ4OOhS-XtWJrV45UaLfnuYfx8qJwsRt_90F0NQ27jVazIbwXaYdcbOLgzNvbvAgkYU789r_mLEosfivOt6HACGQoqFB6rOVKX2M4gY4eD-spfdhDe5FFodxki1PorXkCmnPF5_ghX_IRCBthR0C_xzK9eUyihN8FYHdoPoCUzZFy8QRlNxnDFK6E9bRnQiDnTK_2_d8";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <SiteHeader />

      <main id="inicio">
        <section className="relative flex min-h-[620px] items-center overflow-hidden bg-navy md:min-h-[700px]">
          <img
            src={heroPhoto}
            alt="Profesional de Arreglao trabajando en un hogar en Barranquilla"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-navy/70" aria-hidden="true" />
          <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-24 md:px-8 md:py-28">
            <div className="flex max-w-2xl flex-col items-start gap-6">
              <p className="text-sm font-medium text-white/90">
                Barranquilla · Soledad · Puerto Colombia
              </p>
              <h1 className="font-display text-[32px] font-extrabold leading-[1.18] tracking-tight text-white text-balance sm:text-5xl md:text-[56px]">
                Profesionales de confianza para Barranquilla
              </h1>
              <p className="max-w-xl text-lg leading-7 text-white/90">
                Aire acondicionado, plomería y electricidad con profesionales verificados. Compara cotizaciones reales y coordina directo por WhatsApp.
              </p>
              <div className="flex flex-col items-start gap-5 pt-1 sm:flex-row sm:items-center sm:gap-8">
                <Link
                  to="/registro?role=CLIENT"
                  className="inline-flex items-center justify-center rounded-xl bg-primary px-8 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-primary-hover"
                >
                  Describir mi daño
                </Link>
                <Link
                  to="/registro?role=PROFESSIONAL"
                  className="text-sm font-semibold text-white underline-offset-4 transition hover:underline"
                >
                  Quiero ofrecer mis servicios
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="servicios" className="mx-auto max-w-6xl px-6 py-20 md:px-8 md:py-[88px]">
          <div className="mb-8 max-w-xl">
            <h2 className="font-display text-[28px] font-bold leading-tight tracking-tight text-navy md:text-[40px]">
              Servicios para tu hogar
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.name}
                to="/registro?role=CLIENT"
                className="group relative block h-80 overflow-hidden rounded-xl fluent-shadow fluent-shadow-hover md:h-96"
              >
                <img
                  src={service.image}
                  alt={service.alt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/5 to-transparent" aria-hidden="true" />
                <h3 className="absolute bottom-6 left-6 font-display text-2xl font-bold text-white">
                  {service.name}
                </h3>
              </Link>
            ))}
          </div>
        </section>

        <section id="como-funciona" className="bg-surface-card py-20 md:py-[88px]">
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
          <img
            src={technicianPhoto}
            alt="Profesional verificado de Arreglao listo para atender un servicio"
            className="h-80 w-full rounded-xl object-cover fluent-shadow md:h-[440px]"
          />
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

        <section id="planes-profesionales" className="mx-auto max-w-6xl px-6 pb-20 md:px-8 md:pb-[88px]">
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
