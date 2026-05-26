import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  ativo: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  quitado: "bg-blue-50 text-blue-700 ring-blue-200",
  vencido: "bg-red-50 text-red-700 ring-red-200",
  vencida: "bg-red-50 text-red-700 ring-red-200",
  cancelado: "bg-slate-100 text-slate-700 ring-slate-200",
  pendente: "bg-amber-50 text-amber-700 ring-amber-200",
  paga: "bg-emerald-50 text-emerald-700 ring-emerald-200"
};

export function StatusBadge({ status }: { status?: string | null }) {
  const label = status || "sem status";

  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1", styles[label] || styles.pendente)}>
      {label}
    </span>
  );
}
