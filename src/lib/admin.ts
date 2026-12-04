import { isCategory } from "./categories";

export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export type ProductFormValues = { title: string; category: string; description: string; price: string };
export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export function validateProductInput(v: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};
  const title = v.title.trim();
  if (title.length < 2) errors.title = "Informe o nome do produto.";
  else if (title.length > 120) errors.title = "O nome pode ter no máximo 120 caracteres.";
  if (!isCategory(v.category)) errors.category = "Escolha uma categoria.";
  if (v.description.length > 2000) errors.description = "A descrição pode ter no máximo 2000 caracteres.";
  if (v.price.trim().length > 60) errors.price = "O preço pode ter no máximo 60 caracteres.";
  return errors;
}
