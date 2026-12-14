import Image from "next/image";
import { CATEGORIES } from "@/lib/categories";
import type { Product } from "@/lib/types";

export function ProductImage({
  product,
  sizes,
  priority = false,
}: {
  product: Pick<Product, "image_url" | "title" | "category">;
  sizes: string;
  priority?: boolean;
}) {
  if (product.image_url) {
    return <Image src={product.image_url} alt={product.title} fill sizes={sizes} priority={priority} className="cover" />;
  }
  const emoji = CATEGORIES.find((c) => c.slug === product.category)?.emoji ?? "🧁";
  return (
    <div className="confeitos bg-rosa-claro position-absolute top-0 start-0 w-100 h-100 d-grid" style={{ placeItems: "center" }} aria-hidden="true">
      <span style={{ fontSize: "3.5rem" }}>{emoji}</span>
    </div>
  );
}
