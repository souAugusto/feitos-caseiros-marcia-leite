import { describe, expect, it } from "vitest";
import { slugify, uniqueSlug } from "@/lib/slug";
import { isCategory, CATEGORIES } from "@/lib/categories";

describe("slugify", () => {
  it("remove acentos e usa hífens", () => {
    expect(slugify("Torta Holandesa Ção")).toBe("torta-holandesa-cao");
  });
  it("remove símbolos e emoji", () => {
    expect(slugify("  Bolo & Doce 🍓!! ")).toBe("bolo-doce");
  });
});

describe("uniqueSlug", () => {
  it("gera slugs diferentes para o mesmo título", () => {
    const a = uniqueSlug("Bolo de Cenoura");
    const b = uniqueSlug("Bolo de Cenoura");
    expect(a).not.toBe(b);
    expect(a.startsWith("bolo-de-cenoura-")).toBe(true);
    expect(b.startsWith("bolo-de-cenoura-")).toBe(true);
  });
  it("título só com emoji ainda gera slug válido", () => {
    expect(uniqueSlug("🎂")).toMatch(/^produto-[a-z0-9]{4}$/);
  });
});

describe("categories", () => {
  it("tem as 4 categorias na ordem", () => {
    expect(CATEGORIES.map((c) => c.slug)).toEqual(["bolos", "tortas", "doces", "salgados"]);
  });
  it("isCategory valida slug", () => {
    expect(isCategory("doces")).toBe(true);
    expect(isCategory("pizza")).toBe(false);
  });
});
