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
      <div className="small fw-bold text-danger mt-1" role="alert">
        {errors[k]}
      </div>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="row g-4">
      <div className="col-md-4">
        <span className="form-label d-block">Foto</span>
        <label className="foto-upload">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Prévia da foto" className="position-absolute top-0 start-0 w-100 h-100 cover" />
          ) : (
            <span className="px-4 text-suave">
              <span className="d-block display-5" aria-hidden="true">📷</span>
              <span className="d-block fw-bold mt-2">Toque para escolher ou tirar uma foto</span>
            </span>
          )}
          {preview && (
            <span className="position-absolute bottom-0 start-0 end-0 m-3 bg-white rounded-pill py-2 small fw-bold text-rosa-escuro">
              Trocar foto
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            className="visually-hidden"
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
        <p className="small text-suave mt-2">Dica: foto com boa luz, de preferência de dia, perto da janela.</p>
      </div>

      <div className="col-md-8">
        <div className="bg-white borda-rosa rounded-4 p-4 d-grid gap-4">
          <div>
            <label htmlFor="title" className="form-label">Nome do produto *</label>
            <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="form-control" placeholder="Ex.: Bolo de Morango com Chantilly" maxLength={120} />
            {err("title")}
          </div>

          <fieldset>
            <legend className="form-label fs-6">Categoria *</legend>
            <div className="row g-2">
              {CATEGORIES.map((c) => (
                <div key={c.slug} className="col-6 col-sm-3">
                  <label className={`opcao-cat ${category === c.slug ? "ativo" : ""}`}>
                    <input type="radio" name="category" value={c.slug} checked={category === c.slug} onChange={() => setCategory(c.slug)} className="visually-hidden" />
                    <span aria-hidden="true">{c.emoji}</span> {c.label}
                  </label>
                </div>
              ))}
            </div>
            {err("category")}
          </fieldset>

          <div>
            <label htmlFor="description" className="form-label">Descrição</label>
            <textarea id="description" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} className="form-control" placeholder="Sabores, recheios, tamanhos, quantas pessoas serve…" maxLength={2000} />
            <div className="text-end small text-suave mt-1">{description.length}/2000</div>
            {err("description")}
          </div>

          <div>
            <label htmlFor="price" className="form-label">Preço (opcional)</label>
            <input id="price" value={price} onChange={(e) => setPrice(e.target.value)} className="form-control" placeholder="Ex.: R$ 90,00 o kg · vazio = “Sob encomenda”" maxLength={60} />
            {err("price")}
          </div>

          <div className="row g-3">
            <div className="col-sm-6">
              <div className="form-check form-switch bg-rosa-50 rounded-4 p-3 ps-5 h-100">
                <input id="featured" type="checkbox" role="switch" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="form-check-input" />
                <label htmlFor="featured" className="form-check-label">
                  <span className="d-block fw-bold">⭐ Destaque</span>
                  <span className="small text-suave">Aparece na página inicial</span>
                </label>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="form-check form-switch bg-rosa-50 rounded-4 p-3 ps-5 h-100">
                <input id="active" type="checkbox" role="switch" checked={active} onChange={(e) => setActive(e.target.checked)} className="form-check-input" />
                <label htmlFor="active" className="form-check-label">
                  <span className="d-block fw-bold">👁️ Visível no site</span>
                  <span className="small text-suave">Desmarque para esconder</span>
                </label>
              </div>
            </div>
          </div>

          {errors.form && <div role="alert" className="alert alert-danger small fw-bold mb-0">{errors.form}</div>}

          <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-3">
            <button type="button" onClick={() => router.push("/admin")} className="btn btn-contorno" disabled={saving}>Cancelar</button>
            <button type="submit" className="btn btn-rosa px-5" disabled={saving}>
              {saving ? "Salvando…" : product ? "Salvar alterações" : "Cadastrar produto"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
