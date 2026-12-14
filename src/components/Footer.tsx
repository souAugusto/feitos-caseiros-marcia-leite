import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import type { Settings } from "@/lib/types";
import { buildWhatsAppLink, formatPhone } from "@/lib/whatsapp";
import { LogoBadge } from "./Logo";
import { InstagramIcon, PinIcon, WhatsAppIcon } from "./icons";

export function Footer({ settings }: { settings: Settings }) {
  const insta = settings.instagram.replace(/^@/, "");
  return (
    <footer className="bg-chocolate mt-5" style={{ color: "var(--rosa-50)" }}>
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-3">
              <LogoBadge size={64} />
              <div>
                <p className="font-script fs-2 text-white mb-0 lh-1">Feitos Caseiros</p>
                <p className="small fw-extra tracking mb-0" style={{ color: "var(--rosa-claro)" }}>da Márcia Leite</p>
              </div>
            </div>
            <p className="small mt-4 opacity-75" style={{ maxWidth: "24rem" }}>
              Bolos, tortas, doces e salgados feitos à mão em {settings.city}. Encomendas pelo WhatsApp.
            </p>
          </div>
          <div className="col-6 col-md-3">
            <p className="small fw-extra tracking mb-3" style={{ color: "var(--rosa-claro)" }}>Cardápio</p>
            <ul className="list-unstyled small d-grid gap-2">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/cardapio?categoria=${c.slug}`} className="text-reset text-decoration-none">
                    {c.emoji} {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <p className="small fw-extra tracking mb-3" style={{ color: "var(--rosa-claro)" }}>Contato</p>
            <ul className="list-unstyled small d-grid gap-3">
              <li>
                <a href={buildWhatsAppLink(settings.whatsapp)} target="_blank" rel="noopener" className="text-reset text-decoration-none d-flex align-items-center gap-2">
                  <WhatsAppIcon size={16} /> {formatPhone(settings.whatsapp)}
                </a>
              </li>
              {insta && (
                <li>
                  <a href={`https://instagram.com/${insta}`} target="_blank" rel="noopener" className="text-reset text-decoration-none d-flex align-items-center gap-2 text-break">
                    <InstagramIcon size={16} /> @{insta}
                  </a>
                </li>
              )}
              <li className="d-flex align-items-center gap-2">
                <PinIcon size={16} /> {settings.city}
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-top border-light border-opacity-10 py-3 text-center small opacity-50">
        © {new Date().getFullYear()} Feitos Caseiros da Márcia Leite · Feito com carinho
      </div>
    </footer>
  );
}
