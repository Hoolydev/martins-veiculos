"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { nullableString } from "@/lib/utils";
import type { Customer } from "@/lib/types";
import { FormField } from "./FormField";

export function CustomerForm({ customer }: { customer?: Customer }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      full_name: String(formData.get("full_name") || "").trim(),
      cpf: nullableString(formData.get("cpf")),
      rg: nullableString(formData.get("rg")),
      phone: nullableString(formData.get("phone")),
      whatsapp: nullableString(formData.get("whatsapp")),
      email: nullableString(formData.get("email")),
      address: nullableString(formData.get("address")),
      city: nullableString(formData.get("city")),
      state: nullableString(formData.get("state")),
      zip_code: nullableString(formData.get("zip_code")),
      reference_1_name: nullableString(formData.get("reference_1_name")),
      reference_1_phone: nullableString(formData.get("reference_1_phone")),
      reference_1_relationship: nullableString(formData.get("reference_1_relationship")),
      reference_2_name: nullableString(formData.get("reference_2_name")),
      reference_2_phone: nullableString(formData.get("reference_2_phone")),
      reference_2_relationship: nullableString(formData.get("reference_2_relationship")),
      notes: nullableString(formData.get("notes"))
    };

    const result = customer
      ? await supabase.from("customers").update(payload).eq("id", customer.id).select("id").single()
      : await supabase.from("customers").insert(payload).select("id").single();

    setLoading(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    router.push(`/clientes/${result.data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Dados do cliente</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <FormField label="Nome completo" name="full_name" defaultValue={customer?.full_name} required />
          <FormField label="CPF" name="cpf" defaultValue={customer?.cpf} inputMode="numeric" />
          <FormField label="RG" name="rg" defaultValue={customer?.rg} />
          <FormField label="Telefone" name="phone" defaultValue={customer?.phone} inputMode="tel" />
          <FormField label="WhatsApp" name="whatsapp" defaultValue={customer?.whatsapp} inputMode="tel" />
          <FormField label="E-mail" name="email" type="email" defaultValue={customer?.email} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Endereço</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <FormField label="Endereço completo" name="address" defaultValue={customer?.address} />
          <FormField label="Cidade" name="city" defaultValue={customer?.city} />
          <FormField label="Estado" name="state" defaultValue={customer?.state} />
          <FormField label="CEP" name="zip_code" defaultValue={customer?.zip_code} inputMode="numeric" />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Referências pessoais</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <FormField label="Referência 1 - Nome" name="reference_1_name" defaultValue={customer?.reference_1_name} />
          <FormField label="Referência 1 - Telefone" name="reference_1_phone" defaultValue={customer?.reference_1_phone} inputMode="tel" />
          <FormField label="Referência 1 - Parentesco" name="reference_1_relationship" defaultValue={customer?.reference_1_relationship} />
          <FormField label="Referência 2 - Nome" name="reference_2_name" defaultValue={customer?.reference_2_name} />
          <FormField label="Referência 2 - Telefone" name="reference_2_phone" defaultValue={customer?.reference_2_phone} inputMode="tel" />
          <FormField label="Referência 2 - Parentesco" name="reference_2_relationship" defaultValue={customer?.reference_2_relationship} />
        </div>
        <div className="mt-4">
          <FormField label="Observações internas" name="notes" defaultValue={customer?.notes} textarea />
        </div>
      </section>

      {message ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{message}</p> : null}
      <button disabled={loading} className="w-full rounded-lg bg-wine-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60 md:w-auto">
        {loading ? "Salvando..." : "Salvar cliente"}
      </button>
    </form>
  );
}
