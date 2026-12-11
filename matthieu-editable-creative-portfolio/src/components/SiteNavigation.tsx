import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";

export function SiteNavigation() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  const close = () => setOpen(false);
  return (
    <header ref={root} className="site-navigation print:hidden">
      <div className="site-navigation__inner">
        <a href="/" className="site-navigation__brand" onClick={close}>
          AIME WEDDING
        </a>
        <span className="site-navigation__tagline">
          VOTRE HISTOIRE, NOTRE SAVOIR-FAIRE
        </span>
        <button
          ref={trigger}
          type="button"
          className="site-navigation__toggle"
          aria-label={open ? "Fermer" : "Menu"}
          aria-expanded={open}
          aria-controls="site-navigation-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
        <nav
          aria-label="Navigation principale"
          hidden={!open}
          id="site-navigation-menu"
          className={`site-navigation__links ${open ? "is-open" : ""}`}
        >
          <p className="site-navigation__label">Menu</p>
          <div className="site-navigation__group">
            <a href="/" onClick={close}>
              Accueil
            </a>
            <a href="/#collections-mariage" onClick={close}>
              Collections
            </a>
            <a href="/#outils" onClick={close}>
              Outils & innovations
            </a>
            <a href="/#prestataires" onClick={close}>
              Prestataires
            </a>
            <a href="/#travaux" onClick={close}>
              Sur mesure
            </a>
          </div>
          <div className="site-navigation__secondary">
            <p className="site-navigation__label">Explorer</p>
            <Link to="/mariage" onClick={close}>
              Atelier mariage ↗
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
