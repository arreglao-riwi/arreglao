import type { ReactNode } from "react";
import { SiteHeader } from "../../../components/SiteHeader";

const technicianPhoto =
  "https://lh3.googleusercontent.com/aida/ALJJyrCMZ3SLoq1Zyti1NoTZJJzv2cXn9NGv8Zow59PNGdDn6vvV3r5gONoYO2MHrgFYfE8PClLkTEW6VxpTl9E80_3aC8qqEtP2-61IvgqSR0QPUTmZRGwIvZN5OACiEefoqShx59icdqx0U5iOzyCl5MExDvaThwr087GP9yPM-opbQJyiJM5tF466N6nK-NBe3UPLTw9abQE_lRCinnl9_5cU0gsJhCl649riz1xlsoplFvwrgoLMBg";

const technicianPortrait =
  "https://lh3.googleusercontent.com/aida/ALJJyrAn44axVsvF2s0IBAFuQtKtQEPCFNLOKFOUiKzPEatNsg4yG-Eux0nV_aVNr6oi5uzAVhL1nCCtfOR4mGPMXMb_7yY-x177sL9MtUZpo_3irvbct74qOMEvhsWxxjxyXOIk0OxpSQdcMF2CBDsFZUnKylD7xRM5Z_ek-aheaX6NoyD9WxiCCex2Fc2spUF2Oj8qWJpqm-iED7-zYzXJZchUCG6wDsVMjQFdWweYuHK5sRNk2g";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader variant="flow" />
      <main className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-8 md:px-8 lg:grid-cols-2 lg:py-10">
        <aside className="relative hidden min-h-[620px] overflow-hidden rounded-2xl bg-navy p-8 text-white fluent-shadow lg:flex lg:flex-col lg:justify-between xl:p-10">
          <img
            src={technicianPhoto}
            alt="Profesional verificado trabajando en un hogar"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-navy/65" aria-hidden="true" />
          <div className="relative z-10">
            <p className="text-sm font-medium text-white/90">
              Barranquilla · Soledad · Puerto Colombia
            </p>
            <h2 className="mt-6 max-w-lg font-display text-4xl font-bold leading-tight tracking-tight xl:text-[40px]">
              Profesionales de confianza, sin llamadas eternas
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-white/90">
              Publica tu daño, compara cotizaciones reales y coordina directamente por WhatsApp.
            </p>
          </div>

          <div className="relative z-10 flex max-w-sm items-center gap-4 rounded-xl bg-white/95 p-4 text-on-surface shadow-lg">
            <img
              src={technicianPortrait}
              alt="Carlos Mendoza"
              className="h-12 w-12 rounded-full object-cover"
            />
            <div>
              <p className="font-semibold text-navy">Carlos Mendoza · 4.9 ★</p>
              <p className="mt-0.5 text-sm text-ink-muted">Aire acondicionado · Verificado</p>
            </div>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col justify-center rounded-2xl bg-surface-card p-6 fluent-shadow sm:p-9 xl:p-12">
          <div className="mb-7 lg:hidden">
            <p className="text-sm font-medium text-ink-muted">
              Barranquilla · Soledad · Puerto Colombia
            </p>
          </div>
          {children}
          <p className="mt-8 text-center text-xs text-ink-muted">
            Arreglao · Barranquilla, Soledad y Puerto Colombia
          </p>
        </section>
      </main>
    </div>
  );
}
