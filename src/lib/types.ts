import type { CategorySlug } from "./categories";

export type Product = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: CategorySlug;
  price: string | null;
  image_url: string | null;
  image_path: string | null;
  featured: boolean;
  active: boolean;
  sort_order: number;
  created_at: string;
};

export type Settings = {
  id: 1;
  whatsapp: string;
  instagram: string;
  about: string;
  city: string;
};

export type ProductInput = Omit<Product, "id" | "created_at">;
