"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { Header } from "./Header";
import { MobileBottomNav } from "./MobileBottomNav";
import { Sidebar } from "./Sidebar";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const configured = isSupabaseConfigured();
  const [ready, setReady] = useState(!configured);
  const [authMessage, setAuthMessage] = useState("Carregando...");

  useEffect(() => {
    if (!configured) return;
    let active = true;
    const timeout = window.setTimeout(() => {
      if (!active) return;
      setAuthMessage("A conexão demorou. Redirecionando para o login...");
      if (pathname !== "/login") {
        window.location.replace("/login");
      } else {
        setReady(true);
      }
    }, 5000);

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      window.clearTimeout(timeout);
      if (!data.session) {
        if (pathname !== "/login") {
          setAuthMessage("Redirecionando para o login...");
          window.location.replace("/login");
          return;
        }
        setReady(true);
        return;
      }
      setReady(true);
    }).catch(() => {
      if (!active) return;
      window.clearTimeout(timeout);
      if (pathname !== "/login") {
        setAuthMessage("Não foi possível validar o acesso. Redirecionando para o login...");
        window.location.replace("/login");
        return;
      }
      setReady(true);
    });

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [configured, pathname]);

  if (!configured) {
    return (
      <main className="grid min-h-screen place-items-center p-5">
        <div className="max-w-md rounded-lg border border-amber-200 bg-white p-5 shadow-soft">
          <h1 className="text-lg font-bold text-slate-950">Configuração pendente</h1>
          <p className="mt-2 text-sm text-slate-600">
            Configure `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no arquivo `.env.local` para usar o sistema.
          </p>
        </div>
      </main>
    );
  }

  if (!ready) {
    return <main className="grid min-h-screen place-items-center p-5 text-center text-sm text-slate-500">{authMessage}</main>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="lg:pl-72">
        <Header />
        <main className="px-4 pb-28 pt-5 lg:px-8 lg:pb-10">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
