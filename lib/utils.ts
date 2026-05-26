import { addMonths, format, isBefore, parseISO, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { InstallmentStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function money(value?: number | null) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(Number(value || 0));
}

export function dateBR(value?: string | null) {
  if (!value) return "-";
  return format(parseISO(value), "dd/MM/yyyy", { locale: ptBR });
}

export function inputDate(value?: string | null) {
  if (!value) return "";
  return value.slice(0, 10);
}

export function numberValue(value: FormDataEntryValue | null) {
  if (!value) return 0;
  const normalized = String(value).replace(/\./g, "").replace(",", ".");
  return Number(normalized) || 0;
}

export function nullableString(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  return text ? text : null;
}

export function nextDueDate(firstDueDate: string, installmentsCount: number) {
  if (!firstDueDate || installmentsCount <= 0) return null;
  return firstDueDate;
}

export function buildInstallmentDates(firstDueDate: string, count: number) {
  const start = parseISO(firstDueDate);
  return Array.from({ length: count }, (_, index) => format(addMonths(start, index), "yyyy-MM-dd"));
}

export function installmentStatusByDate(dueDate: string, paidAt?: string | null): InstallmentStatus {
  if (paidAt) return "paga";
  return isBefore(parseISO(dueDate), startOfDay(new Date())) ? "vencida" : "pendente";
}

export function contractNumber() {
  const timestamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  return `MV-${timestamp}`;
}
