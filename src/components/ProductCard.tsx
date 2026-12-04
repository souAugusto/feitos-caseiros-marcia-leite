import Link from "next/link";
import { categoryLabel } from "@/lib/categories";
import type { Product } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductImage } from "./ProductImage";
import { WhatsAppIcon } from "./icons";

export function ProductCard({ product, whatsapp }: { product: Product; whatsapp: string }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-rosa/10 transition hover:-translate-y-1 hover:shadow-doce">
      <Link href={`/produto/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-rosa-claro">
        <ProductImage
          product={product}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="transition duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-rosa-escuro backdrop-blur">
          {categoryLabel(product.category)}
        </span>
        {product.featured && (
          <span className="absolute top-3 right-3 rounded-full bg-rosa px-3 py-1 text-xs font-extrabold text-white">
            ★ Destaque
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg leading-snug font-extrabold">
          <Link href={`/produto/${product.slug}`} className="hover:text-rosa">
            {product.title}
          </Link>
        </h3>
        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-chocolate-claro">{product.description}</p>
        )}
        <p className="mt-3 text-sm font-extrabold text-rosa-escuro">{product.price || "Sob encomenda"}</p>
        <a
          href={buildWhatsAppLink(whatsapp, product.title)}
          target="_blank"
          rel="noopener"
          className="btn-whats mt-4 w-full py-2.5 text-sm"
        >
          <WhatsAppIcon className="h-4 w-4" /> Encomendar
        </a>
      </div>
    </article>
  );
}
