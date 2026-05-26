"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Car, FileText, Plus } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import type { Contract, Customer, Installment, ScannedContract, Vehicle } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";

type Detail = Customer & {
  vehicles: Vehicle[];
  contracts: Contract[];
  installments: Installment[];
  scanned_contracts: ScannedContract[];
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [customer, setCustomer] = useState<Detail | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from("customers").select("*").eq("id", id).single(),
      supabase.from("vehicles").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
      supabase.from("contracts").select("*").eq("customer_id", id).order("created_at", { ascending: false }),
      supabase.from("installments").select("*").eq("customer_id", id).order("due_date"),
      supabase.from("scanned_contracts").select("*").eq("customer_id", id).order("created_at", { ascending: false })
    ]).then(([customerResult, vehiclesResult, contractsResult, installmentsResult, scannedResult]) => {
      if (!customerResult.data) return;
      setCustomer({
        ...customerResult.data,
        vehicles: vehiclesResult.data || [],
        contracts: contractsResult.data || [],
        installments: installmentsResult.data || [],
        scanned_contracts: scannedResult.data || []
      });
    });
  }, [id]);

  if (!customer) {
    return (
      <AppLayout>
        <p className="text-sm text-slate-500">Carregando cliente...</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-950">{customer.full_name}</h2>
          <p className="mt-1 text-sm text-slate-500">{[customer.cpf, customer.whatsapp || customer.phone].filter(Boolean).join(" • ")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/veiculos/novo?customer_id=${customer.id}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
            <Car className="h-4 w-4" />
            Veículo
          </Link>
          <Link href={`/contratos/novo?customer_id=${customer.id}`} className="inline-flex items-center gap-2 rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
            <Plus className="h-4 w-4" />
            Contrato
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <h3 className="font-bold text-slate-950">Dados e endereço</h3>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <p>RG: {customer.rg || "-"}</p>
            <p>E-mail: {customer.email || "-"}</p>
            <p>Endereço: {[customer.address, customer.city, customer.state, customer.zip_code].filter(Boolean).join(", ") || "-"}</p>
            <p>Observações: {customer.notes || "-"}</p>
          </div>
        </section>
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <h3 className="font-bold text-slate-950">Referências</h3>
          <div className="mt-3 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
            <p>{[customer.reference_1_name, customer.reference_1_phone, customer.reference_1_relationship].filter(Boolean).join(" • ") || "Referência 1 não informada"}</p>
            <p>{[customer.reference_2_name, customer.reference_2_phone, customer.reference_2_relationship].filter(Boolean).join(" • ") || "Referência 2 não informada"}</p>
          </div>
        </section>
      </div>

      <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h3 className="font-bold text-slate-950">Veículos comprados</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {customer.vehicles.map((vehicle) => (
            <div key={vehicle.id} className="rounded-lg border border-slate-200 p-3">
              <p className="font-semibold text-slate-950">{vehicle.brand} {vehicle.model}</p>
              <p className="mt-1 text-sm text-slate-500">{vehicle.plate || "Sem placa"} • {money(vehicle.sale_value)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h3 className="font-bold text-slate-950">Contratos</h3>
        <div className="mt-3 grid gap-3">
          {customer.contracts.map((contract) => (
            <Link key={contract.id} href={`/contratos/${contract.id}`} className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-slate-950">{contract.contract_number}</p>
                <p className="text-sm text-slate-500">Próximo vencimento: {dateBR(contract.next_due_date)}</p>
              </div>
              <StatusBadge status={contract.status} />
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h3 className="font-bold text-slate-950">Parcelas</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {customer.installments.map((installment) => (
            <div key={installment.id} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">Parcela {installment.installment_number}</p>
                <StatusBadge status={installment.status} />
              </div>
              <p className="mt-2 text-sm text-slate-500">{dateBR(installment.due_date)} • {money(installment.amount)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-bold text-slate-950">Contratos escaneados</h3>
          <Link href="/contratos-escaneados/novo" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">
            <FileText className="h-4 w-4" />
            Anexar
          </Link>
        </div>
        <div className="mt-3 grid gap-3">
          {customer.scanned_contracts.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 p-3">
              <p className="font-semibold">{item.file_name}</p>
              <p className="mt-1 text-sm text-slate-500">{dateBR(item.manual_due_date)} • {money(item.manual_amount)}</p>
            </div>
          ))}
        </div>
      </section>
    </AppLayout>
  );
}
