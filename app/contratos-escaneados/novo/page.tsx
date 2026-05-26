import { AppLayout } from "@/components/AppLayout";
import { ScannedContractUpload } from "@/components/ScannedContractUpload";

export default function NewScannedContractPage() {
  return (
    <AppLayout>
      <h2 className="mb-5 text-lg font-bold text-slate-950">Novo contrato escaneado</h2>
      <ScannedContractUpload />
    </AppLayout>
  );
}
