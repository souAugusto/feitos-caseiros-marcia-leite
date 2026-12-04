import { createClient as createSupabase } from "@supabase/supabase-js";
import type { CategorySlug } from "./categories";
import type { Product, Settings } from "./types";
import { supabaseEnv } from "./supabase/env";
import { DEFAULT_WHATSAPP } from "./whatsapp";

export const DEFAULT_SETTINGS: Settings = {
  id: 1,
  whatsapp: DEFAULT_WHATSAPP,
  instagram: "feitos_caseiros_marcia_leite",
  about:
    "Sou a Márcia, confeiteira e boleira em Parobé/RS. Cada bolo, torta, docinho e salgado sai da minha cozinha feito à mão, com receita caseira e muito carinho — do jeitinho que eu faria para a minha família.",
  city: "Parobé - RS",
};

/** Cliente anônimo, sem cookies: serve para leitura pública e páginas estáticas/ISR. */
function publicClient() {
  const env = supabaseEnv();
  if (!env) return null;
  return createSupabase(env.url, env.key, { auth: { persistSession: false } });
}

export async function getProducts(opts: { category?: CategorySlug; featured?: boolean } = {}): Promise<Product[]> {
  const sb = publicClient();
  if (!sb) return [];
  try {
    let q = sb
      .from("products")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (opts.category) q = q.eq("category", opts.category);
    if (opts.featured) q = q.eq("featured", true);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as Product[];
  } catch (e) {
    console.error("[getProducts]", e);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const sb = publicClient();
  if (!sb) return null;
  try {
    const { data, error } = await sb.from("products").select("*").eq("slug", slug).eq("active", true).maybeSingle();
    if (error) throw error;
    return (data as Product) ?? null;
  } catch (e) {
    console.error("[getProductBySlug]", e);
    return null;
  }
}

export async function getSettings(): Promise<Settings> {
  const sb = publicClient();
  if (!sb) return DEFAULT_SETTINGS;
  try {
    const { data, error } = await sb.from("settings").select("*").eq("id", 1).maybeSingle();
    if (error) throw error;
    if (!data) return DEFAULT_SETTINGS;
    const s = data as Settings;
    return {
      ...DEFAULT_SETTINGS,
      ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null && v !== "")),
    } as Settings;
  } catch (e) {
    console.error("[getSettings]", e);
    return DEFAULT_SETTINGS;
  }
}
