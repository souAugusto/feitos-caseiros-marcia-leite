import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import type { Settings } from "@/lib/types";
import { buildWhatsAppLink, formatPhone } from "@/lib/whatsapp";
import { LogoBadge } from "./Logo";
import { InstagramIcon, PinIcon, WhatsAppIcon } from "./icons";

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-24 bg-chocolate text-rosa-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <LogoBadge size={64} />
            <div>
              <p className="font-script text-3xl font-bold text-white">Feitos Caseiros</p>
              <p className="text-xs font-extrabold tracking-[0.2em] text-rosa-claro uppercase">da Márcia Leite</p>
            </div>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-rosa-50/80">
            Bolos, tortas, doces e salgados feitos à mão em {settings.city}. Encomendas pelo WhatsApp.
          </p>
        </div>
        <div>
          <p className="mb-4 text-sm font-extrabold tracking-widest text-rosa-claro uppercase">Cardápio</p>
          <ul className="space-y-2.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/cardapio?categoria=${c.slug}`} className="hover:text-white hover:underline">
                  {c.emoji} {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-4 text-sm font-extrabold tracking-widest text-rosa-claro uppercase">Contato</p>
          <ul className="space-y-3 text-sm">
            <li>
              <a href={buildWhatsAppLink(settings.whatsapp)} target="_blank" rel="noopener" className="flex items-center gap-2 hover:text-white">
                <WhatsAppIcon className="h-4 w-4" /> {formatPhone(settings.whatsapp)}
              </a>
            </li>
            {settings.instagram && (
              <li>
                <a
                  href={`https://instagram.com/${settings.instagram.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-2 hover:text-white"
                >
                  <InstagramIcon className="h-4 w-4" /> @{settings.instagram.replace(/^@/, "")}
                </a>
              </li>
            )}
            <li className="flex items-center gap-2">
              <PinIcon className="h-4 w-4" /> {settings.city}
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-rosa-50/60">
        © {new Date().getFullYear()} Feitos Caseiros da Márcia Leite · Feito com carinho
      </div>
    </footer>
  );
}
