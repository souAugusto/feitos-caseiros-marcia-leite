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
  const [resetSent, setResetSent] = useState(false);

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

  async function forgot() {
    if (!email.trim()) {
      setError("Digite seu e-mail acima para receber o link de nova senha.");
      return;
    }
    await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/configuracoes`,
    });
    setResetSent(true);
    setError("");
  }

  return (
    <div className="confeitos grid min-h-screen place-items-center px-4 py-10">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-doce ring-1 ring-rosa/10">
        <div className="text-center">
          <LogoBadge size={84} className="mx-auto" />
          <h1 className="mt-4 font-script text-4xl font-bold text-rosa">Olá, Márcia!</h1>
          <p className="mt-1 text-sm text-chocolate-claro">Entre para cuidar do seu cardápio.</p>
        </div>
        <div className="mt-8 space-y-4">
          <div>
            <label htmlFor="email" className="label">E-mail</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="password" className="label">Senha</label>
            <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
          </div>
        </div>
        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">{error}</p>}
        {resetSent && <p role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-2.5 text-sm font-bold text-green-800">Enviamos um link para seu e-mail.</p>}
        <button type="submit" disabled={loading} className="btn-rosa mt-6 w-full py-3.5 text-lg">
          {loading ? "Entrando…" : "Entrar"}
        </button>
        <button type="button" onClick={forgot} className="mt-4 w-full text-center text-sm font-bold text-chocolate-claro hover:text-rosa">
          Esqueci minha senha
        </button>
      </form>
    </div>
  );
}
