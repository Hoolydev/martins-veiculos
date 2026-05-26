"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { buildInstallmentDates, contractNumber } from "@/lib/utils";
import { defaultContractTemplate, renderContract } from "@/lib/contract-template";
import type { ContractTemplate, Customer, Vehicle } from "@/lib/types";

export function ContractForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCustomer = searchParams.get("customer_id") || "";
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [customerId, setCustomerId] = useState(preselectedCustomer);
  const [vehicleId, setVehicleId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      supabase.from("customers").select("*").order("full_name"),
      supabase.from("vehicles").select("*").order("created_at", { ascending: false }),
      supabase.from("contract_templates").select("*").order("created_at", { ascending: false })
    ]).then(([customersResult, vehiclesResult, templatesResult]) => {
      setCustomers(customersResult.data || []);
      setVehicles(vehiclesResult.data || []);
      setTemplates(templatesResult.data || []);
    });
  }, []);

  const customerVehicles = useMemo(() => vehicles.filter((vehicle) => !customerId || vehicle.customer_id === customerId), [vehicles, customerId]);
  const selectedCustomer = customers.find((customer) => customer.id === customerId);
  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === vehicleId);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedCustomer || !selectedVehicle) {
      setMessage("Selecione cliente e veículo.");
      return;
    }

    setLoading(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const selectedTemplate = templates.find((template) => template.id === formData.get("template_id"));
    const templateContent = selectedTemplate?.content || defaultContractTemplate;
    const renderedContent = renderContract({
      customer: selectedCustomer,
      vehicle: selectedVehicle,
      template: templateContent
    });
    const newContractNumber = contractNumber();

    const { data: contract, error } = await supabase
      .from("contracts")
      .insert({
        customer_id: selectedCustomer.id,
        vehicle_id: selectedVehicle.id,
        contract_number: newContractNumber,
        template_content: templateContent,
        rendered_content: renderedContent,
        total_value: selectedVehicle.sale_value,
        down_payment: selectedVehicle.down_payment,
        financed_value: selectedVehicle.financed_value,
        installments_count: selectedVehicle.installments_count,
        status: "ativo",
        signed_at: new Date().toISOString(),
        next_due_date: selectedVehicle.first_due_date
      })
      .select("*")
      .single();

    if (error || !contract) {
      setLoading(false);
      setMessage(error?.message || "Não foi possível criar o contrato.");
      return;
    }

    const dueDates = buildInstallmentDates(selectedVehicle.first_due_date, selectedVehicle.installments_count);
    const installments = dueDates.map((dueDate, index) => ({
      contract_id: contract.id,
      customer_id: selectedCustomer.id,
      vehicle_id: selectedVehicle.id,
      installment_number: index + 1,
      amount: selectedVehicle.installment_value,
      due_date: dueDate,
      status: "pendente"
    }));

    const installmentsResult = await supabase.from("installments").insert(installments);
    setLoading(false);

    if (installmentsResult.error) {
      setMessage(installmentsResult.error.message);
      return;
    }

    router.push(`/contratos/${contract.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Criar contrato</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Cliente
            <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} required className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none ring-wine-200 focus:ring-4">
              <option value="">Selecione</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.full_name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Veículo comprado
            <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)} required className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none ring-wine-200 focus:ring-4">
              <option value="">Selecione</option>
              {customerVehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.brand} {vehicle.model} {vehicle.plate ? `- ${vehicle.plate}` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
            Modelo de contrato
            <select name="template_id" className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none ring-wine-200 focus:ring-4">
              <option value="">Modelo padrão do sistema</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {selectedVehicle ? (
        <section className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-soft">
          <p className="font-semibold text-slate-950">Parcelas serão geradas automaticamente</p>
          <p className="mt-1">
            {selectedVehicle.installments_count} parcelas de {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(selectedVehicle.installment_value)} a partir de{" "}
            {new Date(selectedVehicle.first_due_date).toLocaleDateString("pt-BR", { timeZone: "UTC" })}.
          </p>
        </section>
      ) : null}

      {message ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{message}</p> : null}
      <button disabled={loading} className="w-full rounded-lg bg-wine-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60 md:w-auto">
        {loading ? "Criando..." : "Criar contrato e parcelas"}
      </button>
    </form>
  );
}
