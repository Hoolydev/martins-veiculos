import { Suspense } from "react";
import { AppLayout } from "@/components/AppLayout";
import { VehicleForm } from "@/components/VehicleForm";

export default function NewVehiclePage() {
  return (
    <AppLayout>
      <h2 className="mb-5 text-lg font-bold text-slate-950">Novo veículo vendido</h2>
      <Suspense fallback={<p>Carregando...</p>}>
        <VehicleForm />
      </Suspense>
    </AppLayout>
  );
}
