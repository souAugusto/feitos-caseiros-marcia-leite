"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "./Logo";
import { WhatsAppIcon } from "./icons";

const NAV = [
  { href: "/#categorias", label: "Categorias" },
  { href: "/cardapio", label: "Cardápio" },
  { href: "/#como-encomendar", label: "Como encomendar" },
  { href: "/#sobre", label: "Sobre a Márcia" },
];

export function Header({ whatsappLink }: { whatsappLink: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header sticky-top">
      <div className="container d-flex align-items-center justify-content-between gap-3 py-2">
        <Link href="/" aria-label="Início" onClick={() => setOpen(false)} className="text-decoration-none">
          <Logo compact />
        </Link>
        <nav className="d-none d-md-flex align-items-center gap-4" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link-doce">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="d-flex align-items-center gap-2">
          <a href={whatsappLink} target="_blank" rel="noopener" className="btn btn-whats btn-sm d-none d-sm-inline-flex">
            <WhatsAppIcon /> Encomendar
          </a>
          <button
            type="button"
            className="btn btn-link text-rosa-escuro d-md-none p-2"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" className="d-md-none container pb-4" aria-label="Menu">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="d-block py-3 border-bottom fs-5 fw-extra text-chocolate text-decoration-none">
              {n.label}
            </Link>
          ))}
          <a href={whatsappLink} target="_blank" rel="noopener" className="btn btn-whats w-100 mt-3">
            <WhatsAppIcon /> Encomendar pelo WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
