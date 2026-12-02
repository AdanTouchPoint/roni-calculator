import { useMemo } from "react";
import { BR_CONFIG } from "../../data/br-config";
import { cardModel } from "../../share/card";
import CardPreview from "../../share/CardPreview";
import { useShareCard } from "../../share/useShareCard";
import type { RealState } from "../../state/real";
import "./close.css";

interface CloseProps {
  real: RealState;
  onKeepAdding: () => void;
  onCalculateOwn: () => void;
  /** inyectables para pruebas */
  currentYear?: number;
  /** enlace de la llamada de seguimiento */
  callUrl?: string;
}

/** Pantalla 10 · Cierre: tarjeta Mi RONI, modo miembro y modo ventas */
export default function Close({ real, onKeepAdding, onCalculateOwn, currentYear, callUrl = BR_CONFIG.followUpCallUrl }: CloseProps) {
  const card = useMemo(() => cardModel(real, currentYear), [real, currentYear]);
  const { status, error, message, share } = useShareCard(card);

  return (
    <section className="screen">
      <CardPreview card={card} />

      <p className="screen__eyebrow">Modo miembro</p>
      <div className="close__group">
        <button type="button" className="button" onClick={onKeepAdding}>Seguir sumando contactos</button>
        <button type="button" className="button button--outline" disabled={status !== "ready"} onClick={share}>
          {status === "preparing" ? "Preparando tarjeta…" : "Compartir tarjeta"}
        </button>
        <p className="screen__note" role="status">
          {status === "error" ? error : message || "Esta versión no guarda tus datos: comparte la tarjeta para conservar tu resultado."}
        </p>
      </div>

      <p className="screen__eyebrow">Modo ventas</p>
      <div className="close__group">
        <button type="button" className="button button--outline" onClick={onCalculateOwn}>Calcula el tuyo en 2 minutos</button>
        {callUrl ? (
          <a className="button button--outline close__link" href={callUrl} target="_blank" rel="noopener noreferrer">
            Agendar llamada de seguimiento
          </a>
        ) : (
          <button type="button" className="button button--outline" disabled title="Enlace por definir con Business Republic">
            Agendar llamada de seguimiento
          </button>
        )}
      </div>
    </section>
  );
}
