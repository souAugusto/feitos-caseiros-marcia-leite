import { toJsonLd } from "@/lib/jsonld";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/categories";
import { getProductBySlug, getProducts, getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductGrid } from "@/components/ProductGrid";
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
    <div className="container py-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb small fw-bold">
          <li className="breadcrumb-item"><Link href="/">Início</Link></li>
          <li className="breadcrumb-item">
            <Link href={`/cardapio?categoria=${product.category}`}>{categoryLabel(product.category)}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">{product.title}</li>
        </ol>
      </nav>

      <div className="row g-5">
        <div className="col-md-6">
          <div className="position-relative overflow-hidden rounded-4xl shadow-doce bg-rosa-claro" style={{ aspectRatio: "4/5" }}>
            <ProductImage product={product} sizes="(min-width: 768px) 50vw, 100vw" priority />
          </div>
        </div>
        <div className="col-md-6 py-md-4">
          <span className="badge rounded-pill bg-rosa-claro text-rosa-escuro text-uppercase px-3 py-2">
            {categoryLabel(product.category)}
          </span>
          <h1 className="display-5 mt-3">{product.title}</h1>
          <p className="fs-3 fw-black text-rosa">{product.price || "Sob encomenda"}</p>
          {product.description && (
            <p className="lead text-suave mt-4" style={{ whiteSpace: "pre-line" }}>{product.description}</p>
          )}
          <a href={link} target="_blank" rel="noopener" className="btn btn-whats btn-lg mt-3 px-5">
            <WhatsAppIcon size={24} /> Encomendar pelo WhatsApp
          </a>
          <p className="small text-suave mt-3">
            A mensagem já vai com o nome do produto. Combine tamanho, sabor, data e retirada direto com a Márcia.
          </p>
          <ul className="list-unstyled bg-white borda-rosa rounded-4 p-4 small d-grid gap-2 mt-4">
            <li>💗 Receita caseira, feita à mão</li>
            <li>📅 Encomende com antecedência para garantir a data</li>
            <li>🎨 Tema, cores e tamanho podem ser personalizados</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-5 pt-4">
          <h2 className="h3 mb-4">Você também pode gostar</h2>
          <ProductGrid products={related} whatsapp={settings.whatsapp} />
        </section>
      )}
    </div>
  );
}
