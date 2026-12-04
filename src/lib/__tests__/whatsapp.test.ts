import { describe, expect, it } from "vitest";
import { buildWhatsAppLink, normalizePhone } from "@/lib/whatsapp";

describe("normalizePhone", () => {
  it("remove máscara e adiciona DDI 55", () => {
    expect(normalizePhone("(51) 99584-5167")).toBe("5551995845167");
  });
  it("mantém número que já tem DDI", () => {
    expect(normalizePhone("5551995845167")).toBe("5551995845167");
  });
  it("aceita +55 com espaços", () => {
    expect(normalizePhone("+55 51 99584 5167")).toBe("5551995845167");
  });
});

describe("buildWhatsAppLink", () => {
  it("monta link com mensagem do produto codificada", () => {
    const link = buildWhatsAppLink("(51) 99584-5167", "Bolo de Morango & Chocolate 🍓");
    const url = new URL(link);
    expect(url.origin + url.pathname).toBe("https://wa.me/5551995845167");
    expect(url.searchParams.get("text")).toBe(
      "Olá, Márcia! Vi no site e gostaria de encomendar: *Bolo de Morango & Chocolate 🍓*. Pode me passar mais informações?",
    );
  });
  it("sem produto usa mensagem geral", () => {
    const url = new URL(buildWhatsAppLink("5551995845167"));
    expect(url.searchParams.get("text")).toBe("Olá, Márcia! Vi seu site e gostaria de fazer uma encomenda.");
  });
});

describe("normalizePhone com zero de tronco", () => {
  it("remove 0 inicial do DDD", () => {
    expect(normalizePhone("0 51 99584-5167")).toBe("5551995845167");
  });
});
