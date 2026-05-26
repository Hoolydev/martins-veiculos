"use client";

import { LogOut, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { GlobalSearch } from "./GlobalSearch";

export function Header() {
  const router = useRouter();

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur lg:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Image src="/logo.png" alt="Martins Veículos" width={52} height={52} className="h-12 w-12 object-contain" priority />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-wine-700">Martins Veículos Contratos</p>
              <h1 className="text-xl font-bold text-slate-950">Gestão de contratos</h1>
            </div>
          </div>
        </div>
        <div className="flex w-full items-center gap-2 md:max-w-2xl">
          <GlobalSearch />
          <Link href="/contratos/novo" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-wine-600 text-white" title="Novo contrato">
            <Plus className="h-5 w-5" />
          </Link>
          <button onClick={signOut} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600" title="Sair">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
