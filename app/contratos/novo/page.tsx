import { Suspense } from "react";
import { AppLayout } from "@/components/AppLayout";
import { ContractForm } from "@/components/ContractForm";

export default function NewContractPage() {
  return (
    <AppLayout>
      <h2 className="mb-5 text-lg font-bold text-slate-950">Novo contrato</h2>
      <Suspense fallback={<p>Carregando...</p>}>
        <ContractForm />
      </Suspense>
    </AppLayout>
  );
}
