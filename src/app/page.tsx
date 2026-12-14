import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { getProducts, getSettings } from "@/lib/data";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductGrid } from "@/components/ProductGrid";
import { HeartIcon, InstagramIcon, PinIcon, WhatsAppIcon } from "@/components/icons";

export const revalidate = 60;

const CATEGORY_COVERS: Record<string, string> = {
  bolos: "/fotos/bolo-aline.webp",
  tortas: "/fotos/torta-morango.webp",
  doces: "/fotos/docinhos.webp",
  salgados: "/fotos/salgados.webp",
};

const GALLERY = [
  { src: "/fotos/bolo-unicornio.webp", alt: "Bolo de unicórnio com chantilly rosa e azul" },
  { src: "/fotos/torta-trufada.webp", alt: "Torta trufada com morangos e brigadeiros" },
  { src: "/fotos/bolo-dinossauro.webp", alt: "Bolo temático de dinossauros para 6 anos" },
  { src: "/fotos/bolo-pudim.webp", alt: "Bolo com pudim e morangos" },
  { src: "/fotos/bolo-rosa.webp", alt: "Bolo de aniversário com chantilly rosa" },
  { src: "/fotos/bolo-branco.webp", alt: "Bolo redondo branco com bico azul" },
];

const STEPS = [
  { n: "1", title: "Escolha no cardápio", text: "Veja bolos, tortas, doces e salgados e toque em “Encomendar” no que gostar." },
  { n: "2", title: "Combine pelo WhatsApp", text: "A mensagem já vai com o nome do produto. Me conte a data, o tamanho e o tema." },
  { n: "3", title: "É só buscar e aproveitar", text: "Preparo tudo fresquinho, com receita caseira, para o seu dia especial." },
];

export default async function Home() {
  const [settings, featured, all] = await Promise.all([getSettings(), getProducts({ featured: true }), getProducts()]);
  const showcase = (featured.length ? featured : all).slice(0, 6);
  const whats = buildWhatsAppLink(settings.whatsapp);
  const insta = settings.instagram.replace(/^@/, "");

  return (
    <>
      {/* HERO */}
      <section className="position-relative overflow-hidden">
        <div className="confeitos position-absolute top-0 start-0 w-100 h-100 opacity-75" aria-hidden="true" />
        <div className="container position-relative py-5">
          <div className="row align-items-center g-5 py-md-4">
            <div className="col-md-6">
              <p className="d-inline-flex align-items-center gap-2 bg-white rounded-pill px-3 py-1 small fw-bold text-rosa-escuro borda-rosa shadow-sm">
                <PinIcon size={16} /> Confeitaria caseira em {settings.city}
              </p>
              <h1 className="display-4 fw-black mt-3 lh-1">
                Feito em casa,
                <span className="titulo-script d-block my-2" style={{ fontSize: "1.45em" }}>com amor</span>
                para a sua festa.
              </h1>
              <p className="lead text-suave mt-4" style={{ maxWidth: "32rem" }}>
                Bolos decorados, tortas, docinhos e salgados preparados à mão pela Márcia. Escolha no cardápio e encomende
                direto pelo WhatsApp.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3 mt-4">
                <Link href="/cardapio" className="btn btn-rosa btn-lg">Ver cardápio</Link>
                <a href={whats} target="_blank" rel="noopener" className="btn btn-whats btn-lg">
                  <WhatsAppIcon /> Fazer encomenda
                </a>
              </div>
              <ul className="list-inline small fw-bold text-chocolate opacity-75 mt-4 mb-0">
                <li className="list-inline-item me-3">🎂 Bolos personalizados</li>
                <li className="list-inline-item me-3">🍓 Ingredientes frescos</li>
                <li className="list-inline-item">💗 Receitas caseiras</li>
              </ul>
            </div>
            <div className="col-md-6">
              <div className="hero-collage">
                <figure className="polaroid p1">
                  <div className="ph" style={{ aspectRatio: "3/4" }}>
                    <Image src="/fotos/bolo-aline.webp" alt="Bolo de aniversário rosa com borboletas" fill priority sizes="260px" className="cover" />
                  </div>
                  <figcaption>Bolos de aniversário</figcaption>
                </figure>
                <figure className="polaroid p2">
                  <div className="ph" style={{ aspectRatio: "3/4" }}>
                    <Image src="/fotos/torta-morango.webp" alt="Torta com morangos e bombons" fill priority sizes="240px" className="cover" />
                  </div>
                  <figcaption>Tortas</figcaption>
                </figure>
                <figure className="polaroid p3">
                  <div className="ph" style={{ aspectRatio: "4/3" }}>
                    <Image src="/fotos/docinhos.webp" alt="Brigadeiros e beijinhos em forminhas" fill sizes="240px" className="cover" />
                  </div>
                  <figcaption>Docinhos</figcaption>
                </figure>
                <span className="selo-mao">Feito<br />à mão</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section id="categorias" className="container py-5 scroll-mt">
        <div className="text-center mb-5">
          <p className="titulo-script fs-1 mb-1">O que eu faço</p>
          <h2 className="display-6">Escolha por categoria</h2>
        </div>
        <div className="row g-3 g-md-4">
          {CATEGORIES.map((c) => (
            <div key={c.slug} className="col-6 col-lg-3">
              <Link href={`/cardapio?categoria=${c.slug}`} className="cat-card shadow-sm">
                <Image src={CATEGORY_COVERS[c.slug]} alt="" fill sizes="(min-width: 992px) 25vw, 50vw" className="cover" />
                <div className="txt">
                  <p className="fs-3 fw-black mb-1"><span aria-hidden="true">{c.emoji}</span> {c.label}</p>
                  <p className="small opacity-75 mb-1 d-none d-sm-block">{c.description}</p>
                  <p className="small fw-extra mb-0" style={{ color: "var(--rosa-claro)" }}>Ver opções →</p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      {showcase.length > 0 && (
        <section className="bg-rosa-50 py-5">
          <div className="container py-md-3">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 mb-5">
              <div>
                <p className="titulo-script fs-1 mb-1">Queridinhos</p>
                <h2 className="display-6 mb-0">Destaques do cardápio</h2>
              </div>
              <Link href="/cardapio" className="btn btn-contorno">Ver cardápio completo →</Link>
            </div>
            <ProductGrid products={showcase} whatsapp={settings.whatsapp} />
          </div>
        </section>
      )}

      {/* COMO ENCOMENDAR */}
      <section id="como-encomendar" className="container py-5 my-md-4 scroll-mt">
        <div className="text-center mb-5">
          <p className="titulo-script fs-1 mb-1">Simples assim</p>
          <h2 className="display-6">Como encomendar</h2>
        </div>
        <ol className="row g-5 g-md-4 list-unstyled mt-2">
          {STEPS.map((s) => (
            <li key={s.n} className="col-md-4">
              <div className="passo">
                <span className="num">{s.n}</span>
                <h3 className="h5 fw-extra">{s.title}</h3>
                <p className="text-suave mb-0">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-center small text-suave mt-4">
          Dica: encomende com antecedência, principalmente bolos temáticos e quantidades para festa.
        </p>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="bg-white py-5 scroll-mt">
        <div className="container py-md-4">
          <div className="row align-items-center g-5">
            <div className="col-md-6">
              <div className="galeria pb-4">
                {GALLERY.map((g) => (
                  <div key={g.src} className="g borda-rosa">
                    <Image src={g.src} alt={g.alt} fill sizes="(min-width: 768px) 16vw, 33vw" className="cover" />
                  </div>
                ))}
              </div>
            </div>
            <div className="col-md-6">
              <p className="titulo-script fs-1 mb-1">Prazer, Márcia!</p>
              <h2 className="display-6">Confeiteira, boleira e empreendedora criativa</h2>
              <p className="lead text-suave mt-4" style={{ whiteSpace: "pre-line" }}>{settings.about}</p>
              <div className="d-flex flex-column flex-sm-row gap-3 mt-4">
                <a href={whats} target="_blank" rel="noopener" className="btn btn-whats">
                  <WhatsAppIcon /> Chama no WhatsApp
                </a>
                {insta && (
                  <a href={`https://instagram.com/${insta}`} target="_blank" rel="noopener" className="btn btn-contorno">
                    <InstagramIcon /> Ver mais no Instagram
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="container pt-5">
        <div className="cta-final shadow-doce text-center px-4 py-5">
          <div className="confeitos position-absolute top-0 start-0 w-100 h-100 opacity-25" style={{ filter: "invert(1)" }} aria-hidden="true" />
          <div className="position-relative py-md-3">
            <HeartIcon size={40} style={{ color: "var(--rosa-claro)" }} />
            <h2 className="display-6 mt-3">Tem festa chegando?</h2>
            <p className="lead opacity-75 mx-auto" style={{ maxWidth: "34rem" }}>
              Me conta a data e o que você está imaginando. A gente monta junto o bolo, os doces e os salgados.
            </p>
            <a href={whats} target="_blank" rel="noopener" className="btn btn-lg btn-light text-rosa-escuro mt-3">
              <WhatsAppIcon size={24} className="text-success" /> Pedir orçamento
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
