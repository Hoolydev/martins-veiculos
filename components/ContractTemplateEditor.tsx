"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { defaultContractTemplate, contractVariables, renderContract } from "@/lib/contract-template";
import { supabase } from "@/lib/supabase";
import type { ContractTemplate, Customer, Vehicle } from "@/lib/types";

export function ContractTemplateEditor() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [template, setTemplate] = useState<ContractTemplate | null>(null);
  const [content, setContent] = useState(defaultContractTemplate);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [customerId, setCustomerId] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([
      supabase.from("contract_templates").select("*").eq("is_default", true).maybeSingle(),
      supabase.from("customers").select("*").order("created_at", { ascending: false }).limit(20),
      supabase.from("vehicles").select("*").order("created_at", { ascending: false }).limit(20)
    ]).then(([templateResult, customersResult, vehiclesResult]) => {
      if (templateResult.data) {
        setTemplate(templateResult.data);
        setContent(templateResult.data.content);
      }
      setCustomers(customersResult.data || []);
      setVehicles(vehiclesResult.data || []);
    });
  }, []);

  async function save() {
    setMessage("");
    const payload = { name: "Modelo padrão", content, is_default: true };
    const result = template
      ? await supabase.from("contract_templates").update(payload).eq("id", template.id).select("*").single()
      : await supabase.from("contract_templates").insert(payload).select("*").single();

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setTemplate(result.data);
    setMessage("Modelo salvo com sucesso.");
  }

  function insertVariable(variable: string) {
    const input = textareaRef.current;
    if (!input) {
      setContent((current) => `${current} ${variable}`);
      return;
    }
    const start = input.selectionStart;
    const end = input.selectionEnd;
    setContent((current) => `${current.slice(0, start)}${variable}${current.slice(end)}`);
    window.requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + variable.length, start + variable.length);
    });
  }

  const previewCustomer = customers.find((customer) => customer.id === customerId) || customers[0];
  const previewVehicle = vehicles.find((vehicle) => vehicle.id === vehicleId) || vehicles.find((vehicle) => vehicle.customer_id === previewCustomer?.id) || vehicles[0];
  const preview = previewCustomer && previewVehicle ? renderContract({ customer: previewCustomer, vehicle: previewVehicle, template: content }) : content;

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Este modelo é apenas um template inicial e deve ser revisado por um advogado antes do uso oficial.
      </div>
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="font-bold text-slate-950">Modelo de Contrato</h2>
          <div className="flex gap-2">
            <button onClick={() => setContent(defaultContractTemplate)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold">
              <RotateCcw className="h-4 w-4" />
              Restaurar
            </button>
            <button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
              <Save className="h-4 w-4" />
              Salvar
            </button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {contractVariables.map((variable) => (
            <button key={variable} onClick={() => insertVariable(variable)} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700">
              {variable}
            </button>
          ))}
        </div>
        <textarea ref={textareaRef} value={content} onChange={(event) => setContent(event.target.value)} rows={20} className="mt-4 w-full rounded-lg border border-slate-200 p-3 font-mono text-sm outline-none ring-wine-200 focus:ring-4" />
        {message ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p> : null}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Pré-visualizar com dados reais</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <select value={customerId} onChange={(event) => setCustomerId(event.target.value)} className="rounded-lg border border-slate-200 px-3 py-3 text-sm">
            <option value="">Cliente mais recente</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.full_name}
              </option>
            ))}
          </select>
          <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)} className="rounded-lg border border-slate-200 px-3 py-3 text-sm">
            <option value="">Veículo mais recente</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.brand} {vehicle.model}
              </option>
            ))}
          </select>
        </div>
        <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800">{preview}</pre>
      </section>
    </div>
  );
}
