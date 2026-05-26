"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileArchive, FileText, Home, PlusCircle, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Início", icon: Home },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/contratos/novo", label: "Novo", icon: PlusCircle },
  { href: "/contratos", label: "Contratos", icon: FileText },
  { href: "/contratos-escaneados", label: "Scan", icon: FileArchive }
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white px-2 pb-3 pt-2 lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-1 rounded-lg py-1 text-[11px] font-semibold text-slate-500", active && "text-wine-700")}>
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
