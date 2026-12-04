"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductForm } from "@/components/admin/ProductForm";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";

export default function EditarProdutoPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);

  useEffect(() => {
    createClient()
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => setProduct((data as Product) ?? null));
  }, [id]);

  return (
    <AdminShell title="Editar produto">
      {product === undefined && <p className="text-chocolate-claro">Carregando…</p>}
      {product === null && (
        <p>
          Produto não encontrado. <Link href="/admin" className="font-bold text-rosa underline">Voltar</Link>
        </p>
      )}
      {product && <ProductForm product={product} />}
    </AdminShell>
  );
}
