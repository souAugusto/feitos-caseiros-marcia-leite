import Image from "next/image";
import { CATEGORIES } from "@/lib/categories";
import type { Product } from "@/lib/types";

export function ProductImage({
  product,
  sizes,
  priority = false,
  className = "",
}: {
  product: Pick<Product, "image_url" | "title" | "category">;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (product.image_url) {
    return (
      <Image
        src={product.image_url}
        alt={product.title}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }
  const emoji = CATEGORIES.find((c) => c.slug === product.category)?.emoji ?? "🧁";
  return (
    <div className="confeitos absolute inset-0 grid place-items-center bg-rosa-claro" aria-hidden="true">
      <span className="text-6xl">{emoji}</span>
    </div>
  );
}
