import { useEffect, useRef, useState } from "react";
import MoneyInput from "../../components/MoneyInput";
import { CASE_ASSUMPTIONS } from "../../data/case";
import { contactTotal, ME, sinceIndex, type Contact, type ContactKind, type Since } from "../../engine/real";
import { formatMXN, formatSince, MONTH_NAMES } from "../../lib/format";

interface AddContactProps {
  contacts: readonly Contact[];
  onAdd: (contact: Omit<Contact, "id">) => void;
  /** agrega y deja el formulario abierto para otro contacto del mismo presentador */
  onAddAnother: (contact: Omit<Contact, "id">) => void;
  onClose: () => void;
  /** año de ingreso a BR: nadie se conoce antes */
  startYear: number;
  /** inyectable para pruebas */
  today?: Since;
}

const currentMonth = (): Since => {
  const d = new Date();
  return { month: d.getMonth() + 1, year: d.getFullYear() };
};

const KINDS: { value: ContactKind; label: string }[] = [
  { value: "recurring", label: "Cliente recurrente" },
  { value: "project", label: "Cliente por proyecto" },
  { value: "alliance", label: "Alianza" },
  { value: "none", label: "Aún nada" },
];
const DURATIONS = [12, 24, 36, 48];

/** Pantalla 03 · Nuevo contacto (hoja inferior) */
export default function AddContact({ contacts, onAdd, onAddAnother, onClose, startYear, today = currentMonth() }: AddContactProps) {
  const [name, setName] = useState("");
  const [introducedBy, setIntroducedBy] = useState<string>(ME);
  const [kind, setKind] = useState<ContactKind>("recurring");
  const [fee, setFee] = useState<number>(CASE_ASSUMPTIONS.recurringFee);
  const [months, setMonths] = useState(12);
  const [projectAmount, setProjectAmount] = useState<number>(CASE_ASSUMPTIONS.projectFee);
  const [month, setMonth] = useState(today.month);
  const [year, setYear] = useState(today.year);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => nameRef.current?.focus(), []);

  const draft = (): Omit<Contact, "id"> => ({
    name: name.trim(),
    introducedBy,
    kind,
    amount: kind === "recurring" ? fee : kind === "project" ? projectAmount : 0,
    months: kind === "recurring" ? months : undefined,
    since: { month, year },
  });

  const total = contactTotal({ ...draft(), id: "draft" });
  const needsAmount = kind === "recurring" || kind === "project";
  const presenter = contacts.find((c) => c.id === introducedBy);
  const dateError = ((): string | null => {
    if (year < 1900 || year > today.year) return `Escribe un año entre ${startYear} y ${today.year}.`;
    if (year < startYear) return `No puede ser antes de tu ingreso a Business Republic (${startYear}).`;
    if (sinceIndex({ month, year }) > sinceIndex(today)) return "Esa fecha todavía no llega.";
    if (presenter?.since && sinceIndex({ month, year }) < sinceIndex(presenter.since)) {
      return `No puede ser antes de que conocieras a ${presenter.name} (${formatSince(presenter.since)}).`;
    }
    return null;
  })();
  const valid = name.trim().length > 0 && !dateError && (!needsAmount || draft().amount > 0);

  const leftText =
    kind === "recurring" ? `${formatMXN(fee * 12)} al año`
    : kind === "project" ? "Pago único"
    : "Sin negocio directo todavía";

  const addAnother = () => {
    const added = draft();
    onAddAnother(added);
    setLastAdded(added.name);
    setName("");
    nameRef.current?.focus();
  };

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-contact-title"
        onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}
      >
        <div className="sheet__handle" aria-hidden="true" />
        <div className="sheet__header">
          <h2 id="add-contact-title" className="sheet__title">Nuevo contacto</h2>
          <button type="button" className="sheet__close" onClick={onClose} aria-label="Cerrar">×</button>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="contact-name">Nombre o iniciales</label>
          <input
            id="contact-name"
            ref={nameRef}
            className="field__input"
            type="text"
            maxLength={30}
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="introduced-by">¿Quién te lo presentó?</label>
          <select id="introduced-by" className="field__select" value={introducedBy} onChange={(e) => setIntroducedBy(e.target.value)}>
            <option value={ME}>Lo conocí directamente</option>
            {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="field">
          <span className="field__label" id="since-label">¿Cuándo lo conociste?</span>
          <div className="field-row" role="group" aria-labelledby="since-label">
            <select aria-label="Mes" className="field__select" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {MONTH_NAMES.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
            </select>
            <input
              aria-label="Año"
              className="field__input"
              type="text"
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              aria-invalid={dateError !== null}
              value={year === 0 ? "" : String(year)}
              onChange={(e) => setYear(Number(e.target.value.replace(/\D/g, "")))}
            />
          </div>
          {dateError && <p className="field__error" role="alert">{dateError}</p>}
        </div>

        <div className="field">
          <span className="field__label" id="kind-label">¿Qué generó esta relación?</span>
          <div role="radiogroup" aria-labelledby="kind-label" className="chips">
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                role="radio"
                aria-checked={kind === k.value}
                className="chip"
                onClick={() => setKind(k.value)}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        {kind === "recurring" && (
          <div className="field-row">
            <MoneyInput id="fee" label="Fee mensual (MXN)" value={fee} onChange={setFee} />
            <div className="field">
              <label className="field__label" htmlFor="months">Duración</label>
              <select id="months" className="field__select" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
                {DURATIONS.map((m) => <option key={m} value={m}>{m} meses</option>)}
              </select>
            </div>
          </div>
        )}
        {kind === "project" && (
          <MoneyInput id="project-amount" label="Monto del proyecto (MXN)" value={projectAmount} onChange={setProjectAmount} />
        )}

        <div className="summary">
          <span>{leftText}</span>
          <strong className="summary__value" data-testid="contact-total">{formatMXN(total)} total</strong>
        </div>

        {lastAdded && <p className="sheet__status" role="status">Agregado: {lastAdded}</p>}

        <div className="sheet__actions">
          <button type="button" className="button" disabled={!valid} onClick={() => onAdd(draft())}>
            Agregar a mi red
          </button>
          <button type="button" className="button button--outline" disabled={!valid} onClick={addAnother}>
            Agregar y sumar a quien me presentó
          </button>
        </div>
      </div>
    </>
  );
}
