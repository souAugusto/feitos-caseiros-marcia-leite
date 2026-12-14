import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts, getSettings } from "@/lib/data";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ProductGrid } from "@/components/ProductGrid";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Cardápio",
  description: "Bolos, tortas, doces e salgados caseiros da Márcia Leite. Escolha e encomende pelo WhatsApp.",
  alternates: { canonical: "/cardapio" },
};

export default async function CardapioPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <div className="container py-5">
      <header className="text-center mb-4">
        <p className="titulo-script fs-1 mb-1">Cardápio</p>
        <h1 className="display-5">O que vai ser hoje?</h1>
        <p className="text-suave mx-auto mt-3" style={{ maxWidth: "34rem" }}>
          Tudo feito sob encomenda. Toque em <strong style={{ color: "var(--whats-escuro)" }}>Encomendar</strong> e a
          mensagem já vai pronta para o WhatsApp da Márcia.
        </p>
      </header>
      <Suspense fallback={<ProductGrid products={products} whatsapp={settings.whatsapp} />}>
        <CatalogBrowser products={products} whatsapp={settings.whatsapp} />
      </Suspense>
    </div>
  );
}
