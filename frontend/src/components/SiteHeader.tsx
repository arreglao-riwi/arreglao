import { useState } from "react";
import { Link } from "react-router-dom";
import { Languages, Menu, Moon, Sun, Wrench, X } from "lucide-react";

type SiteHeaderProps = {
  variant?: "landing" | "flow";
};

export function SiteHeader({ variant = "landing" }: SiteHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  function toggleTheme() {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    document.documentElement.classList.toggle("dark", nextIsDark);
  }

  return (
    <header className="sticky top-0 z-30 bg-surface-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4 md:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
          aria-label="Arreglao, ir al inicio"
        >
          <Wrench aria-hidden="true" className="h-5 w-5 stroke-[1.6]" />
          <span className="font-display text-2xl font-bold tracking-tight">Arreglao</span>
        </Link>

        {variant === "landing" ? (
          <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
            <a href="#como-funciona" className="text-sm font-medium transition-colors hover:text-navy">
              Cómo funciona
            </a>
            <a href="#planes-profesionales" className="text-sm font-medium transition-colors hover:text-navy">
              Soy profesional
            </a>
            <Link to="/login" className="text-sm font-semibold text-navy hover:underline">
              Ingresar
            </Link>
          </nav>
        ) : (
          <Link to="/" className="hidden text-sm font-medium text-ink-muted transition-colors hover:text-navy sm:block">
            Volver al inicio
          </Link>
        )}

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-navy" aria-label="Idioma: español">
            <Languages aria-hidden="true" className="h-4 w-4 stroke-[1.6]" />
            ES
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-container text-navy transition-colors hover:bg-outline"
          >
            {isDark ? <Sun aria-hidden="true" className="h-4 w-4" /> : <Moon aria-hidden="true" className="h-4 w-4" />}
          </button>
          {variant === "landing" && (
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={isMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded text-navy hover:bg-surface-container md:hidden"
            >
              {isMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {variant === "landing" && isMenuOpen && (
        <nav aria-label="Navegación móvil" className="flex flex-col gap-4 border-t border-outline px-6 py-5 md:hidden">
          <a href="#como-funciona" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-navy">
            Cómo funciona
          </a>
          <a href="#planes-profesionales" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-navy">
            Soy profesional
          </a>
          <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-sm font-medium text-navy">
            Ingresar
          </Link>
        </nav>
      )}
    </header>
  );
}
