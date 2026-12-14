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
      <div role={m.ok ? "status" : "alert"} className={`alert ${m.ok ? "alert-success" : "alert-danger"} small fw-bold mb-0`}>
        {m.text}
      </div>
    );

  return (
    <AdminShell title="Ajustes do site">
      <div className="row g-4">
        <div className="col-lg-8">
          <form onSubmit={save} className="bg-white borda-rosa rounded-4 p-4 d-grid gap-4">
            <div>
              <label htmlFor="whatsapp" className="form-label">WhatsApp para encomendas *</label>
              <input id="whatsapp" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="form-control" placeholder="(51) 99584-5167" />
              {whatsapp && (
                <a href={buildWhatsAppLink(whatsapp, "Teste do site")} target="_blank" rel="noopener" className="d-inline-block small fw-bold mt-1" style={{ color: "var(--whats-escuro)" }}>
                  Testar link do WhatsApp ↗
                </a>
              )}
            </div>
            <div>
              <label htmlFor="instagram" className="form-label">Instagram</label>
              <input id="instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} className="form-control" placeholder="feitos_caseiros_marcia_leite" />
            </div>
            <div>
              <label htmlFor="city" className="form-label">Cidade</label>
              <input id="city" value={city} onChange={(e) => setCity(e.target.value)} className="form-control" placeholder="Parobé - RS" />
            </div>
            <div>
              <label htmlFor="about" className="form-label">Texto “Sobre a Márcia”</label>
              <textarea id="about" rows={6} value={about} onChange={(e) => setAbout(e.target.value)} className="form-control" placeholder="Conte um pouco da sua história…" />
              <div className="form-text">Se deixar vazio, o site mostra um texto padrão.</div>
            </div>
            {note(msg)}
            <div>
              <button type="submit" disabled={saving} className="btn btn-rosa px-5">{saving ? "Salvando…" : "Salvar ajustes"}</button>
            </div>
          </form>
        </div>
        <div className="col-lg-4">
          <form onSubmit={changePassword} className="bg-white borda-rosa rounded-4 p-4 d-grid gap-3">
            <h2 className="h5 fw-extra mb-0">🔒 Trocar senha</h2>
            <div>
              <label htmlFor="new-password" className="form-label">Nova senha</label>
              <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="form-control" />
            </div>
            {note(pwMsg)}
            <button type="submit" className="btn btn-contorno w-100">Trocar senha</button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
