type FormFieldProps = {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number | null;
  required?: boolean;
  placeholder?: string;
  textarea?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
};

export function FormField({ label, name, type = "text", defaultValue, required, placeholder, textarea, inputMode }: FormFieldProps) {
  const className = "mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none ring-wine-200 focus:ring-4";

  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {textarea ? (
        <textarea name={name} defaultValue={String(defaultValue || "")} placeholder={placeholder} required={required} rows={4} className={className} />
      ) : (
        <input name={name} type={type} defaultValue={defaultValue || ""} placeholder={placeholder} required={required} inputMode={inputMode} className={className} />
      )}
    </label>
  );
}
