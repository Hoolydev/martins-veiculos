"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";
import type { Customer } from "@/lib/types";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    supabase.from("customers").select("*").order("created_at", { ascending: false }).then(({ data }) => setCustomers(data || []));
  }, []);

  return (
    <AppLayout>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-950">Clientes</h2>
        <Link href="/clientes/novo" className="inline-flex items-center gap-2 rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
          <Plus className="h-4 w-4" />
          Novo
        </Link>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {customers.map((customer) => (
          <Link key={customer.id} href={`/clientes/${customer.id}`} className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft hover:bg-slate-50">
            <p className="font-bold text-slate-950">{customer.full_name}</p>
            <p className="mt-2 text-sm text-slate-500">{customer.cpf || "CPF não informado"}</p>
            <p className="mt-1 text-sm text-slate-500">{customer.whatsapp || customer.phone || "Telefone não informado"}</p>
          </Link>
        ))}
      </div>
    </AppLayout>
  );
}
