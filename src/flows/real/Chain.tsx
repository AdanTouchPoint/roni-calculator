import {
  ancestorsOf, chainOf, contactTotal, grade, networkBusiness, type Contact,
} from "../../engine/real";
import { formatMXN, formatSince } from "../../lib/format";
import { ORIGIN_PHRASE, ORIGIN_TITLE, type RealState } from "../../state/real";
import { initials } from "./layout";
import "./reveal.css";

interface ChainProps {
  real: RealState;
  contactId: string;
  onMirror: () => void;
}

const KIND_TEXT: Record<Contact["kind"], string> = {
  recurring: "Recurrente",
  project: "Proyecto",
  alliance: "Alianza",
  none: "Aún sin negocio",
};

const detail = (c: Contact, byId: Map<string, Contact>, introduced?: Contact): string => {
  const parts: string[] = [KIND_TEXT[c.kind]];
  if (c.kind === "recurring") {
    parts[0] = `Recurrente ${formatMXN(c.amount * 12)} al año`;
    if (c.months) parts.push(`${c.months} meses`);
  }
  if (introduced) parts.push(`te presentó a ${introduced.name}`);
  else {
    const parent = byId.get(c.introducedBy);
    if (parent) parts.push(`presentado por ${parent.name}`);
  }
  if (c.since) parts.push(formatSince(c.since));
  return parts.join(" · ");
};

/** Pantalla 06 · Cadena de un contacto */
export default function Chain({ real, contactId, onMirror }: ChainProps) {
  const chain = chainOf(real.contacts, contactId);
  const head = chain[0];
  if (!head) return <p>No encontramos ese contacto.</p>;

  const byId = new Map(real.contacts.map((c) => [c.id, c]));
  const total = networkBusiness(chain);

  // Contexto: de dónde viene este contacto. La raíz es quien conociste tú directamente;
  // el origen (evento donde conociste a tu primer contacto) solo aplica si esa raíz es el primer contacto.
  const ancestors = ancestorsOf(real.contacts, head.id);
  const root = ancestors[0] ?? head;
  const first = real.contacts[0];
  const bornAtOrigin = first !== undefined && root.id === first.id;
  const isFirst = head.id === first?.id;

  const origin = bornAtOrigin
    ? { avatar: "BR", title: ORIGIN_TITLE[real.origin], text: `Origen · ${real.startYear}` }
    : { avatar: "TÚ", title: "Tú", text: `Lo conociste directamente${root.since ? ` · ${formatSince(root.since)}` : ""}` };

  return (
    <section className="screen">
      <p className="screen__eyebrow">
        {isFirst ? `Todo lo que nació de ${ORIGIN_PHRASE[real.origin]}` : `Todo lo que nació de ${head.name}`}
      </p>
      <h1 className="screen__title">{head.name} vale {formatMXN(total)} en tu negocio</h1>

      <ol className="chain">
        <li className="chain__item chain__item--context">
          <span className="chain__avatar chain__avatar--origin" aria-hidden="true">{origin.avatar}</span>
          <div className="chain__body">
            <strong>{origin.title}</strong>
            <span className="chain__detail">{origin.text}</span>
          </div>
        </li>

        {ancestors.map((c, i) => (
          <li className="chain__item chain__item--context" key={c.id}>
            <span className={`chain__avatar chain__avatar--g${Math.min(grade(real.contacts, c.id), 3)}`} aria-hidden="true">
              {initials(c.name)}
            </span>
            <div className="chain__body">
              <strong>{c.name}</strong>
              <span className="chain__detail">{detail(c, byId, ancestors[i + 1] ?? head)}</span>
            </div>
          </li>
        ))}

        {chain.map((c) => (
          <li className="chain__item" key={c.id}>
            <span className={`chain__avatar chain__avatar--g${Math.min(grade(real.contacts, c.id), 3)}`} aria-hidden="true">
              {initials(c.name)}
            </span>
            <div className="chain__body">
              <div className="chain__row">
                <strong>{c.name}</strong>
                <span className="chain__amount">{formatMXN(contactTotal(c))}</span>
              </div>
              <span className="chain__detail">{detail(c, byId)}</span>
            </div>
          </li>
        ))}
      </ol>

      <div className="screen__footer">
        <div className="summary">
          <span>Total de la cadena</span>
          <strong className="summary__value" data-testid="chain-total">{formatMXN(total)}</strong>
        </div>
        <button type="button" className="button button--accent" onClick={onMirror}>
          ¿Y si no le hubieras dado seguimiento?
        </button>
      </div>
    </section>
  );
}
