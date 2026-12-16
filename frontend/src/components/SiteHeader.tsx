import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Languages, LogOut, Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { getAuthErrorMessage } from "../features/auth/api/authApi";
import { useAuth } from "../features/auth/context/AuthContext";

type SiteHeaderProps = {
  variant?: "landing" | "flow";
};

const navigation = [
  ["inicio", "Inicio"],
  ["servicios", "Servicios"],
  ["como-funciona", "Cómo funciona"],
  ["planes-profesionales", "Soy profesional"],
] as const;

export function SiteHeader({ variant = "landing" }: SiteHeaderProps) {
  const isLanding = variant === "landing";
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const isTransparent = isLanding && !isScrolled;
  const textClass = isTransparent ? "text-white" : "text-navy";
  const headerClass = `${isLanding ? "fixed" : "sticky"} inset-x-0 top-0 z-30 isolate transition-all duration-500 ease-in-out ${isTransparent ? "bg-transparent text-white" : "navbar-glass text-navy"}`;
  const iconButtonClass = isTransparent
    ? "bg-white/15 text-white hover:bg-white/25"
    : "bg-surface-container text-navy hover:bg-outline";
  const accountMenuLinkClass = "block w-full rounded-lg px-4 py-2.5 text-left text-sm text-on-surface transition hover:bg-surface";

  useEffect(() => {
    if (!isLanding) return;

    function handleScroll() {
      setIsScrolled(window.scrollY > 20);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLanding]);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsAccountMenuOpen(false);
    setLogoutError("");
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash) return;

    const sectionId = decodeURIComponent(location.hash.slice(1));
    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.pathname, location.hash]);

  function toggleTheme() {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    document.documentElement.classList.toggle("dark", nextIsDark);
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
      setIsAccountMenuOpen(false);
      setIsMenuOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(getAuthErrorMessage(error));
    } finally {
      setIsLoggingOut(false);
    }
  }

  function closeMenus() {
    setIsMenuOpen(false);
    setIsAccountMenuOpen(false);
  }

  return (
    <>
      <header className={headerClass}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 md:px-8">
        <Link
          to="/"
          onClick={closeMenus}
          className={`rounded font-display text-xl font-bold tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-2xl ${textClass}`}
          aria-label="Arreglao, ir al inicio"
        >
          Arreglao
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-8 md:flex">
          {navigation.map(([id, label]) => (
            <Link
              key={id}
              to={isLanding ? `#${id}` : `/#${id}`}
              className={`text-sm font-medium hover:underline ${textClass}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {!isLoading && !user && location.pathname !== "/login" && location.pathname !== "/registro" && (
            <Link to="/login" className="inline-flex items-center justify-center rounded-xl bg-primary px-2.5 py-2 text-xs font-bold text-[#0b0f14] hover:bg-primary-hover sm:px-4 sm:py-2.5 sm:text-sm md:px-5">
              Ingresar
            </Link>
          )}

          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold sm:gap-1.5 sm:px-2.5 ${isTransparent ? "bg-white/15 text-white" : "bg-surface-container text-navy"}`} aria-label="Idioma: español">
            <Languages aria-hidden="true" className="h-4 w-4 stroke-[1.6]" />
            ES
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Activar modo claro" : "Activar modo oscuro"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${iconButtonClass}`}
          >
            {isDark ? <Sun aria-hidden="true" className="h-4 w-4" /> : <Moon aria-hidden="true" className="h-4 w-4" />}
          </button>
          {!isLoading && user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsAccountMenuOpen((open) => !open)}
                aria-expanded={isAccountMenuOpen}
                aria-haspopup="menu"
                aria-label="Abrir menú de perfil"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition ${isTransparent ? "bg-white/15 text-white hover:bg-white/25" : "bg-surface-container text-navy hover:bg-outline"}`}
              >
                <UserRound aria-hidden="true" className="h-4 w-4" />
              </button>
              {isAccountMenuOpen && (
                <div role="menu" className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-outline-subtle bg-white p-2 shadow-xl">
                  <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    {user.role === "PROFESSIONAL" ? "Profesional" : "Cliente"}
                  </p>
                  <Link role="menuitem" to="/mi-perfil" onClick={closeMenus} className={accountMenuLinkClass}>
                    Mi perfil
                  </Link>
                  {user.role === "PROFESSIONAL" && (
                    <Link role="menuitem" to="/perfil-profesional" onClick={closeMenus} className={accountMenuLinkClass}>
                      Completar perfil profesional
                    </Link>
                  )}
                  <button
                    role="menuitem"
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className={`${accountMenuLinkClass} inline-flex items-center gap-2 text-red-700 disabled:opacity-60`}
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4" />
                    {isLoggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {logoutError && (
        <p className="absolute right-4 top-full mt-2 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-800 shadow-lg" role="alert">
          {logoutError}
        </p>
      )}
      </header>

      {isMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          className="fixed inset-0 z-40 bg-transparent md:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <div className="fixed right-5 z-50 md:hidden" style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
        {isMenuOpen && (
          <nav aria-label="Navegación móvil" className="mobile-menu-rise absolute bottom-full right-0 mb-3 flex w-72 max-w-[calc(100vw-2.5rem)] flex-col gap-1 rounded-2xl border border-outline-subtle bg-white/95 p-3 text-navy shadow-2xl backdrop-blur-xl">
            {navigation.map(([id, label]) => (
              <Link key={id} to={isLanding ? `#${id}` : `/#${id}`} onClick={closeMenus} className="rounded-xl px-4 py-3 text-sm font-semibold transition hover:bg-surface">
                {label}
              </Link>
            ))}
          </nav>
        )}

        <button
          type="button"
          onClick={() => {
            setIsMenuOpen((open) => !open);
            setIsAccountMenuOpen(false);
          }}
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú de navegación"}
          aria-expanded={isMenuOpen}
          className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-navy shadow-xl ring-1 ring-black/10 transition hover:scale-105 hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy active:scale-95"
        >
          {isMenuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
        </button>
      </div>
    </>
  );
}
