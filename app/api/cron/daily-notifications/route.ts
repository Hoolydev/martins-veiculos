import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";
import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase-admin";
import { sendUazapiMessage } from "@/lib/uazapi";

type NotificationType = "amanha" | "hoje" | "vencida";

type InstallmentRow = {
  id: string;
  customer_id: string;
  vehicle_id: string;
  installment_number: number;
  amount: number;
  due_date: string;
  customers: {
    full_name: string;
    phone: string | null;
    whatsapp: string | null;
  } | null;
  vehicles: {
    brand: string;
    model: string;
    plate: string | null;
  } | null;
};

function money(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

function dateBR(value: string) {
  return parseISO(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function messageFor(type: NotificationType, row: InstallmentRow) {
  const customer = row.customers;
  const vehicle = row.vehicles;
  const common = `Cliente: ${customer?.full_name || "-"}
Telefone: ${customer?.whatsapp || customer?.phone || "-"}
Veículo: ${[vehicle?.brand, vehicle?.model, vehicle?.plate].filter(Boolean).join(" ")}
Parcela: ${row.installment_number}
Valor: ${money(row.amount)}
Vencimento: ${dateBR(row.due_date)}`;

  if (type === "amanha") {
    return `Olá, Martins Veículos. Existem parcelas com vencimento para amanhã.

${common}

Acesse o sistema para visualizar o contrato.`;
  }

  if (type === "hoje") {
    return `Olá, Martins Veículos. Existem parcelas vencendo hoje.

${common}

Recomendado realizar a cobrança hoje.`;
  }

  const days = differenceInCalendarDays(startOfDay(new Date()), parseISO(row.due_date));
  return `Olá, Martins Veículos. Existem parcelas vencidas no sistema.

${common}
Dias em atraso: ${days}

Verifique o contrato e realize a cobrança.`;
}

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ownerNumber = process.env.OWNER_WHATSAPP_NUMBER;
  if (!ownerNumber) {
    return NextResponse.json({ error: "OWNER_WHATSAPP_NUMBER is missing" }, { status: 500 });
  }

  const supabase = createSupabaseAdmin();
  const today = format(new Date(), "yyyy-MM-dd");
  const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const { data: settings } = await supabase.from("app_settings").select("*").limit(1).maybeSingle();

  const { data, error } = await supabase
    .from("installments")
    .select("id, customer_id, vehicle_id, installment_number, amount, due_date, customers(full_name, phone, whatsapp), vehicles(brand, model, plate)")
    .neq("status", "paga")
    .lte("due_date", tomorrow)
    .order("due_date");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data || []) as unknown as InstallmentRow[];
  const sent: Array<{ installment_id: string; type: NotificationType }> = [];
  const skipped: Array<{ installment_id: string; type: NotificationType }> = [];

  for (const row of rows) {
    const type: NotificationType = row.due_date === tomorrow ? "amanha" : row.due_date === today ? "hoje" : "vencida";
    if (type === "amanha" && settings?.notify_tomorrow === false) continue;
    if (type === "hoje" && settings?.notify_today === false) continue;
    if (type === "vencida" && settings?.notify_overdue === false) continue;

    const { data: existingLog } = await supabase
      .from("notification_logs")
      .select("id")
      .eq("installment_id", row.id)
      .eq("notification_type", type)
      .gte("sent_at", `${today}T00:00:00`)
      .lt("sent_at", `${today}T23:59:59`)
      .maybeSingle();

    if (existingLog) {
      skipped.push({ installment_id: row.id, type });
      continue;
    }

    const message = messageFor(type, row);
    try {
      const providerResponse = await sendUazapiMessage({ to: ownerNumber, message });
      await supabase.from("notification_logs").insert({
        installment_id: row.id,
        customer_id: row.customer_id,
        notification_type: type,
        sent_to: ownerNumber,
        message,
        provider_response: providerResponse
      });
      sent.push({ installment_id: row.id, type });
    } catch (sendError) {
      await supabase.from("notification_logs").insert({
        installment_id: row.id,
        customer_id: row.customer_id,
        notification_type: type,
        sent_to: ownerNumber,
        message,
        provider_response: { error: sendError instanceof Error ? sendError.message : String(sendError) }
      });
    }
  }

  return NextResponse.json({ sent, skipped, checked: rows.length });
}
