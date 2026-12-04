"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CATEGORIES, isCategory, type CategorySlug } from "@/lib/categories";
import type { Product } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductCard } from "./ProductCard";
import { SearchIcon, WhatsAppIcon } from "./icons";

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function CatalogBrowser({ products, whatsapp }: { products: Product[]; whatsapp: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("categoria") ?? "";
  const category: CategorySlug | null = isCategory(raw) ? raw : null;
  const [query, setQuery] = useState("");

  const setCategory = (c: CategorySlug | null) => {
    const next = new URLSearchParams(params);
    if (c) next.set("categoria", c);
    else next.delete("categoria");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1));
    return m;
  }, [products]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!q || normalize(`${p.title} ${p.description}`).includes(q)),
    );
  }, [products, category, query]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-2 text-sm font-extrabold transition ${
      active ? "bg-rosa text-white shadow-doce" : "bg-white text-chocolate ring-1 ring-rosa/15 hover:ring-rosa/40"
    }`;

  return (
    <div>
      <div className="sticky top-[69px] z-30 -mx-4 mb-8 bg-creme/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="group" aria-label="Filtrar por categoria">
            <button type="button" className={chip(!category)} aria-pressed={!category} onClick={() => setCategory(null)}>
              Tudo <span className="opacity-70">({products.length})</span>
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={chip(category === c.slug)}
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
              >
                {c.emoji} {c.label} <span className="opacity-70">({counts.get(c.slug) ?? 0})</span>
              </button>
            ))}
          </div>
          <label className="relative block md:w-72">
            <span className="sr-only">Buscar no cardápio</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-chocolate-claro" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: brigadeiro, morango…"
              className="input rounded-full py-2.5 pl-10"
            />
          </label>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} whatsapp={whatsapp} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-rosa/10">
          <p className="text-5xl" aria-hidden="true">🧁</p>
          <p className="mt-4 text-xl font-extrabold">
            {products.length === 0 ? "O cardápio está sendo preparado!" : "Nada encontrado por aqui"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-chocolate-claro">
            Tudo é feito sob encomenda — se você não achou o que procura, me chama no WhatsApp que a gente combina.
          </p>
          <a href={buildWhatsAppLink(whatsapp)} target="_blank" rel="noopener" className="btn-whats mt-6">
            <WhatsAppIcon /> Falar com a Márcia
          </a>
        </div>
      )}
    </div>
  );
}
