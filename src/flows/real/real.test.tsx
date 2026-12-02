import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";

const openReal = async () => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
};

describe("pantalla 01 · inicio", () => {
  it("muestra la pregunta y las dos acciones", async () => {
    await openReal();
    expect(screen.getByRole("heading", { name: "¿Cuánto negocio te ha dado tu red?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Trazar mi red" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver un caso real (demo)" })).toBeInTheDocument();
    expect(screen.getByText("Toma 2 minutos. Sin registro.")).toBeInTheDocument();
  });
  it("«Trazar mi red» lleva al paso 2", async () => {
    await openReal();
    await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
    expect(screen.getByText("Paso 2 de 10")).toBeInTheDocument();
  });
  it("«Ver un caso real» salta directo al paso 4", async () => {
    await openReal();
    await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
    expect(screen.getByText("Paso 4 de 10")).toBeInTheDocument();
    expect(screen.getByText("Datos de ejemplo")).toBeInTheDocument();
  });
  it("al trazar la red propia no aparece «Datos de ejemplo»", async () => {
    await openReal();
    await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
    expect(screen.queryByText("Datos de ejemplo")).not.toBeInTheDocument();
  });
  it("en la demo, Atrás desde el paso 4 regresa a la pantalla 01", async () => {
    await openReal();
    await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 1 de 10")).toBeInTheDocument();
  });
});

describe("pantalla 02 · origen e inversión", () => {
  const openOrigin = async () => {
    await openReal();
    await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
  };

  it("viene con los valores sugeridos y la inversión anual de $64,000", async () => {
    await openOrigin();
    expect(screen.getByRole("radio", { name: "Desayuno BR" })).toBeChecked();
    expect(screen.getByLabelText("Año en que entraste a Business Republic")).toHaveValue("2022");
    expect(screen.getByLabelText("Membresía anual (MXN)")).toHaveValue("$40,000");
    expect(screen.getByLabelText("Desayunos, cenas y sesiones al mes (MXN)")).toHaveValue("$2,000");
    expect(screen.getByTestId("annual-investment")).toHaveTextContent("$64,000");
  });
  it("permite elegir otro origen", async () => {
    await openOrigin();
    await userEvent.click(screen.getByRole("radio", { name: "Summit" }));
    expect(screen.getByRole("radio", { name: "Summit" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Desayuno BR" })).not.toBeChecked();
  });
  it("recalcula la inversión al editar membresía y gasto mensual", async () => {
    await openOrigin();
    const membership = screen.getByLabelText("Membresía anual (MXN)");
    await userEvent.clear(membership);
    await userEvent.type(membership, "150000");
    expect(membership).toHaveValue("$150,000");
    expect(screen.getByTestId("annual-investment")).toHaveTextContent("$174,000");
  });
  it("un año inválido muestra error y bloquea continuar", async () => {
    await openOrigin();
    const year = screen.getByLabelText("Año en que entraste a Business Republic");
    await userEvent.clear(year);
    await userEvent.type(year, "1899");
    expect(screen.getByRole("alert")).toHaveTextContent(/Escribe un año entre 1990/);
    expect(screen.getByRole("button", { name: "Agregar mi primer contacto" })).toBeDisabled();
  });
  it("sin inversión no se puede continuar", async () => {
    await openOrigin();
    for (const label of ["Membresía anual (MXN)", "Desayunos, cenas y sesiones al mes (MXN)"]) {
      const input = screen.getByLabelText(label);
      await userEvent.clear(input);
    }
    expect(screen.getByTestId("annual-investment")).toHaveTextContent("$0");
    expect(screen.getByRole("button", { name: "Agregar mi primer contacto" })).toBeDisabled();
  });
  it("continuar lleva al paso 3", async () => {
    await openOrigin();
    await userEvent.click(screen.getByRole("button", { name: "Agregar mi primer contacto" }));
    expect(screen.getByText("Paso 3 de 10")).toBeInTheDocument();
  });
});
