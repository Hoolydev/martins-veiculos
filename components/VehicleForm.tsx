"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { nullableString, numberValue } from "@/lib/utils";
import type { Customer } from "@/lib/types";
import { FormField } from "./FormField";

export function VehicleForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCustomer = searchParams.get("customer_id") || "";
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.from("customers").select("*").order("full_name").then(({ data }) => setCustomers(data || []));
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      customer_id: String(formData.get("customer_id")),
      brand: String(formData.get("brand") || "").trim(),
      model: String(formData.get("model") || "").trim(),
      manufacture_year: numberValue(formData.get("manufacture_year")) || null,
      model_year: numberValue(formData.get("model_year")) || null,
      color: nullableString(formData.get("color")),
      plate: nullableString(formData.get("plate")),
      renavam: nullableString(formData.get("renavam")),
      chassis: nullableString(formData.get("chassis")),
      mileage: numberValue(formData.get("mileage")) || null,
      sale_value: numberValue(formData.get("sale_value")),
      down_payment: numberValue(formData.get("down_payment")),
      financed_value: numberValue(formData.get("financed_value")),
      installments_count: numberValue(formData.get("installments_count")),
      installment_value: numberValue(formData.get("installment_value")),
      first_due_date: String(formData.get("first_due_date")),
      due_day: numberValue(formData.get("due_day")) || null,
      notes: nullableString(formData.get("notes"))
    };

    const { data, error } = await supabase.from("vehicles").insert(payload).select("customer_id").single();
    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    router.push(`/clientes/${data.customer_id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Cliente e veículo</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Cliente
            <select name="customer_id" defaultValue={preselectedCustomer} required className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none ring-wine-200 focus:ring-4">
              <option value="">Selecione</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.full_name}
                </option>
              ))}
            </select>
          </label>
          <FormField label="Marca" name="brand" required />
          <FormField label="Modelo" name="model" required />
          <FormField label="Ano fabricação" name="manufacture_year" type="number" />
          <FormField label="Ano modelo" name="model_year" type="number" />
          <FormField label="Cor" name="color" />
          <FormField label="Placa" name="plate" />
          <FormField label="Renavam" name="renavam" />
          <FormField label="Chassi" name="chassis" />
          <FormField label="Quilometragem" name="mileage" type="number" />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Venda na promissória</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <FormField label="Valor de venda" name="sale_value" required inputMode="decimal" />
          <FormField label="Valor de entrada" name="down_payment" inputMode="decimal" />
          <FormField label="Valor financiado" name="financed_value" required inputMode="decimal" />
          <FormField label="Quantidade de parcelas" name="installments_count" type="number" required />
          <FormField label="Valor da parcela" name="installment_value" required inputMode="decimal" />
          <FormField label="Data da primeira parcela" name="first_due_date" type="date" required />
          <FormField label="Dia de vencimento" name="due_day" type="number" />
        </div>
        <div className="mt-4">
          <FormField label="Observações do veículo" name="notes" textarea />
        </div>
      </section>

      {message ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{message}</p> : null}
      <button disabled={loading} className="w-full rounded-lg bg-wine-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60 md:w-auto">
        {loading ? "Salvando..." : "Salvar veículo"}
      </button>
    </form>
  );
}
