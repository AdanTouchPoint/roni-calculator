import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";

// El aviso de privacidad se recuerda en localStorage: cada prueba empieza sin aceptación guardada.
beforeEach(() => localStorage.clear());

// jsdom no tiene canvas: la imagen real se verifica en las pruebas E2E con un navegador de verdad.
vi.mock("../share/exportImage", () => ({
  CARD_SIZE: { width: 1080, height: 1350 },
  renderCard: vi.fn(async () => new Blob(["png"], { type: "image/png" })),
  shareOrDownload: vi.fn(async () => ({ result: "downloaded", reason: "unsupported" })),
}));
