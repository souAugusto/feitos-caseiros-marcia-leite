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
      action={
        <Link href="/admin/produtos/novo" className="btn-rosa hidden sm:inline-flex">
          ➕ Novo produto
        </Link>
      }
    >
      {saved && (
        <p role="status" className="mb-5 rounded-2xl bg-green-50 px-4 py-3 font-bold text-green-800">
          ✅ “{saved}” salvo! O site já foi atualizado.
        </p>
      )}
      {error && (
        <p role="alert" className="mb-5 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-700">
          {error}
        </p>
      )}

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
        {(["todos", ...CATEGORIES.map((c) => c.slug)] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(c)}
            aria-pressed={filter === c}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
              filter === c ? "bg-rosa text-white" : "bg-white ring-1 ring-rosa/15"
            }`}
          >
            {c === "todos" ? "Todos" : categoryLabel(c)} ({(products ?? []).filter((p) => c === "todos" || p.category === c).length})
          </button>
        ))}
      </div>

      {products === null ? (
        <p className="text-chocolate-claro">Carregando…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-rosa/10">
          <p className="text-5xl" aria-hidden="true">🎂</p>
          <p className="mt-3 text-lg font-extrabold">Nenhum produto aqui ainda</p>
          <p className="mt-1 text-chocolate-claro">Cadastre o primeiro com foto, nome e descrição.</p>
          <Link href="/admin/produtos/novo" className="btn-rosa mt-6">➕ Cadastrar produto</Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((p, i) => (
            <li
              key={p.id}
              className={`flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-rosa/10 transition ${busy === p.id ? "opacity-60" : ""} ${p.active ? "" : "bg-white/60"}`}
            >
              <div className="flex flex-col">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || !!busy} aria-label={`Subir ${p.title}`} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-rosa-50 disabled:opacity-25">▲</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === visible.length - 1 || !!busy} aria-label={`Descer ${p.title}`} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-rosa-50 disabled:opacity-25">▼</button>
              </div>
              <Link href={`/admin/produtos/${p.id}`} className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-rosa-claro">
                {p.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image_url} alt="" className={`h-full w-full object-cover ${p.active ? "" : "grayscale"}`} />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/produtos/${p.id}`} className="line-clamp-2 block leading-snug font-extrabold hover:text-rosa">
                  {p.title}
                </Link>
                <p className="text-xs font-bold text-chocolate-claro">
                  {categoryLabel(p.category)} · {p.price || "Sob encomenda"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => patch(p, { active: !p.active })}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                  >
                    {p.active ? "👁️ Visível" : "🙈 Oculto"}
                  </button>
                  <button
                    type="button"
                    onClick={() => patch(p, { featured: !p.featured })}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.featured ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-600"}`}
                  >
                    {p.featured ? "⭐ Destaque" : "☆ Destacar"}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1 sm:flex-row">
                <Link href={`/admin/produtos/${p.id}`} className="rounded-xl px-3 py-2 text-sm font-bold text-rosa-escuro hover:bg-rosa-50">
                  Editar
                </Link>
                <button type="button" onClick={() => remove(p)} className="rounded-xl px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50">
                  Excluir
                </button>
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
