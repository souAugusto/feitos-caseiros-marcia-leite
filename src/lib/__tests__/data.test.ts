import { afterEach, describe, expect, it, vi } from "vitest";

describe("data sem Supabase configurado", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("getSettings retorna padrões com WhatsApp da logo", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const { getSettings } = await import("@/lib/data");
    const s = await getSettings();
    expect(s.whatsapp).toBe("5551995845167");
    expect(s.instagram).toBe("feitos_caseiros_marcia_leite");
  });

  it("getProducts retorna lista vazia em vez de quebrar", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    const { getProducts, getProductBySlug } = await import("@/lib/data");
    expect(await getProducts()).toEqual([]);
    expect(await getProductBySlug("qualquer")).toBeNull();
  });
});
