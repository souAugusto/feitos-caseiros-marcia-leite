import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/data";
import { siteUrl } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const products = await getProducts();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/cardapio`, changeFrequency: "weekly", priority: 0.9 },
    ...products.map((p) => ({ url: `${base}/produto/${p.slug}`, lastModified: p.created_at, priority: 0.7 })),
  ];
}
