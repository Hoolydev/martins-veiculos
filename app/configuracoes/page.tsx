"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { supabase } from "@/lib/supabase";

type AppSetting = {
  id: string;
  store_name: string | null;
  owner_whatsapp: string | null;
  notify_tomorrow: boolean;
  notify_today: boolean;
  notify_overdue: boolean;
  notification_text: string | null;
};

export default function SettingsPage() {
  const [setting, setSetting] = useState<AppSetting | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    supabase.from("app_settings").select("*").limit(1).maybeSingle().then(({ data }) => setSetting(data));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      store_name: String(formData.get("store_name") || "Martins Veículos"),
      owner_whatsapp: String(formData.get("owner_whatsapp") || ""),
      notify_tomorrow: formData.get("notify_tomorrow") === "on",
      notify_today: formData.get("notify_today") === "on",
      notify_overdue: formData.get("notify_overdue") === "on",
      notification_text: String(formData.get("notification_text") || "")
    };

    const result = setting
      ? await supabase.from("app_settings").update(payload).eq("id", setting.id).select("*").single()
      : await supabase.from("app_settings").insert(payload).select("*").single();

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    setSetting(result.data);
    setMessage("Configurações salvas.");
  }

  return (
    <AppLayout>
      <form onSubmit={save} className="space-y-5">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <h2 className="font-bold text-slate-950">Configurações da loja</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-semibold text-slate-700">
              Nome da loja
              <input name="store_name" defaultValue={setting?.store_name || "Martins Veículos"} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              WhatsApp do dono
              <input name="owner_whatsapp" defaultValue={setting?.owner_whatsapp || ""} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm" />
            </label>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
          <h2 className="font-bold text-slate-950">Notificações via Uazapi</h2>
          <p className="mt-2 text-sm text-slate-600">
            Para produção, configure `UAZAPI_BASE_URL`, `UAZAPI_TOKEN`, `OWNER_WHATSAPP_NUMBER` e `CRON_SECRET` na Vercel. O token não é exibido na interface para proteger os dados.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm font-semibold">
              <input name="notify_tomorrow" type="checkbox" defaultChecked={setting?.notify_tomorrow ?? true} />
              Vencendo amanhã
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm font-semibold">
              <input name="notify_today" type="checkbox" defaultChecked={setting?.notify_today ?? true} />
              Vencendo hoje
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm font-semibold">
              <input name="notify_overdue" type="checkbox" defaultChecked={setting?.notify_overdue ?? true} />
              Vencidas
            </label>
          </div>
          <label className="mt-4 block text-sm font-semibold text-slate-700">
            Texto padrão das notificações
            <textarea name="notification_text" rows={5} defaultValue={setting?.notification_text || "Acesse o sistema para visualizar o contrato."} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-3 text-sm" />
          </label>
        </section>

        {message ? <p className="rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p> : null}
        <button className="w-full rounded-lg bg-wine-600 px-4 py-3 text-sm font-bold text-white md:w-auto">Salvar configurações</button>
      </form>
    </AppLayout>
  );
}
