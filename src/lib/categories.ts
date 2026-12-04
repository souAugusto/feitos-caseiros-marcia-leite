export type CategorySlug = "bolos" | "tortas" | "doces" | "salgados";

export type Category = {
  slug: CategorySlug;
  label: string;
  emoji: string;
  description: string;
};

export const CATEGORIES: Category[] = [
  { slug: "bolos", label: "Bolos", emoji: "🎂", description: "Bolos de aniversário, temáticos e caseiros, decorados com carinho." },
  { slug: "tortas", label: "Tortas", emoji: "🥧", description: "Tortas doces e geladas para deixar qualquer mesa mais gostosa." },
  { slug: "doces", label: "Doces", emoji: "🍬", description: "Brigadeiros, beijinhos, cupcakes e docinhos para festas." },
  { slug: "salgados", label: "Salgados", emoji: "🥟", description: "Coxinhas, risoles, enroladinhos e salgados fritos ou assados." },
];

export function isCategory(s: string): s is CategorySlug {
  return CATEGORIES.some((c) => c.slug === s);
}

export function categoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}
