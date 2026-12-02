interface PercentInputProps {
  id: string;
  label: string;
  /** fracción 0–1 */
  value: number;
  onChange: (value: number) => void;
}

/** Campo de porcentaje: el usuario escribe dígitos (0–100) y se muestra como 25%. */
export default function PercentInput({ id, label, value, onChange }: PercentInputProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field__input"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={`${Math.round(value * 100)}%`}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "");
          onChange(Math.min(100, digits ? Number(digits) : 0) / 100);
        }}
      />
    </div>
  );
}
