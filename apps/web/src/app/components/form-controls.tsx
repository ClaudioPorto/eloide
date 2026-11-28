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
      <label className="mb-1 block text-sm font-medium" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className="w-full rounded-lg border border-zinc-300 px-3 py-3"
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
      <span className="mb-1 block text-zinc-600">{label}</span>
      <input
        name={name}
        type={type}
        required={required && name !== "description"}
        placeholder={placeholder}
        {...(onChange && value !== undefined ? { value } : {})}
        {...(!onChange && defaultValue !== undefined ? { defaultValue } : {})}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
      />
    </label>
  );
}

export function Card({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-lg border border-zinc-200 p-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </article>
  );
}

export function Submit({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="min-h-12 w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-60"
    >
      {loading ? "Aguarde..." : label}
    </button>
  );
}
