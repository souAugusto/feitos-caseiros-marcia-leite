import { toJsonLd } from "@/lib/jsonld";
import type { Metadata, Viewport } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import { getSettings } from "@/lib/data";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { SiteChrome } from "@/components/SiteChrome";

export const revalidate = 60;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} · Bolos, tortas, doces e salgados em Parobé`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: ["bolo de aniversário Parobé", "confeitaria Parobé", "doces para festa", "salgados para festa", "tortas", "boleira Parobé RS"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#d6336c" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: base,
    image: `${base}/og.jpg`,
    telephone: `+${settings.whatsapp.replace(/\D/g, "")}`,
    address: { "@type": "PostalAddress", addressLocality: "Parobé", addressRegion: "RS", addressCountry: "BR" },
    areaServed: ["Parobé", "Taquara", "Igrejinha", "Três Coroas", "Sapiranga"],
    servesCuisine: ["Confeitaria", "Salgados"],
    sameAs: settings.instagram ? [`https://instagram.com/${settings.instagram.replace(/^@/, "")}`] : [],
  };
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
        <SiteChrome settings={settings} whatsappLink={buildWhatsAppLink(settings.whatsapp)}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
