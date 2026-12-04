/** JSON seguro para <script type="application/ld+json"> (evita fechar a tag). */
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
