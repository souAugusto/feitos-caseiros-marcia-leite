"use client";

export async function refreshSite(slug?: string): Promise<void> {
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
  } catch {
    // o site se atualiza sozinho em até 1 minuto
  }
}
