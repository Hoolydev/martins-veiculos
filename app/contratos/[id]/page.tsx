"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Download, Paperclip, Printer } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { InstallmentsTable } from "@/components/InstallmentsTable";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import type { ContractWithRelations } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";

export default function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [contract, setContract] = useState<ContractWithRelations | null>(null);
  const contractRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase
      .from("contracts")
      .select("*, customers(*), vehicles(*), installments(*)")
      .eq("id", id)
      .single()
      .then(({ data }) => setContract(data as ContractWithRelations));
  }, [id]);

  async function downloadPdf() {
    if (!contractRef.current) return;
    const html2pdf = (await import("html2pdf.js")).default;
    html2pdf()
      .set({
        margin: 12,
        filename: `${contract?.contract_number || "contrato"}.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
      })
      .from(contractRef.current)
      .save();
  }

  if (!contract) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Carregando contrato...</p>
      </AppLayout>
    );
  }

  const installments = contract.installments || [];

  return (
    <AppLayout>
      <div className="no-print flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-950">{contract.contract_number}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {contract.customers?.full_name} • {contract.vehicles?.brand} {contract.vehicles?.model}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={contract.status} />
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
            <Printer className="h-4 w-4" />
            Imprimir
          </button>
          <button onClick={downloadPdf} className="inline-flex items-center gap-2 rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
            <Download className="h-4 w-4" />
            Gerar PDF
          </button>
          <Link href="/contratos-escaneados/novo" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
            <Paperclip className="h-4 w-4" />
            Anexar
          </Link>
        </div>
      </div>

      <section className="no-print mt-5 grid gap-3 md:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase text-slate-500">Valor total</p>
          <p className="mt-2 font-bold text-slate-950">{money(contract.total_value)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase text-slate-500">Entrada</p>
          <p className="mt-2 font-bold text-slate-950">{money(contract.down_payment)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase text-slate-500">Em aberto</p>
          <p className="mt-2 font-bold text-slate-950">{money(contract.financed_value)}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <p className="text-xs font-semibold uppercase text-slate-500">Próximo vencimento</p>
          <p className="mt-2 font-bold text-slate-950">{dateBR(contract.next_due_date)}</p>
        </div>
      </section>

      <section ref={contractRef} className="print-contract mt-5 rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-900">{contract.rendered_content}</pre>
      </section>

      <section className="no-print mt-6">
        <h3 className="mb-3 font-bold text-slate-950">Parcelas e vencimentos</h3>
        <InstallmentsTable initialInstallments={installments} />
      </section>
    </AppLayout>
  );
}
