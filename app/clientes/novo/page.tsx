import { AppLayout } from "@/components/AppLayout";
import { CustomerForm } from "@/components/CustomerForm";

export default function NewCustomerPage() {
  return (
    <AppLayout>
      <h2 className="mb-5 text-lg font-bold text-slate-950">Novo cliente</h2>
      <CustomerForm />
    </AppLayout>
  );
}
