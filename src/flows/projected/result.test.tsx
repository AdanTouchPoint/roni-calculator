import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";

const toStep = async (target: 6 | 7) => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
  await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
  for (let step = 2; step < 5; step++) await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi proyección" }));
  if (target === 7) await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI proyectado" }));
};
const litCount = () => screen.getByRole("img", { name: /Red proyectada/ }).querySelectorAll('[data-lit="true"]').length;
const dashedCount = () => screen.getByRole("img", { name: /Red proyectada/ }).querySelectorAll('[data-lit="false"]').length;

describe("P6 · red proyectada", () => {
  it("año 3 por defecto: $5,680,584, 22 clientes y 23 % por referidos", async () => {
    await toStep(6);
    expect(screen.getByText("Paso 6 de 9")).toBeInTheDocument();
    expect(screen.getByText("Negocio proyectado a 3 años")).toBeInTheDocument();
    expect(screen.getByTestId("projected-business")).toHaveTextContent("$5,680,584");
    expect(screen.getByTestId("projected-meta")).toHaveTextContent("22 clientes · 23% llegan por referidos");
    expect(screen.getByRole("radio", { name: "Año 3" })).toBeChecked();
  });
  it("etiqueta «Proyección de ejemplo» en el encabezado", async () => {
    await toStep(6);
    expect(screen.getByText("Proyección de ejemplo")).toBeInTheDocument();
    expect(screen.queryByText("Datos de ejemplo")).not.toBeInTheDocument();
  });
  it("los 22 clientes están encendidos en el año 3 y no hay círculos punteados", async () => {
    await toStep(6);
    expect(litCount()).toBe(22);
    expect(dashedCount()).toBe(0);
    expect(screen.getByRole("img", { name: "Red proyectada: 22 de 22 clientes encendidos en 3 años" })).toBeInTheDocument();
  });
  it("año 1: $1,193,400, 5 clientes sin referidos, 5 encendidos y 17 punteados", async () => {
    await toStep(6);
    await userEvent.click(screen.getByRole("radio", { name: "Año 1" }));
    expect(screen.getByText("Negocio proyectado a 1 año")).toBeInTheDocument();
    expect(screen.getByTestId("projected-business")).toHaveTextContent("$1,193,400");
    expect(screen.getByTestId("projected-meta")).toHaveTextContent(/^5 clientes$/);
    expect(litCount()).toBe(5);
    expect(dashedCount()).toBe(17);
  });
  it("año 2: acumulado $3,261,960, 13 clientes y 15 % por referidos", async () => {
    await toStep(6);
    await userEvent.click(screen.getByRole("radio", { name: "Año 2" }));
    expect(screen.getByTestId("projected-business")).toHaveTextContent("$3,261,960");
    expect(screen.getByTestId("projected-meta")).toHaveTextContent("13 clientes · 15% llegan por referidos");
    expect(litCount()).toBe(13);
  });
  it("«Ver mi RONI proyectado» avanza al paso 7", async () => {
    await toStep(6);
    await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI proyectado" }));
    expect(screen.getByText("Paso 7 de 9")).toBeInTheDocument();
  });
  it("la red cambia con los supuestos: sin referidos, todos son del año directo", async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
    await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    const refs = screen.getByLabelText("Referidos que te da cada cliente al año");
    const { fireEvent } = await import("@testing-library/react");
    fireEvent.change(refs, { target: { value: "0" } });
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi proyección" }));
    expect(screen.getByTestId("projected-meta")).toHaveTextContent(/^17 clientes$/); // 4.68 + 6.24 + 6.24 = 17.16
  });
});

describe("P7 · RONI proyectado", () => {
  it("base: 30x, $1,193,400 / $2,068,560 / $2,418,624, mes 4 y 1 cliente", async () => {
    await toStep(7);
    expect(screen.getByText("Paso 7 de 9")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tu RONI proyectado: 30x" })).toBeInTheDocument();
    expect(screen.getByText("Por cada peso invertido en Business Republic, tu red podría generar 30 en 3 años.")).toBeInTheDocument();
    expect(screen.getByTestId("year-1")).toHaveTextContent("$1,193,400");
    expect(screen.getByTestId("year-2")).toHaveTextContent("$2,068,560");
    expect(screen.getByTestId("year-3")).toHaveTextContent("$2,418,624");
    expect(screen.getByTestId("break-even")).toHaveTextContent("Mes 4");
    expect(screen.getByTestId("clients-to-cover")).toHaveTextContent("1 cliente");
    expect(screen.getByText("recuperas tu inversión del año")).toBeInTheDocument();
  });
  it("muestra los tres escenarios: 15x, 30x y 44x, con Base elegido", async () => {
    await toStep(7);
    expect(screen.getByRole("radio", { name: /Conservador\s*15x/ })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Base\s*30x/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Optimista\s*44x/ })).toBeInTheDocument();
  });
  it("conservador: 15x y la mitad por año; el equilibrio sigue en el mes 4", async () => {
    await toStep(7);
    await userEvent.click(screen.getByRole("radio", { name: /Conservador/ }));
    expect(screen.getByRole("heading", { name: "Tu RONI proyectado: 15x" })).toBeInTheDocument();
    expect(screen.getByText(/tu red podría generar 15 en 3 años/)).toBeInTheDocument();
    expect(screen.getByTestId("year-1")).toHaveTextContent("$596,700");
    expect(screen.getByTestId("year-3")).toHaveTextContent("$1,209,312");
    expect(screen.getByTestId("break-even")).toHaveTextContent("Mes 4");
  });
  it("optimista: 44x y el equilibrio no se atrasa", async () => {
    await toStep(7);
    await userEvent.click(screen.getByRole("radio", { name: /Optimista/ }));
    expect(screen.getByRole("heading", { name: "Tu RONI proyectado: 44x" })).toBeInTheDocument();
    expect(screen.getByTestId("year-1")).toHaveTextContent("$1,790,100");
    expect(screen.getByTestId("break-even")).toHaveTextContent("Mes 4");
  });
  it("«¿Y si esperas?» avanza al paso 8 y Atrás regresa a la red", async () => {
    await toStep(7);
    await userEvent.click(screen.getByRole("button", { name: "¿Y si esperas?" }));
    expect(screen.getByText("Paso 8 de 9")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 6 de 9")).toBeInTheDocument();
  });
});
