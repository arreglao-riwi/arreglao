import type { ReactNode } from "react";
import { SiteHeader } from "../../../components/SiteHeader";
import { arreglaoHeroImage } from "../../../shared/constants/images";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader variant="flow" />
      <main className="mx-auto grid w-full max-w-7xl gap-6 px-6 py-8 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-10">
        <aside className="relative hidden min-h-[620px] overflow-hidden rounded-3xl bg-[#2f58ff] p-8 text-white fluent-shadow lg:flex lg:flex-col lg:justify-between xl:p-12">
          <img
            src={arreglaoHeroImage}
            alt="Aire acondicionado y herramientas de trabajo"
            className="proposal-photo absolute inset-0 h-full w-full object-cover object-[70%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b1a5c]/60 via-[#2f58ff]/20 to-[#0b1a5c]/85" aria-hidden="true" />
          <p className="relative z-10 font-display text-3xl font-bold tracking-tight">Arreglao</p>
          <div className="relative z-10">
            <p className="text-sm font-medium text-white/90">
              Barranquilla · Soledad · Puerto Colombia
            </p>
            <h2 className="mt-5 max-w-lg font-display text-5xl font-extrabold leading-[1.02] tracking-tight xl:text-7xl">
              Tu hogar,<br /> arreglao.
            </h2>
            <p className="mt-5 max-w-md text-lg leading-7 text-white/90">
              Recibe cotizaciones de profesionales verificados para lo que tu hogar necesita.
            </p>
          </div>
        </aside>

        <section className="flex min-w-0 flex-col justify-center rounded-3xl bg-surface-card p-6 fluent-shadow sm:p-9 xl:p-12">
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
