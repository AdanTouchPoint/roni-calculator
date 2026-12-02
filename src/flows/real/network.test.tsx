import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";

const openDemo = async () => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
  await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
};
const openOwnSheet = async () => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
  await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
  await userEvent.click(screen.getByRole("button", { name: "Agregar mi primer contacto" }));
};
const sheet = () => screen.getByRole("dialog", { name: "Nuevo contacto" });

describe("pantalla 04 · la red crece (demo)", () => {
  it("muestra $6,980,000, 11 contactos, 3 generaciones, desde 2022", async () => {
    await openDemo();
    expect(screen.getByTestId("business-total")).toHaveTextContent("$6,980,000");
    expect(screen.getByText("11 contactos · 3 generaciones · desde 2022")).toBeInTheDocument();
  });
  it("dibuja la red con los 11 contactos accesibles", async () => {
    await openDemo();
    const group = screen.getByRole("group", { name: "Red de 11 contactos alrededor de ti" });
    expect(within(group).getAllByRole("button")).toHaveLength(11);
    expect(screen.getByRole("button", { name: "Sofía T., 2º grado, cliente recurrente, $2,880,000" })).toBeInTheDocument();
  });
  it("leyenda de grados y nota de tamaño", async () => {
    await openDemo();
    expect(screen.getByText("2º grado")).toBeInTheDocument();
    expect(screen.getByText(/Tamaño del círculo = monto del negocio/)).toBeInTheDocument();
  });
  it("«+ Contacto» abre la hoja y «Ver mi RONI» avanza al paso 5", async () => {
    await openDemo();
    await userEvent.click(screen.getByRole("button", { name: "+ Contacto" }));
    expect(screen.getByText("Paso 3 de 10")).toBeInTheDocument();
    expect(sheet()).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI" }));
    expect(screen.getByText("Paso 5 de 10")).toBeInTheDocument();
  });
});

describe("pantalla 03 · nuevo contacto", () => {
  it("abre la hoja con el campo de nombre enfocado y valores sugeridos de recurrente", async () => {
    await openOwnSheet();
    expect(within(sheet()).getByLabelText("Nombre o iniciales")).toHaveFocus();
    expect(within(sheet()).getByRole("radio", { name: "Cliente recurrente" })).toBeChecked();
    expect(within(sheet()).getByLabelText("Fee mensual (MXN)")).toHaveValue("$60,000");
    expect(within(sheet()).getByTestId("contact-total")).toHaveTextContent("$720,000 total");
  });
  it("sin nombre no se puede agregar", async () => {
    await openOwnSheet();
    expect(within(sheet()).getByRole("button", { name: "Agregar a mi red" })).toBeDisabled();
  });
  it("recurrente: 24 meses × $60,000 = $1,440,000 y $720,000 al año", async () => {
    await openOwnSheet();
    await userEvent.selectOptions(within(sheet()).getByLabelText("Duración"), "24");
    expect(within(sheet()).getByTestId("contact-total")).toHaveTextContent("$1,440,000 total");
    expect(within(sheet()).getByText("$720,000 al año")).toBeInTheDocument();
  });
  it("proyecto muestra su monto; alianza y «aún nada» valen $0", async () => {
    await openOwnSheet();
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Cliente por proyecto" }));
    expect(within(sheet()).getByLabelText("Monto del proyecto (MXN)")).toHaveValue("$100,000");
    expect(within(sheet()).getByTestId("contact-total")).toHaveTextContent("$100,000 total");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Alianza" }));
    expect(within(sheet()).getByTestId("contact-total")).toHaveTextContent("$0 total");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Aún nada" }));
    expect(within(sheet()).getByText("Sin negocio directo todavía")).toBeInTheDocument();
  });
  it("proyecto con monto 0 no se puede agregar", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Ana R.");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Cliente por proyecto" }));
    await userEvent.clear(within(sheet()).getByLabelText("Monto del proyecto (MXN)"));
    expect(within(sheet()).getByRole("button", { name: "Agregar a mi red" })).toBeDisabled();
  });
  it("agregar vuelve a la red con el contacto, el total y el contador actualizados", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Mara L.");
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar a mi red" }));
    expect(screen.getByText("Paso 4 de 10")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByTestId("business-total")).toHaveTextContent("$720,000");
    expect(screen.getByText("1 contacto · 1 generación · desde 2022")).toBeInTheDocument();
  });
  it("el segundo contacto puede ser presentado por el primero (2º grado)", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Ana R.");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Alianza" }));
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar a mi red" }));

    await userEvent.click(screen.getByRole("button", { name: "+ Contacto" }));
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Luis M.");
    await userEvent.selectOptions(within(sheet()).getByLabelText("¿Quién te lo presentó?"), "Ana R.");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Cliente por proyecto" }));
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar a mi red" }));

    expect(screen.getByRole("button", { name: "Luis M., 2º grado, cliente por proyecto, $100,000" })).toBeInTheDocument();
    expect(screen.getByText("2 contactos · 2 generaciones · desde 2022")).toBeInTheDocument();
    expect(screen.getByTestId("business-total")).toHaveTextContent("$100,000");
  });
  it("«Agregar y sumar a quien me presentó» deja la hoja abierta con el mismo presentador", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Ana R.");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Alianza" }));
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar a mi red" }));
    await userEvent.click(screen.getByRole("button", { name: "+ Contacto" }));

    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Luis M.");
    await userEvent.selectOptions(within(sheet()).getByLabelText("¿Quién te lo presentó?"), "Ana R.");
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar y sumar a quien me presentó" }));

    expect(sheet()).toBeInTheDocument();
    expect(within(sheet()).getByRole("status")).toHaveTextContent("Agregado: Luis M.");
    expect(within(sheet()).getByLabelText("Nombre o iniciales")).toHaveValue("");
    expect(within(sheet()).getByLabelText("¿Quién te lo presentó?")).toHaveValue("c1");
  });
  it("Escape y × cierran sin agregar", async () => {
    await openOwnSheet();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByText("Paso 4 de 10")).toBeInTheDocument();
    expect(screen.getByTestId("business-total")).toHaveTextContent("$0");
    expect(screen.getByRole("button", { name: "Ver mi RONI" })).toBeDisabled();
  });
  it("Atrás desde la red propia vuelve a origen e inversión", async () => {
    await openOwnSheet();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 2 de 10")).toBeInTheDocument();
  });
});

describe("pantalla 03 · fecha del contacto", () => {
  const today = { month: new Date().getMonth() + 1, year: new Date().getFullYear() };

  it("viene con el mes y año actuales", async () => {
    await openOwnSheet();
    expect(within(sheet()).getByLabelText("Año")).toHaveValue(String(today.year));
    expect(within(sheet()).getByLabelText("Mes")).toHaveValue(String(today.month));
  });
  it("un año anterior al ingreso a BR bloquea agregar", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Ana R.");
    const year = within(sheet()).getByLabelText("Año");
    await userEvent.clear(year);
    await userEvent.type(year, "2019");
    expect(within(sheet()).getByRole("alert")).toHaveTextContent("No puede ser antes de tu ingreso a Business Republic (2022).");
    expect(within(sheet()).getByRole("button", { name: "Agregar a mi red" })).toBeDisabled();
  });
  it("un año futuro bloquea agregar", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Ana R.");
    const year = within(sheet()).getByLabelText("Año");
    await userEvent.clear(year);
    await userEvent.type(year, String(today.year + 1));
    expect(within(sheet()).getByRole("alert")).toHaveTextContent(`Escribe un año entre 2022 y ${today.year}.`);
    expect(within(sheet()).getByRole("button", { name: "Agregar a mi red" })).toBeDisabled();
  });
  it("no puede ser antes de que se conociera a quien lo presentó", async () => {
    await openOwnSheet();
    // Ana R. se conoció en abr 2023
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Ana R.");
    await userEvent.selectOptions(within(sheet()).getByLabelText("Mes"), "4");
    const year = within(sheet()).getByLabelText("Año");
    await userEvent.clear(year);
    await userEvent.type(year, "2023");
    await userEvent.click(within(sheet()).getByRole("radio", { name: "Alianza" }));
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar a mi red" }));

    await userEvent.click(screen.getByRole("button", { name: "+ Contacto" }));
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Luis M.");
    await userEvent.selectOptions(within(sheet()).getByLabelText("¿Quién te lo presentó?"), "Ana R.");
    await userEvent.selectOptions(within(sheet()).getByLabelText("Mes"), "1");
    const y2 = within(sheet()).getByLabelText("Año");
    await userEvent.clear(y2);
    await userEvent.type(y2, "2023");
    expect(within(sheet()).getByRole("alert")).toHaveTextContent("No puede ser antes de que conocieras a Ana R. (abr 2023).");
    expect(within(sheet()).getByRole("button", { name: "Agregar a mi red" })).toBeDisabled();

    await userEvent.selectOptions(within(sheet()).getByLabelText("Mes"), "6");
    expect(within(sheet()).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(sheet()).getByRole("button", { name: "Agregar a mi red" })).toBeEnabled();
  });
  it("la fecha capturada aparece en la cadena del contacto", async () => {
    await openOwnSheet();
    await userEvent.type(within(sheet()).getByLabelText("Nombre o iniciales"), "Mara L.");
    await userEvent.selectOptions(within(sheet()).getByLabelText("Mes"), "3");
    const year = within(sheet()).getByLabelText("Año");
    await userEvent.clear(year);
    await userEvent.type(year, "2023");
    await userEvent.click(within(sheet()).getByRole("button", { name: "Agregar a mi red" }));
    await userEvent.click(screen.getByRole("button", { name: /^Mara L\./ }));
    expect(screen.getByText("Recurrente $720,000 al año · 12 meses · mar 2023")).toBeInTheDocument();
  });
});

