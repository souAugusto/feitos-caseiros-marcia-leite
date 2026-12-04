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
    <header className="sticky top-0 z-40 border-b border-rosa/10 bg-creme/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link href="/" aria-label="Início" onClick={() => setOpen(false)}>
          <Logo compact />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-bold md:flex" aria-label="Principal">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-chocolate/80 transition hover:text-rosa">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={whatsappLink} target="_blank" rel="noopener" className="btn-whats hidden px-4 py-2.5 text-sm sm:inline-flex">
            <WhatsAppIcon /> Encomendar
          </a>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full text-rosa-escuro hover:bg-rosa-claro md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-mobile" className="border-t border-rosa/10 bg-creme px-4 pb-5 md:hidden" aria-label="Menu">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block border-b border-rosa/10 py-3.5 text-lg font-bold text-chocolate"
            >
              {n.label}
            </Link>
          ))}
          <a href={whatsappLink} target="_blank" rel="noopener" className="btn-whats mt-4 w-full">
            <WhatsAppIcon /> Encomendar pelo WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
