import { describe, expect, it } from "vitest";
import { fitWithin, validateProductInput } from "@/lib/admin";

describe("fitWithin", () => {
  it("reduz foto grande de celular mantendo proporção", () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 });
  });
  it("não amplia foto pequena", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});

describe("validateProductInput", () => {
  const ok = { title: "Bolo de Cenoura", category: "bolos", description: "Com cobertura de chocolate", price: "" };
  it("aceita produto válido", () => {
    expect(validateProductInput(ok)).toEqual({});
  });
  it("exige título com pelo menos 2 letras", () => {
    expect(validateProductInput({ ...ok, title: " a " }).title).toBe("Informe o nome do produto.");
  });
  it("rejeita categoria fora da lista", () => {
    expect(validateProductInput({ ...ok, category: "pizza" }).category).toBe("Escolha uma categoria.");
  });
  it("limita descrição a 2000 caracteres", () => {
    expect(validateProductInput({ ...ok, description: "x".repeat(2001) }).description).toBe(
      "A descrição pode ter no máximo 2000 caracteres.",
    );
  });
});
