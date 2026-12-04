export const SITE_NAME = "Feitos Caseiros da Márcia Leite";
export const SITE_DESCRIPTION =
  "Bolos de aniversário, tortas, docinhos e salgados caseiros em Parobé/RS. Encomende direto com a Márcia pelo WhatsApp.";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  return raw.replace(/\/$/, "");
}
