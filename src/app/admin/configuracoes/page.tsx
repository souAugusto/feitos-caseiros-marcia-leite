"use client";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { refreshSite } from "@/lib/revalidate";
import { createClient } from "@/lib/supabase/client";
import { buildWhatsAppLink, formatPhone, normalizePhone } from "@/lib/whatsapp";

export default function ConfiguracoesPage() {
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [city, setCity] = useState("");
  const [about, setAbout] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    createClient()
      .from("settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setWhatsapp(formatPhone(data.whatsapp ?? ""));
        setInstagram(data.instagram ?? "");
        setCity(data.city ?? "");
        setAbout(data.about ?? "");
      });
  }, []);

  const digits = normalizePhone(whatsapp);
  const phoneValid = digits.startsWith("55") && digits.length >= 12 && digits.length <= 13;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!phoneValid) {
      setMsg({ ok: false, text: "Confira o número do WhatsApp com DDD, ex.: (51) 99584-5167." });
      return;
    }
    setSaving(true);
    const { error } = await createClient()
      .from("settings")
      .update({
        whatsapp: digits,
        instagram: instagram.trim().replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, ""),
        city: city.trim(),
        about: about.trim(),
      })
      .eq("id", 1);
    setSaving(false);
    if (error) {
      setMsg({ ok: false, text: "Não foi possível salvar. Tente de novo." });
      return;
    }
    setMsg({ ok: true, text: "Configurações salvas! O site já foi atualizado." });
    refreshSite();
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setPwMsg({ ok: false, text: "A senha precisa ter pelo menos 8 caracteres." });
      return;
    }
    const { error } = await createClient().auth.updateUser({ password });
    setPwMsg(error ? { ok: false, text: "Não foi possível trocar a senha." } : { ok: true, text: "Senha alterada!" });
    if (!error) setPassword("");
  }

  const note = (m: { ok: boolean; text: string } | null) =>
    m && (
      <p role={m.ok ? "status" : "alert"} className={`rounded-xl px-4 py-3 text-sm font-bold ${m.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>
        {m.text}
      </p>
    );

  return (
    <AdminShell title="Ajustes do site">
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={save} className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-rosa/10 sm:p-7">
          <div>
            <label htmlFor="whatsapp" className="label">WhatsApp para encomendas *</label>
            <input id="whatsapp" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="input" placeholder="(51) 99584-5167" />
            {whatsapp && (
              <a href={buildWhatsAppLink(whatsapp, "Teste do site")} target="_blank" rel="noopener" className="mt-1.5 inline-block text-sm font-bold text-whats-escuro underline">
                Testar link do WhatsApp ↗
              </a>
            )}
          </div>
          <div>
            <label htmlFor="instagram" className="label">Instagram</label>
            <input id="instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} className="input" placeholder="feitos_caseiros_marcia_leite" />
          </div>
          <div>
            <label htmlFor="city" className="label">Cidade</label>
            <input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="input" placeholder="Parobé - RS" />
          </div>
          <div>
            <label htmlFor="about" className="label">Texto “Sobre a Márcia”</label>
            <textarea id="about" rows={6} value={about} onChange={(e) => setAbout(e.target.value)} className="input" placeholder="Conte um pouco da sua história…" />
            <p className="mt-1 text-xs text-chocolate-claro">Se deixar vazio, o site mostra um texto padrão.</p>
          </div>
          {note(msg)}
          <button type="submit" disabled={saving} className="btn-rosa w-full sm:w-auto sm:px-10">
            {saving ? "Salvando…" : "Salvar ajustes"}
          </button>
        </form>

        <form onSubmit={changePassword} className="h-fit space-y-4 rounded-3xl bg-white p-5 ring-1 ring-rosa/10 sm:p-7">
          <h2 className="text-lg font-extrabold">🔒 Trocar senha</h2>
          <div>
            <label htmlFor="new-password" className="label">Nova senha</label>
            <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
          </div>
          {note(pwMsg)}
          <button type="submit" className="btn-outline w-full">Trocar senha</button>
        </form>
      </div>
    </AdminShell>
  );
}
