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
    <div className="pb-24 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-rosa/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2">
            <LogoBadge size={38} />
            <span className="font-script text-2xl font-bold text-rosa">Painel da Márcia</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Painel">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-2 text-sm font-bold ${pathname === l.href ? "bg-rosa text-white" : "hover:bg-rosa-50"}`}
              >
                {l.label}
              </Link>
            ))}
            <Link href="/" target="_blank" className="rounded-full px-4 py-2 text-sm font-bold hover:bg-rosa-50">
              Ver site ↗
            </Link>
            <button type="button" onClick={logout} className="rounded-full px-4 py-2 text-sm font-bold text-chocolate-claro hover:bg-rosa-50">
              Sair
            </button>
          </nav>
          <button type="button" onClick={logout} className="rounded-full px-3 py-2 text-sm font-bold text-chocolate-claro md:hidden">
            Sair
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
          {action}
        </div>
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-rosa/10 bg-white md:hidden" aria-label="Painel">
        {[...LINKS, { href: "/", label: "Site", icon: "🌐" }].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            target={l.href === "/" ? "_blank" : undefined}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-bold ${pathname === l.href ? "text-rosa" : "text-chocolate-claro"}`}
          >
            <span className="text-xl" aria-hidden="true">{l.icon}</span>
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
