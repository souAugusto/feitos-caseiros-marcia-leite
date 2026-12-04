"use client";
import { usePathname } from "next/navigation";
import type { Settings } from "@/lib/types";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { WhatsAppFloat } from "./WhatsAppFloat";

/** Header, rodapé e botão flutuante do site público; o painel admin usa layout próprio. */
export function SiteChrome({
  settings,
  whatsappLink,
  children,
}: {
  settings: Settings;
  whatsappLink: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <>{children}</>;
  return (
    <>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <Header whatsappLink={whatsappLink} />
      <main id="conteudo">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloat link={whatsappLink} />
    </>
  );
}
