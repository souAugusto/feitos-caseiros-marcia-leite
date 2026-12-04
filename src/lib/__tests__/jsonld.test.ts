import { expect, it } from "vitest";
import { toJsonLd } from "@/lib/jsonld";

it("escapa </script> no JSON-LD", () => {
  const out = toJsonLd({ name: "</script><script>alert(1)</script>" });
  expect(out).not.toContain("<");
  expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
});
