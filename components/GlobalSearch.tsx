"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
};

export function GlobalSearch() {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      const query = term.trim();
      if (query.length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      const like = `%${query}%`;
      const [customers, vehicles, contracts] = await Promise.all([
        supabase.from("customers").select("id, full_name, cpf, phone, whatsapp").or(`full_name.ilike.${like},cpf.ilike.${like},phone.ilike.${like},whatsapp.ilike.${like}`).limit(5),
        supabase.from("vehicles").select("id, customer_id, brand, model, plate").or(`brand.ilike.${like},model.ilike.${like},plate.ilike.${like}`).limit(5),
        supabase.from("contracts").select("id, customer_id, contract_number").ilike("contract_number", like).limit(5)
      ]);

      const mapped: SearchResult[] = [
        ...((customers.data || []).map((item) => ({
          id: `customer-${item.id}`,
          title: item.full_name,
          subtitle: [item.cpf, item.whatsapp || item.phone].filter(Boolean).join(" • "),
          href: `/clientes/${item.id}`
        })) as SearchResult[]),
        ...((vehicles.data || []).map((item) => ({
          id: `vehicle-${item.id}`,
          title: `${item.brand} ${item.model}`,
          subtitle: item.plate || "Veículo cadastrado",
          href: `/clientes/${item.customer_id}`
        })) as SearchResult[]),
        ...((contracts.data || []).map((item) => ({
          id: `contract-${item.id}`,
          title: item.contract_number,
          subtitle: "Contrato",
          href: `/contratos/${item.id}`
        })) as SearchResult[])
      ];

      setResults(mapped);
      setLoading(false);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [term]);

  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        placeholder="Buscar cliente, CPF, telefone, placa..."
        className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none ring-wine-200 focus:ring-4"
      />
      {(results.length > 0 || loading) && (
        <div className="absolute left-0 right-0 top-12 z-30 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
          {loading ? <p className="p-3 text-sm text-slate-500">Buscando...</p> : null}
          {results.map((result) => (
            <Link key={result.id} href={result.href} onClick={() => setTerm("")} className="block border-b border-slate-100 p-3 last:border-0 hover:bg-slate-50">
              <p className="text-sm font-semibold text-slate-900">{result.title}</p>
              <p className="mt-1 text-xs text-slate-500">{result.subtitle}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
