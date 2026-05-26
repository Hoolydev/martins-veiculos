"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { nullableString, numberValue } from "@/lib/utils";
import type { Customer } from "@/lib/types";
import { FormField } from "./FormField";

export function ScannedContractUpload() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const previewRef = useRef("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.from("customers").select("*").order("full_name").then(({ data }) => setCustomers(data || []));
  }, []);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function handleFileChange(nextFile: File | null) {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
    }

    setFile(nextFile);
    if (nextFile && nextFile.type !== "application/pdf") {
      const url = URL.createObjectURL(nextFile);
      previewRef.current = url;
      setPreview(url);
      return;
    }
    setPreview("");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setMessage("Selecione um arquivo.");
      return;
    }

    setLoading(true);
    setMessage("");
    const formData = new FormData(event.currentTarget);
    let customerId = String(formData.get("customer_id") || "");

    if (!customerId) {
      const quickName = String(formData.get("quick_customer_name") || "").trim();
      if (!quickName) {
        setLoading(false);
        setMessage("Selecione um cliente ou informe um nome básico.");
        return;
      }

      const { data: customer, error: customerError } = await supabase
        .from("customers")
        .insert({
          full_name: quickName,
          phone: nullableString(formData.get("quick_customer_phone")),
          whatsapp: nullableString(formData.get("quick_customer_phone"))
        })
        .select("id")
        .single();

      if (customerError || !customer) {
        setLoading(false);
        setMessage(customerError?.message || "Não foi possível criar o cliente básico.");
        return;
      }
      customerId = customer.id;
    }

    const extension = file.name.split(".").pop() || "file";
    const path = `${customerId}/${Date.now()}.${extension}`;
    const upload = await supabase.storage.from("scanned-contracts").upload(path, file, {
      upsert: false,
      contentType: file.type
    });

    if (upload.error) {
      setLoading(false);
      setMessage(upload.error.message);
      return;
    }

    const { data: signed } = await supabase.storage.from("scanned-contracts").createSignedUrl(path, 60 * 60 * 24 * 7);
    const result = await supabase.from("scanned_contracts").insert({
      customer_id: customerId,
      file_url: path,
      file_name: file.name,
      file_type: file.type,
      manual_due_date: nullableString(formData.get("manual_due_date")),
      manual_amount: numberValue(formData.get("manual_amount")) || null,
      status: String(formData.get("status") || "ativo"),
      notes: nullableString(formData.get("notes")),
      ocr_text: null
    });

    setLoading(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    if (signed?.signedUrl) {
      window.sessionStorage.setItem("last_scanned_preview", signed.signedUrl);
    }
    router.push("/contratos-escaneados");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Contrato físico escaneado</h2>
        <label className="mt-4 flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center">
          <Camera className="h-8 w-8 text-wine-700" />
          <span className="mt-2 text-sm font-bold text-slate-900">Fotografar ou enviar PDF/imagem</span>
          <span className="mt-1 text-xs text-slate-500">No celular, a câmera traseira será aberta quando disponível.</span>
          <input
            type="file"
            name="file"
            accept="image/*,application/pdf"
            capture="environment"
            required
            className="sr-only"
            onChange={(event) => handleFileChange(event.target.files?.[0] || null)}
          />
        </label>
        {file ? <p className="mt-3 text-sm font-semibold text-slate-700">{file.name}</p> : null}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview ? <img src={preview} alt="Pré-visualização do contrato escaneado" className="mt-3 max-h-96 w-full rounded-lg object-contain" /> : null}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
        <h2 className="font-bold text-slate-950">Dados manuais</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Cliente existente
            <select name="customer_id" className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm">
              <option value="">Cadastrar cliente básico abaixo</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.full_name}
                </option>
              ))}
            </select>
          </label>
          <FormField label="Nome do cliente básico" name="quick_customer_name" />
          <FormField label="Telefone do cliente básico" name="quick_customer_phone" inputMode="tel" />
          <FormField label="Data de vencimento" name="manual_due_date" type="date" />
          <FormField label="Valor da parcela" name="manual_amount" inputMode="decimal" />
          <label className="block text-sm font-semibold text-slate-700">
            Status
            <select name="status" defaultValue="ativo" className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm">
              <option value="ativo">Ativo</option>
              <option value="quitado">Quitado</option>
              <option value="vencido">Vencido</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </label>
        </div>
        <div className="mt-4">
          <FormField label="Observações" name="notes" textarea />
        </div>
      </section>

      {message ? <p className="rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{message}</p> : null}
      <button disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-wine-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-60 md:w-auto">
        <Upload className="h-4 w-4" />
        {loading ? "Enviando..." : "Salvar contrato escaneado"}
      </button>
    </form>
  );
}
