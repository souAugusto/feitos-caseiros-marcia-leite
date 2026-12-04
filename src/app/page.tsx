import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { getProducts, getSettings } from "@/lib/data";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { ProductCard } from "@/components/ProductCard";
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

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="confeitos absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-rosa-claro blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-16 md:grid-cols-[1.1fr_1fr] md:pt-16 md:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-rosa-escuro shadow-sm ring-1 ring-rosa/15">
              <PinIcon className="h-4 w-4" /> Confeitaria caseira em {settings.city}
            </p>
            <h1 className="mt-6 text-4xl leading-[1.05] font-black tracking-tight text-chocolate sm:text-5xl lg:text-6xl">
              Feito em casa,
              <span className="titulo-script mt-1 block text-6xl sm:text-7xl lg:text-8xl">com amor</span>
              para a sua festa.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-chocolate-claro">
              Bolos decorados, tortas, docinhos e salgados preparados à mão pela Márcia. Escolha no cardápio e encomende
              direto pelo WhatsApp.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/cardapio" className="btn-rosa px-7 py-3.5 text-lg">
                Ver cardápio
              </Link>
              <a href={whats} target="_blank" rel="noopener" className="btn-whats px-7 py-3.5 text-lg">
                <WhatsAppIcon /> Fazer encomenda
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-chocolate/80">
              <li>🎂 Bolos personalizados</li>
              <li>🍓 Ingredientes frescos</li>
              <li>💗 Receitas caseiras</li>
            </ul>
          </div>

          <div className="relative mx-auto h-[470px] w-full max-w-md sm:h-[540px]">
            <figure className="absolute top-0 left-0 z-20 w-[52%] -rotate-6 rounded-2xl bg-white p-2.5 pb-9 shadow-doce">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
                <Image src="/fotos/bolo-aline.webp" alt="Bolo de aniversário rosa com borboletas" fill priority sizes="260px" className="object-cover" />
              </div>
              <figcaption className="absolute right-0 bottom-1.5 left-0 text-center font-script text-xl font-bold text-rosa">
                Bolos de aniversário
              </figcaption>
            </figure>
            <figure className="absolute top-8 right-0 z-20 w-[48%] rotate-6 rounded-2xl bg-white p-2.5 pb-9 shadow-doce">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl">
                <Image src="/fotos/torta-morango.webp" alt="Torta com morangos e bombons" fill priority sizes="240px" className="object-cover" />
              </div>
              <figcaption className="absolute right-0 bottom-1.5 left-0 text-center font-script text-xl font-bold text-rosa">
                Tortas
              </figcaption>
            </figure>
            <figure className="absolute bottom-0 left-[24%] z-10 w-[54%] rotate-2 rounded-2xl bg-white p-2.5 pb-9 shadow-doce">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                <Image src="/fotos/docinhos.webp" alt="Brigadeiros e beijinhos em forminhas" fill sizes="240px" className="object-cover" />
              </div>
              <figcaption className="absolute right-0 bottom-1.5 left-0 text-center font-script text-xl font-bold text-rosa">
                Docinhos
              </figcaption>
            </figure>
            <span className="absolute bottom-4 left-0 z-30 grid h-20 w-20 place-items-center rounded-full bg-rosa text-center text-[11px] leading-tight font-black text-white uppercase shadow-doce">
              Feito
              <br />à mão
            </span>
          </div>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section id="categorias" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
        <div className="text-center">
          <p className="titulo-script text-4xl">O que eu faço</p>
          <h2 className="mt-2 text-3xl font-black sm:text-4xl">Escolha por categoria</h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/cardapio?categoria=${c.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-3xl shadow-sm ring-1 ring-rosa/10"
            >
              <Image
                src={CATEGORY_COVERS[c.slug]}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-chocolate/85 via-chocolate/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                <p className="text-2xl font-black sm:text-3xl">
                  <span aria-hidden="true">{c.emoji}</span> {c.label}
                </p>
                <p className="mt-1 hidden text-sm text-white/85 sm:block">{c.description}</p>
                <p className="mt-2 text-sm font-extrabold text-rosa-claro">Ver opções →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DESTAQUES */}
      {showcase.length > 0 && (
        <section className="bg-rosa-50 py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="titulo-script text-4xl">Queridinhos</p>
                <h2 className="mt-1 text-3xl font-black sm:text-4xl">Destaques do cardápio</h2>
              </div>
              <Link href="/cardapio" className="btn-outline">
                Ver cardápio completo →
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {showcase.map((p) => (
                <ProductCard key={p.id} product={p} whatsapp={settings.whatsapp} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* COMO ENCOMENDAR */}
      <section id="como-encomendar" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20">
        <div className="text-center">
          <p className="titulo-script text-4xl">Simples assim</p>
          <h2 className="mt-2 text-3xl font-black sm:text-4xl">Como encomendar</h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="relative rounded-3xl bg-white p-7 pt-10 shadow-sm ring-1 ring-rosa/10">
              <span className="absolute -top-6 left-7 grid h-12 w-12 place-items-center rounded-full bg-rosa font-script text-3xl font-bold text-white shadow-doce">
                {s.n}
              </span>
              <h3 className="text-xl font-extrabold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-chocolate-claro">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-center text-sm text-chocolate-claro">
          Dica: encomende com antecedência, principalmente bolos temáticos e quantidades para festa.
        </p>
      </section>

      {/* SOBRE */}
      <section id="sobre" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-2">
          <div className="grid grid-cols-3 gap-3">
            {GALLERY.map((g, i) => (
              <div
                key={g.src}
                className={`relative aspect-[3/4] overflow-hidden rounded-2xl ring-1 ring-rosa/10 ${i % 2 ? "translate-y-6" : ""}`}
              >
                <Image src={g.src} alt={g.alt} fill sizes="(min-width: 768px) 16vw, 33vw" className="object-cover" />
              </div>
            ))}
          </div>
          <div>
            <p className="titulo-script text-4xl">Prazer, Márcia!</p>
            <h2 className="mt-2 text-3xl font-black sm:text-4xl">Confeiteira, boleira e empreendedora criativa</h2>
            <p className="mt-6 text-lg leading-relaxed whitespace-pre-line text-chocolate-claro">{settings.about}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={whats} target="_blank" rel="noopener" className="btn-whats">
                <WhatsAppIcon /> Chama no WhatsApp
              </a>
              {settings.instagram && (
                <a
                  href={`https://instagram.com/${settings.instagram.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noopener"
                  className="btn-outline"
                >
                  <InstagramIcon /> Ver mais no Instagram
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-rosa px-6 py-14 text-center text-white shadow-doce sm:px-12">
          <div className="confeitos absolute inset-0 opacity-30 invert" aria-hidden="true" />
          <HeartIcon className="relative mx-auto h-10 w-10 text-rosa-claro" />
          <h2 className="relative mt-4 text-3xl font-black sm:text-4xl">Tem festa chegando?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-lg text-white/90">
            Me conta a data e o que você está imaginando. A gente monta junto o bolo, os doces e os salgados.
          </p>
          <a href={whats} target="_blank" rel="noopener" className="btn relative mt-8 bg-white px-8 py-4 text-lg text-rosa-escuro hover:bg-rosa-50">
            <WhatsAppIcon className="h-6 w-6 text-whats" /> Pedir orçamento
          </a>
        </div>
      </section>
    </>
  );
}
