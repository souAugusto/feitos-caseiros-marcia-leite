"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { CATEGORIES, categoryLabel, type CategorySlug } from "@/lib/categories";
import { refreshSite } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";

function ProductList() {
  const params = useSearchParams();
  const saved = params.get("salvo");
  const [products, setProducts] = useState<Product[] | null>(null);
  const [filter, setFilter] = useState<CategorySlug | "todos">("todos");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await createClient()
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) setError("Não foi possível carregar os produtos. Verifique a internet.");
    setProducts((data as Product[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (products ?? []).filter((p) => filter === "todos" || p.category === filter),
    [products, filter],
  );

  async function patch(p: Product, changes: Partial<Product>) {
    setBusy(p.id);
    const { data, error } = await createClient().from("products").update(changes).eq("id", p.id).select("id");
    setBusy(null);
    if (error || !data?.length) {
      setError(error ? "Não foi possível salvar. Tente de novo." : "Sua sessão expirou. Entre de novo.");
      return;
    }
    setProducts((list) => list?.map((x) => (x.id === p.id ? { ...x, ...changes } : x)) ?? null);
    refreshSite(p.slug);
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= visible.length) return;
    const reordered = [...visible];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const sb = createClient();
    setBusy(reordered[target].id);
    const updates = reordered
      .map((p, i) => ({ p, i }))
      .filter(({ p, i }) => p.sort_order !== i)
      .map(({ p, i }) => sb.from("products").update({ sort_order: i }).eq("id", p.id));
    const results = await Promise.all(updates);
    if (results.some((r) => r.error)) setError("Não foi possível reordenar. Tente de novo.");
    await load();
    setBusy(null);
    refreshSite();
  }

  async function remove(p: Product) {
    if (!window.confirm(`Excluir "${p.title}"? Essa ação não pode ser desfeita.`)) return;
    setBusy(p.id);
    const sb = createClient();
    const { data, error } = await sb.from("products").delete().eq("id", p.id).select("id");
    if (error || !data?.length) {
      setError(error ? "Não foi possível excluir. Tente de novo." : "Sua sessão expirou. Entre de novo.");
      setBusy(null);
      return;
    }
    if (p.image_path) await sb.storage.from("product-images").remove([p.image_path]);
    setProducts((list) => list?.filter((x) => x.id !== p.id) ?? null);
    setBusy(null);
    refreshSite(p.slug);
  }

  return (
    <AdminShell
      title="Meus produtos"
      action={<Link href="/admin/produtos/novo" className="btn btn-rosa d-none d-sm-inline-flex">➕ Novo produto</Link>}
    >
      {saved && <div role="status" className="alert alert-success fw-bold">✅ “{saved}” salvo! O site já foi atualizado.</div>}
      {error && <div role="alert" className="alert alert-danger fw-bold">{error}</div>}

      <div className="chips mb-4">
        {(["todos", ...CATEGORIES.map((c) => c.slug)] as const).map((c) => (
          <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c} className={`btn btn-chip ${filter === c ? "ativo" : ""}`}>
            {c === "todos" ? "Todos" : categoryLabel(c)} ({(products ?? []).filter((p) => c === "todos" || p.category === c).length})
          </button>
        ))}
      </div>

      {products === null ? (
        <p className="text-suave">Carregando…</p>
      ) : visible.length === 0 ? (
        <div className="bg-white borda-rosa rounded-4 text-center p-5">
          <p className="display-5 mb-0" aria-hidden="true">🎂</p>
          <p className="fs-5 fw-extra mt-3 mb-1">Nenhum produto aqui ainda</p>
          <p className="text-suave">Cadastre o primeiro com foto, nome e descrição.</p>
          <Link href="/admin/produtos/novo" className="btn btn-rosa">➕ Cadastrar produto</Link>
        </div>
      ) : (
        <ul className="list-unstyled d-grid gap-3">
          {visible.map((p, i) => (
            <li key={p.id} className={`d-flex align-items-center gap-3 bg-white borda-rosa rounded-4 p-2 p-sm-3 ${busy === p.id ? "opacity-50" : ""}`}>
              <div className="d-flex flex-column">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || !!busy} aria-label={`Subir ${p.title}`} className="btn btn-sm btn-link text-chocolate p-1">▲</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === visible.length - 1 || !!busy} aria-label={`Descer ${p.title}`} className="btn btn-sm btn-link text-chocolate p-1">▼</button>
              </div>
              <Link href={`/admin/produtos/${p.id}`} className="thumb">
                {p.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className="w-100 h-100 cover" style={p.active ? undefined : { filter: "grayscale(1)" }} />
                )}
              </Link>
              <div className="flex-grow-1" style={{ minWidth: 0 }}>
                <Link href={`/admin/produtos/${p.id}`} className="d-block line-clamp-2 fw-extra text-chocolate text-decoration-none lh-sm">{p.title}</Link>
                <p className="small fw-bold text-suave mb-2">{categoryLabel(p.category)} · {p.price || "Sob encomenda"}</p>
                <div className="d-flex flex-wrap gap-1">
                  <button type="button" onClick={() => patch(p, { active: !p.active })} className={`pill-toggle ${p.active ? "bg-success-subtle text-success-emphasis" : "bg-secondary-subtle text-secondary-emphasis"}`}>
                    {p.active ? "👁️ Visível" : "🙈 Oculto"}
                  </button>
                  <button type="button" onClick={() => patch(p, { featured: !p.featured })} className={`pill-toggle ${p.featured ? "bg-warning-subtle text-warning-emphasis" : "bg-secondary-subtle text-secondary-emphasis"}`}>
                    {p.featured ? "⭐ Destaque" : "☆ Destacar"}
                  </button>
                </div>
              </div>
              <div className="d-flex flex-column flex-sm-row gap-1">
                <Link href={`/admin/produtos/${p.id}`} className="btn btn-sm btn-link text-rosa-escuro text-decoration-none fw-bold">Editar</Link>
                <button type="button" onClick={() => remove(p)} className="btn btn-sm btn-link text-danger text-decoration-none fw-bold">Excluir</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}

export default function AdminPage() {
  return (
    <Suspense>
      <ProductList />
    </Suspense>
  );
}
