import { useId, type ReactNode } from "react";

interface StepperProps {
  label: string;
  /** texto pequeño bajo la etiqueta */
  hint?: ReactNode;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}

/** Contador con botones − y +. */
export default function Stepper({ label, hint, value, min = 0, max, onChange }: StepperProps) {
  const id = useId();
  return (
    <div className="stepper" role="group" aria-labelledby={id}>
      <div className="stepper__text">
        <span id={id} className="stepper__label">{label}</span>
        {hint && <span className="stepper__hint">{hint}</span>}
      </div>
      <div className="stepper__controls">
        <button type="button" className="stepper__button" aria-label="Disminuir" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output className="stepper__value" aria-live="polite">{value}</output>
        <button type="button" className="stepper__button" aria-label="Aumentar" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}
