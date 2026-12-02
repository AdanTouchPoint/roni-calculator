import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";

const openProjected = async () => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
};
const toProduct = async () => {
  await openProjected();
  await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
};

describe("P1 · inicio", () => {
  it("muestra la promesa, los pasos y no usa el tema oscuro ni «datos de ejemplo»", async () => {
    await openProjected();
    expect(screen.getByText("Paso 1 de 9")).toBeInTheDocument();
    expect(screen.getByText("RONI proyectado · Nuevos miembros")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "¿Cuánto podría generarte tu red en Business Republic?" })).toBeInTheDocument();
    expect(screen.getByText("4 pasos. Toma 3 minutos.")).toBeInTheDocument();
    expect(screen.queryByText("Datos de ejemplo")).not.toBeInTheDocument();
    expect(document.body).not.toHaveClass("theme-mirror");
  });
  it("la ilustración de la red es decorativa", async () => {
    await openProjected();
    expect(screen.queryByRole("group", { name: /Red de/ })).not.toBeInTheDocument();
  });
  it("«Proyectar mi RONI» lleva al paso 2", async () => {
    await toProduct();
    expect(screen.getByText("Paso 2 de 9")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "¿Qué vendes?" })).toBeInTheDocument();
  });
});

describe("P2 · ¿Qué vendes?", () => {
  it("viene con los valores de ejemplo: ambos, $100,000, $60,000, 12 meses, 25 %, 3 meses → $255,000", async () => {
    await toProduct();
    expect(screen.getByRole("radio", { name: "Ambos" })).toBeChecked();
    expect(screen.getByLabelText("Ticket por proyecto")).toHaveValue("$100,000");
    expect(screen.getByLabelText("Fee mensual")).toHaveValue("$60,000");
    expect(screen.getByLabelText("Duración del contrato")).toHaveValue("12");
    expect(screen.getByLabelText("Clientes recurrentes")).toHaveValue("25%");
    expect(screen.getByLabelText("Ciclo de venta: meses hasta cerrar")).toHaveValue("3");
    expect(screen.getByTestId("value-per-client")).toHaveTextContent("$255,000");
  });
  it("el producto es opcional: se puede avanzar sin escribirlo", async () => {
    await toProduct();
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeEnabled();
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByText("Paso 3 de 9")).toBeInTheDocument();
  });
  it("«Por proyecto» solo pide el ticket y el valor por cliente es el ticket", async () => {
    await toProduct();
    await userEvent.click(screen.getByRole("radio", { name: "Por proyecto" }));
    expect(screen.getByLabelText("Ticket por proyecto")).toBeInTheDocument();
    expect(screen.queryByLabelText("Fee mensual")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Duración del contrato")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Clientes recurrentes")).not.toBeInTheDocument();
    expect(screen.getByTestId("value-per-client")).toHaveTextContent("$100,000");
  });
  it("«Recurrente» pide fee y duración; el valor por cliente es fee × meses", async () => {
    await toProduct();
    await userEvent.click(screen.getByRole("radio", { name: "Recurrente" }));
    expect(screen.queryByLabelText("Ticket por proyecto")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Fee mensual")).toBeInTheDocument();
    expect(screen.queryByLabelText("Clientes recurrentes")).not.toBeInTheDocument();
    expect(screen.getByTestId("value-per-client")).toHaveTextContent("$720,000");
    await userEvent.selectOptions(screen.getByLabelText("Duración del contrato"), "24");
    expect(screen.getByTestId("value-per-client")).toHaveTextContent("$1,440,000");
  });
  it("«Ambos»: cambiar el % de recurrentes recalcula el valor por cliente", async () => {
    await toProduct();
    const pct = screen.getByLabelText("Clientes recurrentes");
    await userEvent.clear(pct);
    await userEvent.type(pct, "50");
    expect(pct).toHaveValue("50%");
    expect(screen.getByTestId("value-per-client")).toHaveTextContent("$410,000"); // 0.5×100,000 + 0.5×720,000
  });
  it("el porcentaje no pasa de 100 %", async () => {
    await toProduct();
    const pct = screen.getByLabelText("Clientes recurrentes");
    await userEvent.clear(pct);
    await userEvent.type(pct, "250");
    expect(pct).toHaveValue("100%");
  });
  it("sin ticket (en «por proyecto») no se puede avanzar", async () => {
    await toProduct();
    await userEvent.click(screen.getByRole("radio", { name: "Por proyecto" }));
    await userEvent.clear(screen.getByLabelText("Ticket por proyecto"));
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
  });
  it("sin fee (en «recurrente» o «ambos») no se puede avanzar", async () => {
    await toProduct();
    await userEvent.clear(screen.getByLabelText("Fee mensual"));
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
  });
  it("cambiar de modelo conserva lo capturado", async () => {
    await toProduct();
    await userEvent.clear(screen.getByLabelText("Ticket por proyecto"));
    await userEvent.type(screen.getByLabelText("Ticket por proyecto"), "250000");
    await userEvent.click(screen.getByRole("radio", { name: "Recurrente" }));
    await userEvent.click(screen.getByRole("radio", { name: "Ambos" }));
    expect(screen.getByLabelText("Ticket por proyecto")).toHaveValue("$250,000");
  });
  it("Atrás regresa a P1, y desde P1 al inicio", async () => {
    await toProduct();
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 1 de 9")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByRole("button", { name: /RONI real/ })).toBeInTheDocument();
  });
  it("lo capturado se conserva al ir a P3 y volver, y se reinicia al entrar de nuevo", async () => {
    await toProduct();
    await userEvent.type(screen.getByLabelText("Producto o servicio"), "Consultoría");
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByLabelText("Producto o servicio")).toHaveValue("Consultoría");
    await userEvent.click(screen.getByRole("button", { name: "Ir al inicio" }));
    await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
    await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
    expect(screen.getByLabelText("Producto o servicio")).toHaveValue("");
  });
});
