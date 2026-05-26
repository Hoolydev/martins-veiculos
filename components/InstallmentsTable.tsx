"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Installment } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";
import { InstallmentCardMobile } from "./InstallmentCardMobile";
import { StatusBadge } from "./StatusBadge";

export function InstallmentsTable({ initialInstallments }: { initialInstallments: Installment[] }) {
  const [installments, setInstallments] = useState(initialInstallments);
  const [message, setMessage] = useState("");

  async function updateInstallment(id: string, payload: Partial<Installment>) {
    const { data, error } = await supabase.from("installments").update(payload).eq("id", id).select("*").single();
    if (error) {
      setMessage(error.message);
      return;
    }
    setInstallments((current) => current.map((item) => (item.id === id ? data : item)));
  }

  function editInstallment(installment: Installment) {
    const dueDate = window.prompt("Nova data de vencimento (AAAA-MM-DD):", installment.due_date);
    const notes = window.prompt("Observação:", installment.notes || "");
    updateInstallment(installment.id, {
      due_date: dueDate || installment.due_date,
      notes: notes || null
    });
  }

  return (
    <section className="space-y-3">
      {message ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{message}</p> : null}
      <div className="space-y-3 md:hidden">
        {installments.map((installment) => (
          <InstallmentCardMobile
            key={installment.id}
            installment={installment}
            onPaid={(item) => updateInstallment(item.id, { status: "paga", paid_at: new Date().toISOString() })}
            onPending={(item) => updateInstallment(item.id, { status: "pendente", paid_at: null })}
            onEdit={editInstallment}
          />
        ))}
      </div>
      <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Parcela</th>
              <th className="p-3">Valor</th>
              <th className="p-3">Vencimento</th>
              <th className="p-3">Status</th>
              <th className="p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {installments.map((installment) => (
              <tr key={installment.id} className="border-t border-slate-100">
                <td className="p-3 font-semibold">{installment.installment_number}</td>
                <td className="p-3">{money(installment.amount)}</td>
                <td className="p-3">{dateBR(installment.due_date)}</td>
                <td className="p-3">
                  <StatusBadge status={installment.status} />
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => updateInstallment(installment.id, { status: "paga", paid_at: new Date().toISOString() })} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">
                      Paga
                    </button>
                    <button onClick={() => updateInstallment(installment.id, { status: "pendente", paid_at: null })} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">
                      Pendente
                    </button>
                    <button onClick={() => editInstallment(installment)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">
                      Editar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
