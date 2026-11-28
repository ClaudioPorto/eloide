type FieldProps = {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  minLength?: number;
};

export function Field({
  name,
  label,
  type = "text",
  autoComplete,
  minLength,
}: FieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className="min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100"
      />
    </div>
  );
}

type FieldCompactProps = {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  required?: boolean;
};

export function FieldCompact({
  name,
  label,
  type = "text",
  placeholder,
  value,
  defaultValue,
  onChange,
  required = true,
}: FieldCompactProps) {
  return (
    <label className="block text-xs">
      <span className="mb-2 block font-semibold text-slate-700">{label}</span>
      <input
        name={name}
        type={type}
        required={required && name !== "description"}
        placeholder={placeholder}
        {...(onChange && value !== undefined ? { value } : {})}
        {...(!onChange && defaultValue !== undefined ? { defaultValue } : {})}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100"
      />
    </label>
  );
}

export function Card({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold text-slate-950">{value}</p>
    </article>
  );
}

export function Submit({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="min-h-12 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Aguarde..." : label}
    </button>
  );
}
