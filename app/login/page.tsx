"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.replace("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-5">
      <form onSubmit={login} className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="Martins Veículos" width={76} height={76} className="h-16 w-16 object-contain" priority />
          <div>
            <h1 className="text-xl font-bold text-slate-950">Martins Veículos</h1>
            <p className="text-sm text-slate-500">Contratos</p>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-slate-700">
            E-mail
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-3 outline-none ring-wine-200 focus:ring-4" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Senha
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-3 outline-none ring-wine-200 focus:ring-4" />
          </label>
        </div>
        {message ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{message}</p> : null}
        <button disabled={loading} className="mt-6 w-full rounded-lg bg-wine-600 px-4 py-3 font-bold text-white disabled:opacity-60">
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
