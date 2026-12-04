import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/** Atualiza as páginas públicas logo após a Márcia salvar algo no painel. */
export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autorizado" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as { slug?: string };
  revalidatePath("/", "layout");
  revalidatePath("/cardapio");
  revalidatePath("/sitemap.xml");
  if (body.slug) revalidatePath(`/produto/${body.slug}`);
  return NextResponse.json({ ok: true });
}
