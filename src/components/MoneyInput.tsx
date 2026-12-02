import { formatMXN, parseDigits } from "../lib/format";

interface MoneyInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}

/** Campo de pesos: el usuario escribe dígitos y se muestra como $100,000. */
export default function MoneyInput({ id, label, value, onChange }: MoneyInputProps) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="field__input"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatMXN(value)}
        onChange={(e) => onChange(parseDigits(e.target.value))}
      />
    </div>
  );
}
