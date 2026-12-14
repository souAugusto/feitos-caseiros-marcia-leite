"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CATEGORIES, isCategory, type CategorySlug } from "@/lib/categories";
import type { Product } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductGrid } from "./ProductGrid";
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

  return (
    <div>
      <div className="barra-filtros py-3 mb-4">
        <div className="d-flex flex-column flex-md-row gap-3 align-items-md-center justify-content-between">
          <div className="chips" role="group" aria-label="Filtrar por categoria">
            <button type="button" className={`btn btn-chip ${!category ? "ativo" : ""}`} aria-pressed={!category} onClick={() => setCategory(null)}>
              Tudo <span className="opacity-75">({products.length})</span>
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                className={`btn btn-chip ${category === c.slug ? "ativo" : ""}`}
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
              >
                {c.emoji} {c.label} <span className="opacity-75">({counts.get(c.slug) ?? 0})</span>
              </button>
            ))}
          </div>
          <label className="position-relative d-block" style={{ minWidth: "16rem" }}>
            <span className="visually-hidden">Buscar no cardápio</span>
            <SearchIcon size={16} className="position-absolute top-50 translate-middle-y text-suave" style={{ left: "1rem" }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: brigadeiro, morango…"
              className="form-control rounded-pill ps-5"
            />
          </label>
        </div>
      </div>

      {filtered.length > 0 ? (
        <ProductGrid products={filtered} whatsapp={whatsapp} />
      ) : (
        <div className="bg-white borda-rosa rounded-4 text-center px-4 py-5">
          <p className="display-5 mb-0" aria-hidden="true">🧁</p>
          <p className="fs-5 fw-extra mt-3 mb-1">
            {products.length === 0 ? "O cardápio está sendo preparado!" : "Nada encontrado por aqui"}
          </p>
          <p className="text-suave mx-auto" style={{ maxWidth: "28rem" }}>
            Tudo é feito sob encomenda — se você não achou o que procura, me chama no WhatsApp que a gente combina.
          </p>
          <a href={buildWhatsAppLink(whatsapp)} target="_blank" rel="noopener" className="btn btn-whats mt-2">
            <WhatsAppIcon /> Falar com a Márcia
          </a>
        </div>
      )}
    </div>
  );
}
