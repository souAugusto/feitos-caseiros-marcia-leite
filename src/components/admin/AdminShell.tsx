"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LogoBadge } from "@/components/Logo";

const LINKS = [
  { href: "/admin", label: "Produtos", icon: "🧁" },
  { href: "/admin/produtos/novo", label: "Novo", icon: "➕" },
  { href: "/admin/configuracoes", label: "Ajustes", icon: "⚙️" },
];

export function AdminShell({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-wrap">
      <header className="sticky-top bg-white border-bottom">
        <div className="container d-flex align-items-center justify-content-between gap-3 py-2" style={{ maxWidth: 1000 }}>
          <Link href="/admin" className="d-flex align-items-center gap-2 text-decoration-none">
            <LogoBadge size={38} />
            <span className="font-script fs-4 text-rosa">Painel da Márcia</span>
          </Link>
          <nav className="d-none d-md-flex align-items-center gap-1" aria-label="Painel">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={`btn btn-sm ${pathname === l.href ? "btn-rosa" : "btn-link text-chocolate text-decoration-none"}`}>
                {l.label}
              </Link>
            ))}
            <Link href="/" target="_blank" className="btn btn-sm btn-link text-chocolate text-decoration-none">Ver site ↗</Link>
            <button type="button" onClick={logout} className="btn btn-sm btn-link text-suave text-decoration-none">Sair</button>
          </nav>
          <button type="button" onClick={logout} className="btn btn-sm btn-link text-suave text-decoration-none d-md-none">Sair</button>
        </div>
      </header>

      <main className="container py-4" style={{ maxWidth: 1000, paddingBottom: "6rem" }}>
        <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
          <h1 className="h3 mb-0">{title}</h1>
          {action}
        </div>
        {children}
      </main>

      <nav className="admin-bottom-nav d-flex d-md-none" aria-label="Painel">
        {[...LINKS, { href: "/", label: "Site", icon: "🌐" }].map((l) => (
          <Link key={l.href} href={l.href} target={l.href === "/" ? "_blank" : undefined} className={pathname === l.href ? "ativo" : ""}>
            <span className="d-block fs-5" aria-hidden="true">{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
