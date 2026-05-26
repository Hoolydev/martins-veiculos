"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Car, FileArchive, FileText, Home, Settings, Users, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/veiculos/novo", label: "Veículos", icon: Car },
  { href: "/contratos", label: "Contratos", icon: FileText },
  { href: "/modelo-contrato", label: "Modelo", icon: Wrench },
  { href: "/contratos-escaneados", label: "Escaneados", icon: FileArchive },
  { href: "/configuracoes", label: "Configurações", icon: Settings }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-slate-200 bg-white p-5 lg:block">
      <Link href="/dashboard" className="flex items-center gap-3">
        <Image src="/logo.png" alt="Martins Veículos" width={56} height={56} className="h-14 w-14 object-contain" priority />
        <div>
          <p className="font-bold text-slate-950">Martins Veículos</p>
          <p className="text-xs text-slate-500">Contratos</p>
        </div>
      </Link>
      <nav className="mt-8 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50",
                active && "bg-wine-50 text-wine-700"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
