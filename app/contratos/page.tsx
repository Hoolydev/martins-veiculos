"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FilePlus, Paperclip, Printer } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import type { ContractWithRelations } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";

export default function ContractsPage() {
  const [contracts, setContracts] = useState<ContractWithRelations[]>([]);

  useEffect(() => {
    supabase.from("contracts").select("*, customers(*), vehicles(*)").order("created_at", { ascending: false }).then(({ data }) => setContracts((data || []) as ContractWithRelations[]));
  }, []);

  return (
    <AppLayout>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-950">Contratos</h2>
        <Link href="/contratos/novo" className="inline-flex items-center gap-2 rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
          <FilePlus className="h-4 w-4" />
          Novo
        </Link>
      </div>
      <div className="mt-5 grid gap-3">
        {contracts.map((contract) => (
          <div key={contract.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-bold text-slate-950">{contract.customers?.full_name || "Cliente"}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {contract.vehicles?.brand} {contract.vehicles?.model} {contract.vehicles?.plate ? `• ${contract.vehicles.plate}` : ""}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Total {money(contract.total_value)} • Entrada {money(contract.down_payment)} • Aberto {money(contract.financed_value)}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {contract.installments_count} parcelas • Próximo vencimento {dateBR(contract.next_due_date)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={contract.status} />
                <Link href={`/contratos/${contract.id}`} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">
                  Visualizar
                </Link>
                <Link href={`/contratos/${contract.id}`} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">
                  Editar
                </Link>
                <Link href={`/contratos/${contract.id}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">
                  <Printer className="h-4 w-4" />
                  PDF
                </Link>
                <Link href="/contratos-escaneados/novo" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">
                  <Paperclip className="h-4 w-4" />
                  Anexar
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
