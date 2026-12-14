import Link from "next/link";
import { categoryLabel } from "@/lib/categories";
import type { Product } from "@/lib/types";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductImage } from "./ProductImage";
import { WhatsAppIcon } from "./icons";

export function ProductCard({ product, whatsapp }: { product: Product; whatsapp: string }) {
  return (
    <article className="card card-produto h-100 bg-white">
      <Link href={`/produto/${product.slug}`} className="foto">
        <ProductImage product={product} sizes="(min-width: 992px) 33vw, (min-width: 576px) 50vw, 100vw" />
        <span className="selo selo-cat">{categoryLabel(product.category)}</span>
        {product.featured && <span className="selo selo-dest">★ Destaque</span>}
      </Link>
      <div className="card-body d-flex flex-column p-4">
        <h3 className="h5 fw-extra mb-1">
          <Link href={`/produto/${product.slug}`} className="text-chocolate text-decoration-none">
            {product.title}
          </Link>
        </h3>
        {product.description && <p className="small text-suave line-clamp-2 mb-0">{product.description}</p>}
        <p className="small fw-extra text-rosa-escuro mt-2 mb-3">{product.price || "Sob encomenda"}</p>
        <a href={buildWhatsAppLink(whatsapp, product.title)} target="_blank" rel="noopener" className="btn btn-whats btn-sm w-100 mt-auto">
          <WhatsAppIcon size={16} /> Encomendar
        </a>
      </div>
    </article>
  );
}
