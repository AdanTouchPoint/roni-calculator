import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import App from "../../App";
import { BR_CONFIG } from "../../data/br-config";
import { initialReal, realReducer } from "../../state/real";
import { renderCard, shareOrDownload } from "../../share/exportImage";
import Close from "./Close";

const toClose = async () => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
  await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI" }));
  await userEvent.click(screen.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }));
  await userEvent.click(screen.getByRole("button", { name: "Activar el espejo" }));
  await userEvent.click(screen.getByRole("button", { name: "Apagar toda la red" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi tarjeta RONI" }));
};

beforeEach(() => vi.clearAllMocks());

describe("pantalla 10 · cierre y tarjeta Mi RONI", () => {
  it("muestra la tarjeta con 27x, el resumen del caso y el tema claro de nuevo", async () => {
    await toClose();
    expect(screen.getByText("Paso 10 de 10")).toBeInTheDocument();
    const card = screen.getByRole("article", { name: "Tarjeta Mi RONI" });
    expect(card).toHaveTextContent("Mi RONI · Business Republic");
    expect(card).toHaveTextContent("Datos de ejemplo");
    expect(screen.getByLabelText("Mi RONI: 27x")).toBeInTheDocument();
    expect(card).toHaveTextContent("$6,980,000 en negocio desde 2022. El 88% vino de personas que me presentaron.");
    expect(document.body).not.toHaveClass("theme-mirror");
  });
  it("prepara la imagen al entrar y habilita «Compartir tarjeta»", async () => {
    await toClose();
    const button = await screen.findByRole("button", { name: "Compartir tarjeta" });
    expect(button).toBeEnabled();
    expect(renderCard).toHaveBeenCalledTimes(1);
  });
  it("compartir usa la imagen preparada y, si no hay menú, explica que descargó", async () => {
    await toClose();
    await userEvent.click(await screen.findByRole("button", { name: "Compartir tarjeta" }));
    expect(shareOrDownload).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/Descargamos la imagen\. Este navegador no abre el menú/));
  });
  it("en una página no segura explica que hace falta HTTPS", async () => {
    vi.mocked(shareOrDownload).mockResolvedValueOnce({ result: "downloaded", reason: "insecure" });
    await toClose();
    await userEvent.click(await screen.findByRole("button", { name: "Compartir tarjeta" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/solo se abre en páginas seguras \(HTTPS\)/));
  });
  it("si el menú falla avisa y descarga", async () => {
    vi.mocked(shareOrDownload).mockResolvedValueOnce({ result: "downloaded", reason: "failed" });
    await toClose();
    await userEvent.click(await screen.findByRole("button", { name: "Compartir tarjeta" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/No pudimos abrir el menú de compartir/));
  });
  it("«Tarjeta compartida» cuando el menú del sistema funciona", async () => {
    vi.mocked(shareOrDownload).mockResolvedValueOnce({ result: "shared" });
    await toClose();
    await userEvent.click(await screen.findByRole("button", { name: "Compartir tarjeta" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Tarjeta compartida."));
  });
  it("si compartir se cancela no muestra mensaje de éxito", async () => {
    vi.mocked(shareOrDownload).mockResolvedValueOnce({ result: "cancelled" });
    await toClose();
    await userEvent.click(await screen.findByRole("button", { name: "Compartir tarjeta" }));
    expect(screen.getByRole("status")).toHaveTextContent(/no guarda tus datos/);
  });
  it("si el navegador no puede generar la imagen lo dice y bloquea compartir", async () => {
    vi.mocked(renderCard).mockRejectedValueOnce(new Error("Este navegador no puede generar la imagen."));
    await toClose();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Este navegador no puede generar la imagen."));
    expect(screen.getByRole("button", { name: "Compartir tarjeta" })).toBeDisabled();
  });
  it("«Seguir sumando contactos» regresa a la red", async () => {
    await toClose();
    await userEvent.click(screen.getByRole("button", { name: "Seguir sumando contactos" }));
    expect(screen.getByText("Paso 4 de 10")).toBeInTheDocument();
  });
  it("«Calcula el tuyo» abre el flujo proyectado", async () => {
    await toClose();
    await userEvent.click(screen.getByRole("button", { name: "Calcula el tuyo en 2 minutos" }));
    expect(screen.getByText("Paso 1 de 9")).toBeInTheDocument();
  });
  it("«Agendar llamada de seguimiento» abre el enlace de BR en una pestaña nueva", async () => {
    await toClose();
    const link = screen.getByRole("link", { name: "Agendar llamada de seguimiento" });
    expect(link).toHaveAttribute("href", BR_CONFIG.followUpCallUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.queryByText(/desayuno/i)).not.toBeInTheDocument();
  });
  it("si el enlace está vacío el botón queda deshabilitado", () => {
    const demo = realReducer(initialReal, { type: "startDemo" });
    render(<Close real={demo} onKeepAdding={() => {}} onCalculateOwn={() => {}} callUrl="" />);
    expect(screen.getByRole("button", { name: "Agendar llamada de seguimiento" })).toBeDisabled();
    expect(screen.queryByRole("link", { name: "Agendar llamada de seguimiento" })).not.toBeInTheDocument();
  });
  it("con una red propia la tarjeta no dice «datos de ejemplo»", async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
    await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
    await userEvent.click(screen.getByRole("button", { name: "Agregar mi primer contacto" }));
    await userEvent.type(screen.getByLabelText("Nombre o iniciales"), "Mara L.");
    await userEvent.click(screen.getByRole("button", { name: "Agregar a mi red" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI" }));
    await userEvent.click(screen.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }));
    await userEvent.click(screen.getByRole("button", { name: "Activar el espejo" }));
    await userEvent.click(screen.getByRole("button", { name: "Apagar toda la red" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi tarjeta RONI" }));
    expect(screen.getByRole("article", { name: "Tarjeta Mi RONI" })).not.toHaveTextContent("Datos de ejemplo");
  });
});
