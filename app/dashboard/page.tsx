"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { addDays, format, isBefore, parseISO, startOfDay } from "date-fns";
import { AlertTriangle, CalendarClock, CalendarDays, CircleDollarSign, FileText, Users } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { DashboardCard } from "@/components/DashboardCard";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import type { ContractWithRelations, Installment } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";

export default function DashboardPage() {
  const [customersCount, setCustomersCount] = useState(0);
  const [contracts, setContracts] = useState<ContractWithRelations[]>([]);
  const [installments, setInstallments] = useState<Installment[]>([]);

  useEffect(() => {
    Promise.all([
      supabase.from("customers").select("id", { count: "exact", head: true }),
      supabase.from("contracts").select("*, customers(*), vehicles(*)").order("created_at", { ascending: false }).limit(8),
      supabase.from("installments").select("*").neq("status", "paga")
    ]).then(([customersResult, contractsResult, installmentsResult]) => {
      setCustomersCount(customersResult.count || 0);
      setContracts((contractsResult.data || []) as ContractWithRelations[]);
      setInstallments((installmentsResult.data || []) as Installment[]);
    });
  }, []);

  const today = format(new Date(), "yyyy-MM-dd");
  const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const activeContracts = contracts.filter((contract) => contract.status === "ativo").length;
  const dueToday = installments.filter((item) => item.due_date === today).length;
  const dueTomorrow = installments.filter((item) => item.due_date === tomorrow).length;
  const overdue = installments.filter((item) => isBefore(parseISO(item.due_date), startOfDay(new Date()))).length;
  const openTotal = useMemo(() => installments.reduce((sum, item) => sum + Number(item.amount || 0), 0), [installments]);

  return (
    <AppLayout>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <DashboardCard title="Total de clientes" value={customersCount} icon={Users} />
        <DashboardCard title="Contratos ativos" value={activeContracts} icon={FileText} tone="green" />
        <DashboardCard title="Vencendo amanhã" value={dueTomorrow} icon={CalendarDays} tone="amber" />
        <DashboardCard title="Vencendo hoje" value={dueToday} icon={CalendarClock} tone="wine" />
        <DashboardCard title="Contratos vencidos" value={overdue} icon={AlertTriangle} tone="red" />
        <DashboardCard title="Total em aberto" value={money(openTotal)} icon={CircleDollarSign} tone="slate" />
      </div>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold text-slate-950">Últimos contratos cadastrados</h2>
          <Link href="/contratos/novo" className="rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
            Novo contrato
          </Link>
        </div>
        <div className="mt-4 grid gap-3">
          {contracts.map((contract) => (
            <Link key={contract.id} href={`/contratos/${contract.id}`} className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{contract.customers?.full_name || "Cliente não informado"}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {contract.vehicles?.brand} {contract.vehicles?.model} • {contract.contract_number}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={contract.status} />
                  <span className="text-sm font-semibold text-slate-700">{dateBR(contract.next_due_date)}</span>
                </div>
              </div>
            </Link>
          ))}
          {contracts.length === 0 ? <p className="text-sm text-slate-500">Nenhum contrato cadastrado ainda.</p> : null}
        </div>
      </section>
    </AppLayout>
  );
}
