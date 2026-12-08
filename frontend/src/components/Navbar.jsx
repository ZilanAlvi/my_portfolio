import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { asset } from "../api.js";
import { CloseIcon, DownloadIcon, MenuIcon } from "./Icons.jsx";

const LINKS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export default function Navbar({ profile }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location]);

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="container nav__inner">
        <Link to="/" className="nav__brand" aria-label="Home">
          <span className="nav__logo">{profile?.initials ?? "SZ"}</span>
          <span className="nav__name">{profile?.short_name ?? ""}</span>
        </Link>

        <nav className={`nav__links ${open ? "is-open" : ""}`} aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.id} to={`/#${l.id}`} className="nav__link">
              {l.label}
            </Link>
          ))}
          {profile?.cv_url && (
            <a className="btn btn--primary btn--sm" href={asset(profile.cv_url)} target="_blank" rel="noreferrer">
              <DownloadIcon width={16} height={16} /> Résumé
            </a>
          )}
        </nav>

        <button
          className="nav__toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
    </header>
  );
}
