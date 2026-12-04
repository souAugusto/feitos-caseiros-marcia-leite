import { toJsonLd } from "@/lib/jsonld";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/categories";
import { getProductBySlug, getProducts, getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { WhatsAppIcon } from "@/components/icons";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Produto não encontrado" };
  const description = p.description?.slice(0, 155) || `${p.title} — ${categoryLabel(p.category)} caseiro da Márcia Leite em Parobé/RS.`;
  return {
    title: p.title,
    description,
    alternates: { canonical: `/produto/${p.slug}` },
    openGraph: { title: p.title, description, images: p.image_url ? [{ url: p.image_url }] : undefined },
  };
}

export default async function ProdutoPage({ params }: Props) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!product) notFound();

  const related = (await getProducts({ category: product.category })).filter((p) => p.id !== product.id).slice(0, 3);
  const link = buildWhatsAppLink(settings.whatsapp, product.title);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.image_url ?? undefined,
    category: categoryLabel(product.category),
    url: `${siteUrl()}/produto/${product.slug}`,
    brand: { "@type": "Brand", name: "Feitos Caseiros da Márcia Leite" },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <nav aria-label="Navegação" className="mb-6 text-sm font-bold text-chocolate-claro">
        <Link href="/" className="hover:text-rosa">Início</Link>
        <span className="mx-2">/</span>
        <Link href={`/cardapio?categoria=${product.category}`} className="hover:text-rosa">
          {categoryLabel(product.category)}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-chocolate">{product.title}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-rosa-claro shadow-doce">
          <ProductImage product={product} sizes="(min-width: 768px) 50vw, 100vw" priority />
        </div>
        <div className="md:py-6">
          <span className="rounded-full bg-rosa-claro px-3 py-1 text-xs font-extrabold text-rosa-escuro uppercase">
            {categoryLabel(product.category)}
          </span>
          <h1 className="mt-4 text-4xl leading-tight font-black sm:text-5xl">{product.title}</h1>
          <p className="mt-4 text-2xl font-black text-rosa">{product.price || "Sob encomenda"}</p>
          {product.description && (
            <p className="mt-6 text-lg leading-relaxed whitespace-pre-line text-chocolate-claro">{product.description}</p>
          )}
          <a href={link} target="_blank" rel="noopener" className="btn-whats mt-8 w-full py-4 text-lg sm:w-auto sm:px-10">
            <WhatsAppIcon className="h-6 w-6" /> Encomendar pelo WhatsApp
          </a>
          <p className="mt-3 text-sm text-chocolate-claro">
            A mensagem já vai com o nome do produto. Combine tamanho, sabor, data e retirada direto com a Márcia.
          </p>
          <ul className="mt-8 grid gap-3 rounded-2xl bg-white p-5 text-sm ring-1 ring-rosa/10">
            <li>💗 Receita caseira, feita à mão</li>
            <li>📅 Encomende com antecedência para garantir a data</li>
            <li>🎨 Tema, cores e tamanho podem ser personalizados</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="text-2xl font-black">Você também pode gostar</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} whatsapp={settings.whatsapp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
