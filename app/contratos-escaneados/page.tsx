"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, ExternalLink } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import type { Customer, ScannedContract } from "@/lib/types";
import { dateBR, money } from "@/lib/utils";

type ScannedWithCustomer = ScannedContract & { customers?: Customer | null; signedUrl?: string };

export default function ScannedContractsPage() {
  const [items, setItems] = useState<ScannedWithCustomer[]>([]);

  useEffect(() => {
    supabase
      .from("scanned_contracts")
      .select("*, customers(*)")
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        const withUrls = await Promise.all(
          ((data || []) as ScannedWithCustomer[]).map(async (item) => {
            const { data: signed } = await supabase.storage.from("scanned-contracts").createSignedUrl(item.file_url, 60 * 30);
            return { ...item, signedUrl: signed?.signedUrl };
          })
        );
        setItems(withUrls);
      });
  }, []);

  return (
    <AppLayout>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-950">Contratos Escaneados</h2>
        <Link href="/contratos-escaneados/novo" className="inline-flex items-center gap-2 rounded-lg bg-wine-600 px-3 py-2 text-sm font-bold text-white">
          <Camera className="h-4 w-4" />
          Novo
        </Link>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-slate-950">{item.customers?.full_name || "Cliente não vinculado"}</p>
                <p className="mt-1 text-sm text-slate-500">{item.file_name}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>
            <p className="mt-3 text-sm text-slate-600">Vencimento: {dateBR(item.manual_due_date)}</p>
            <p className="mt-1 text-sm text-slate-600">Valor: {money(item.manual_amount)}</p>
            {item.notes ? <p className="mt-2 text-sm text-slate-500">{item.notes}</p> : null}
            {item.signedUrl ? (
              <a href={item.signedUrl} target="_blank" className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold" rel="noreferrer">
                <ExternalLink className="h-4 w-4" />
                Visualizar arquivo
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
