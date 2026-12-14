import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductGrid({ products, whatsapp }: { products: Product[]; whatsapp: string }) {
  return (
    <div className="row g-4">
      {products.map((p) => (
        <div key={p.id} className="col-sm-6 col-lg-4">
          <ProductCard product={p} whatsapp={whatsapp} />
        </div>
      ))}
    </div>
  );
}
