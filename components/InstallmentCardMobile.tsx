"use client";

import type { Installment } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";
import { StatusBadge } from "./StatusBadge";

type InstallmentCardMobileProps = {
  installment: Installment;
  onPaid: (installment: Installment) => void;
  onPending: (installment: Installment) => void;
  onEdit: (installment: Installment) => void;
};

export function InstallmentCardMobile({ installment, onPaid, onPending, onEdit }: InstallmentCardMobileProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft md:hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-slate-950">Parcela {installment.installment_number}</p>
          <p className="mt-1 text-sm text-slate-500">{dateBR(installment.due_date)}</p>
        </div>
        <StatusBadge status={installment.status} />
      </div>
      <p className="mt-3 text-lg font-bold text-slate-950">{money(installment.amount)}</p>
      {installment.notes ? <p className="mt-2 text-sm text-slate-600">{installment.notes}</p> : null}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <button onClick={() => onPaid(installment)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">
          Paga
        </button>
        <button onClick={() => onPending(installment)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
          Pendente
        </button>
        <button onClick={() => onEdit(installment)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">
          Editar
        </button>
      </div>
    </div>
  );
}
