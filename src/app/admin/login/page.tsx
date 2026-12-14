"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LogoBadge } from "@/components/Logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      setError(error.message.includes("Invalid") ? "E-mail ou senha incorretos." : "Não foi possível entrar. Tente de novo.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }


  return (
    <div className="confeitos min-vh-100 d-flex align-items-center justify-content-center px-3 py-5">
      <form onSubmit={onSubmit} className="bg-white rounded-4xl shadow-doce borda-rosa p-4 p-sm-5 w-100" style={{ maxWidth: 400 }}>
        <div className="text-center">
          <LogoBadge size={84} className="mx-auto d-block" />
          <h1 className="font-script display-6 text-rosa mt-3 mb-1">Olá, Márcia!</h1>
          <p className="small text-suave">Entre para cuidar do seu cardápio.</p>
        </div>
        <div className="mt-4">
          <label htmlFor="email" className="form-label">E-mail</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="form-control" />
        </div>
        <div className="mt-3">
          <label htmlFor="password" className="form-label">Senha</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="form-control" />
        </div>
        {error && <div role="alert" className="alert alert-danger small fw-bold mt-3 mb-0 py-2">{error}</div>}
        <button type="submit" disabled={loading} className="btn btn-rosa btn-lg w-100 mt-4">
          {loading ? "Entrando…" : "Entrar"}
        </button>
        <p className="mt-3 mb-0 text-center small text-suave">Esqueceu a senha? Fale com a agência para redefinir.</p>
      </form>
    </div>
  );
}
