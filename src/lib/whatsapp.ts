export const DEFAULT_WHATSAPP = "5551995845167";

/** Mantém só dígitos e garante o DDI do Brasil (55). */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

export function whatsappMessage(productTitle?: string): string {
  return productTitle
    ? `Olá, Márcia! Vi no site e gostaria de encomendar: *${productTitle}*. Pode me passar mais informações?`
    : "Olá, Márcia! Vi seu site e gostaria de fazer uma encomenda.";
}

export function buildWhatsAppLink(phone: string, productTitle?: string): string {
  const number = normalizePhone(phone) || DEFAULT_WHATSAPP;
  return `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessage(productTitle))}`;
}

/** Formata 5551995845167 como (51) 99584-5167 para exibição. */
export function formatPhone(raw: string): string {
  const d = normalizePhone(raw).replace(/^55/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return raw;
}
