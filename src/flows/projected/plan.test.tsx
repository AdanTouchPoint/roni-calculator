import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import App from "../../App";
import { BR_CONFIG } from "../../data/br-config";
import { initialProjected } from "../../state/projected";
import { renderCard, shareOrDownload } from "../../share/exportImage";
import Plan from "./Plan";

const toStep = async (target: 8 | 9) => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
  await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
  for (let step = 2; step < 5; step++) await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi proyección" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI proyectado" }));
  await userEvent.click(screen.getByRole("button", { name: "¿Y si esperas?" }));
  if (target === 9) await userEvent.click(screen.getByRole("button", { name: "Ver mi plan para recuperar la inversión" }));
};

beforeEach(() => vi.clearAllMocks());

describe("P8 · costo de esperar", () => {
  it("−$206,856 al mes y −$6,895 al día en el tema oscuro", async () => {
    await toStep(8);
    expect(screen.getByText("Paso 8 de 9")).toBeInTheDocument();
    expect(screen.getByText("RONI espejo · El costo de esperar")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cada mes sin entrar a Business Republic" })).toBeInTheDocument();
    expect(screen.getByTestId("cost-per-month")).toHaveTextContent("−$206,856");
    expect(screen.getByTestId("cost-per-day")).toHaveTextContent("−$6,895");
    expect(document.body).toHaveClass("theme-mirror");
    expect(screen.getByText("Proyección de ejemplo")).toBeInTheDocument();
  });
  it("ahorras $192,000 y dejas de generar $5,680,584: 30 veces", async () => {
    await toStep(8);
    expect(screen.getByTestId("saved-3y")).toHaveTextContent("$192,000");
    expect(screen.getByTestId("lost-3y")).toHaveTextContent("$5,680,584");
    expect(screen.getByText("No invertir te costaría 30 veces lo que ahorras.")).toBeInTheDocument();
  });
  it("sin clientes proyectados avisa y no inventa un veredicto", async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
    await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    const { fireEvent } = await import("@testing-library/react");
    fireEvent.change(screen.getByLabelText("De cada 10 reuniones, ¿cuántas cierras?"), { target: { value: "0" } });
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi proyección" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI proyectado" }));
    await userEvent.click(screen.getByRole("button", { name: "¿Y si esperas?" }));
    expect(screen.getByTestId("cost-per-month")).toHaveTextContent("−$0");
    expect(screen.getByText(/todavía no hay negocio que perder/)).toBeInTheDocument();
    expect(screen.queryByText(/No invertir te costaría/)).not.toBeInTheDocument();
  });
  it("«Ver mi plan…» avanza al paso 9 y quita el tema oscuro", async () => {
    await toStep(9);
    expect(screen.getByText("Paso 9 de 9")).toBeInTheDocument();
    expect(document.body).not.toHaveClass("theme-mirror");
  });
});

describe("P9 · plan y cierre", () => {
  it("línea de tiempo: mes 1, mes 4, año 1 y año 3 con las cifras de la hoja", async () => {
    await toStep(9);
    expect(screen.getByRole("heading", { name: "Así recuperas tu inversión" })).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(within(items[0]).getByText("Mes 1")).toBeInTheDocument();
    expect(within(items[0]).getByText("2 eventos BR, 16 contactos nuevos y 5 reuniones con decisores")).toBeInTheDocument();
    expect(within(items[1]).getByText("Mes 4")).toBeInTheDocument();
    expect(within(items[1]).getByText("Con 1 cliente recuperas la inversión del año")).toBeInTheDocument();
    expect(within(items[2]).getByText("5 clientes y $1,193,400 en negocio")).toBeInTheDocument();
    expect(within(items[3]).getByText("22 clientes, $5,680,584 y un RONI de 30x")).toBeInTheDocument();
  });
  it("tarjeta 30x y recordatorio a los 12 meses", async () => {
    await toStep(9);
    expect(screen.getByLabelText("Mi RONI proyectado")).toHaveTextContent("30x");
    expect(screen.getByText("A los 12 meses, compara esta proyección con tu RONI real.")).toBeInTheDocument();
  });
  it("«Enviar por correo» abre el correo con el resumen, sin destinatario ni datos guardados", async () => {
    await toStep(9);
    const link = screen.getByRole("link", { name: "Enviar mi proyección por correo" });
    const href = link.getAttribute("href")!;
    expect(href.startsWith("mailto:?subject=")).toBe(true);
    const body = decodeURIComponent(href.split("&body=")[1]);
    expect(body).toContain("Mi RONI proyectado a 3 años: 30x");
    expect(body).toContain("Negocio proyectado: $5,680,584");
    expect(body).toContain("Punto de equilibrio: mes 4");
    expect(body).toContain("Costo de esperar: $206,856 al mes");
  });
  it("«Agendar llamada de seguimiento» abre el enlace de BR en una pestaña nueva", async () => {
    await toStep(9);
    const link = screen.getByRole("link", { name: "Agendar llamada de seguimiento" });
    expect(link).toHaveAttribute("href", BR_CONFIG.followUpCallUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(screen.queryByText(/desayuno/i)).not.toBeInTheDocument();
  });
  it("si el enlace está vacío el botón queda deshabilitado", () => {
    render(<Plan state={initialProjected} callUrl="" />);
    expect(screen.getByRole("button", { name: "Agendar llamada de seguimiento" })).toBeDisabled();
    expect(screen.queryByRole("link", { name: "Agendar llamada de seguimiento" })).not.toBeInTheDocument();
  });
  it("compartir la proyección como imagen usa la tarjeta proyectada", async () => {
    await toStep(9);
    const button = await screen.findByRole("button", { name: "Compartir proyección como imagen" });
    expect(button).toBeEnabled();
    expect(vi.mocked(renderCard).mock.calls.at(-1)![0]).toMatchObject({ roniText: "30x", projectedCounts: [5, 8, 9] });
    await userEvent.click(button);
    expect(shareOrDownload).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getAllByRole("status")[0]).toHaveTextContent(/Descargamos la imagen/));
  });
  it("si la imagen no se puede generar lo dice y bloquea compartir", async () => {
    vi.mocked(renderCard).mockRejectedValueOnce(new Error("Este navegador no puede generar la imagen."));
    await toStep(9);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Este navegador no puede generar la imagen."));
    expect(screen.getByRole("button", { name: "Compartir proyección como imagen" })).toBeDisabled();
  });
  it("Atrás regresa al costo de esperar", async () => {
    await toStep(9);
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 8 de 9")).toBeInTheDocument();
  });
});
