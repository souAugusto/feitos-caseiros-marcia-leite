"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { validateProductInput, type ProductFormErrors } from "@/lib/admin";
import { CATEGORIES, type CategorySlug } from "@/lib/categories";
import { compressImage } from "@/lib/image";
import { refreshSite } from "@/lib/revalidate";
import { uniqueSlug } from "@/lib/slug";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";

const BUCKET = "product-images";

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [title, setTitle] = useState(product?.title ?? "");
  const [category, setCategory] = useState<string>(product?.category ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product?.price ?? "");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [active, setActive] = useState(product?.active ?? true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(product?.image_url ?? null);
  const [errors, setErrors] = useState<ProductFormErrors & { image?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateProductInput({ title, category, description, price });
    if (!file && !product?.image_url) Object.assign(v, { image: "Adicione uma foto do produto." });
    setErrors(v);
    if (Object.keys(v).length) return;

    setSaving(true);
    const sb = createClient();
    let uploadedPath: string | null = null;
    try {
      let image_url = product?.image_url ?? null;
      let image_path = product?.image_path ?? null;
      if (file) {
        const blob = await compressImage(file);
        const ext = blob.type === "image/webp" ? "webp" : "jpg";
        uploadedPath = `products/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await sb.storage.from(BUCKET).upload(uploadedPath, blob, {
          contentType: blob.type,
          cacheControl: "31536000",
        });
        if (upErr) throw new Error("Não foi possível enviar a foto. Verifique a internet e tente de novo.");
        image_url = sb.storage.from(BUCKET).getPublicUrl(uploadedPath).data.publicUrl;
        image_path = uploadedPath;
      }

      const row = {
        title: title.trim(),
        category: category as CategorySlug,
        description: description.trim(),
        price: price.trim() || null,
        featured,
        active,
        image_url,
        image_path,
      };

      let slug = product?.slug;
      if (product) {
        const { data, error } = await sb.from("products").update(row).eq("id", product.id).select("id");
        if (error) throw new Error("Não foi possível salvar as alterações.");
        if (!data?.length) throw new Error("Sua sessão expirou. Entre de novo.");
        if (file && product.image_path) await sb.storage.from(BUCKET).remove([product.image_path]);
      } else {
        slug = uniqueSlug(row.title);
        const { error } = await sb.from("products").insert({ ...row, slug, sort_order: 0 });
        if (error) throw new Error("Não foi possível cadastrar o produto.");
      }

      await refreshSite(slug);
      router.push(`/admin?salvo=${encodeURIComponent(row.title)}`);
      router.refresh();
    } catch (err) {
      if (uploadedPath) await sb.storage.from(BUCKET).remove([uploadedPath]);
      setErrors({ form: err instanceof Error ? err.message : "Algo deu errado. Tente de novo." });
      setSaving(false);
    }
  }

  const err = (k: keyof typeof errors) =>
    errors[k] ? (
      <p className="mt-1.5 text-sm font-bold text-red-700" role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} className="grid gap-6 md:grid-cols-[320px_1fr]" noValidate>
      <div>
        <span className="label">Foto</span>
        <label className="group relative grid aspect-[4/5] cursor-pointer place-items-center overflow-hidden rounded-3xl border-2 border-dashed border-rosa/30 bg-white text-center transition hover:border-rosa">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Prévia da foto" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span className="px-6 text-chocolate-claro">
              <span className="block text-5xl" aria-hidden="true">📷</span>
              <span className="mt-3 block font-bold">Toque para escolher ou tirar uma foto</span>
            </span>
          )}
          {preview && (
            <span className="absolute inset-x-3 bottom-3 rounded-full bg-white/90 py-2 text-sm font-bold text-rosa-escuro backdrop-blur">
              Trocar foto
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                setErrors((x) => ({ ...x, image: undefined }));
              }
            }}
          />
        </label>
        {err("image")}
        <p className="mt-2 text-xs text-chocolate-claro">Dica: foto com boa luz, de preferência de dia, perto da janela.</p>
      </div>

      <div className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-rosa/10 sm:p-7">
        <div>
          <label htmlFor="title" className="label">Nome do produto *</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="Ex.: Bolo de Morango com Chantilly" maxLength={120} />
          {err("title")}
        </div>

        <fieldset>
          <legend className="label">Categoria *</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <label
                key={c.slug}
                className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 font-bold transition ${
                  category === c.slug ? "border-rosa bg-rosa-50 text-rosa-escuro" : "border-rosa/15 hover:border-rosa/40"
                }`}
              >
                <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} className="sr-only" />
                <span aria-hidden="true">{c.emoji}</span> {c.label}
              </label>
            ))}
          </div>
          {err("category")}
        </fieldset>

        <div>
          <label htmlFor="description" className="label">Descrição</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input"
            placeholder="Sabores, recheios, tamanhos, quantas pessoas serve…"
            maxLength={2000}
          />
          <p className="mt-1 text-right text-xs text-chocolate-claro">{description.length}/2000</p>
          {err("description")}
        </div>

        <div>
          <label htmlFor="price" className="label">Preço (opcional)</label>
          <input id="price" value={price} onChange={(e) => setPrice(e.target.value)} className="input" placeholder="Ex.: R$ 90,00 o kg · A partir de R$ 3,00 · deixe vazio = “Sob encomenda”" maxLength={60} />
          {err("price")}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-rosa-50 px-4 py-3">
            <span>
              <span className="block font-bold">⭐ Destaque</span>
              <span className="text-xs text-chocolate-claro">Aparece na página inicial</span>
            </span>
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-6 w-6 accent-rosa" />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-rosa-50 px-4 py-3">
            <span>
              <span className="block font-bold">👁️ Visível no site</span>
              <span className="text-xs text-chocolate-claro">Desmarque para esconder</span>
            </span>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-6 w-6 accent-rosa" />
          </label>
        </div>

        {errors.form && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{errors.form}</p>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => router.push("/admin")} className="btn-outline" disabled={saving}>
            Cancelar
          </button>
          <button type="submit" className="btn-rosa px-8" disabled={saving}>
            {saving ? "Salvando…" : product ? "Salvar alterações" : "Cadastrar produto"}
          </button>
        </div>
      </div>
    </form>
  );
}
