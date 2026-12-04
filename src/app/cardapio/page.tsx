import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts, getSettings } from "@/lib/data";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Cardápio",
  description: "Bolos, tortas, doces e salgados caseiros da Márcia Leite. Escolha e encomende pelo WhatsApp.",
  alternates: { canonical: "/cardapio" },
};

export default async function CardapioPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="mb-8 text-center">
        <p className="titulo-script text-4xl">Cardápio</p>
        <h1 className="mt-2 text-3xl font-black sm:text-5xl">O que vai ser hoje?</h1>
        <p className="mx-auto mt-3 max-w-xl text-chocolate-claro">
          Tudo feito sob encomenda. Toque em <strong className="text-whats-escuro">Encomendar</strong> e a mensagem já vai
          pronta para o WhatsApp da Márcia.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} whatsapp={settings.whatsapp} />
            ))}
          </div>
        }
      >
        <CatalogBrowser products={products} whatsapp={settings.whatsapp} />
      </Suspense>
    </div>
  );
}
