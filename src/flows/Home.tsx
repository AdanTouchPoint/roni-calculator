import { CASE_CONTACTS } from "../data/case";
import NetworkView from "./real/NetworkView";
import "./home.css";

interface HomeProps {
  onStart: (flow: "real" | "projected") => void;
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function Home({ onStart }: HomeProps) {
  return (
    <div className="home">
      <header className="home__top">
        <img className="home__logo" src="/brand/business-republic-blanco-verde.png" alt="Business Republic" height={32} />
      </header>

      <div className="home__hero">
        <p className="screen__eyebrow">Simulador de networking</p>
        <h1 className="home__title">RONI</h1>
        <p className="home__subtitle">Return on Networking Investment · Return on Not Investing</p>
        <p className="home__lead">
          Cuantifica, contacto por contacto, el <em>negocio que nace de tu red</em> en Business Republic, y proyecta cuánto podría generar.
        </p>
      </div>

      {/* Ilustración: la red del caso compuesto encendiéndose; no son datos del usuario */}
      <div className="home__art" aria-hidden="true">
        <NetworkView contacts={CASE_CONTACTS} light />
      </div>

      <div className="home__options">
        <button type="button" className="home__card home__card--primary" onClick={() => onStart("projected")}>
          <span className="home__card-index" aria-hidden="true">01</span>
          <span className="home__card-title">RONI proyectado</span>
          <span className="home__card-text">Proyecta a 3 años lo que podría generar tu red en Business Republic.</span>
          <span className="home__card-go" aria-hidden="true"><Arrow /></span>
        </button>
        <button type="button" className="home__card home__card--secondary" onClick={() => onStart("real")}>
          <span className="home__card-index" aria-hidden="true">02</span>
          <span className="home__card-title">RONI real</span>
          <span className="home__card-text">Traza tu red o mira un caso real.</span>
          <span className="home__card-go" aria-hidden="true"><Arrow /></span>
        </button>
      </div>
    </div>
  );
}
