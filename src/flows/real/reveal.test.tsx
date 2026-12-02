import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";

const openDemoReveal = async () => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
  await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI" }));
};

describe("pantalla 05 · revelación RONI (caso compuesto)", () => {
  it("muestra 27x, $256,000 invertidos y $6,980,000 de negocio", async () => {
    await openDemoReveal();
    expect(screen.getByText("Paso 5 de 10")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tu RONI: 27x" })).toBeInTheDocument();
    expect(screen.getByText("Por cada peso invertido en Business Republic, tu red generó 27.")).toBeInTheDocument();
    expect(screen.getByText("Inversión en 4 años")).toBeInTheDocument();
    expect(screen.getByTestId("investment")).toHaveTextContent("$256,000");
    expect(screen.getByTestId("business")).toHaveTextContent("$6,980,000");
    expect(screen.getByText("5 proyectos y 4 recurrentes")).toBeInTheDocument();
  });
  it("12 % directos y 88 % de contactos que te presentaron", async () => {
    await openDemoReveal();
    expect(screen.getByRole("img", { name: "12% de contactos directos y 88% de contactos que te presentaron" })).toBeInTheDocument();
  });
  it("contacto más valioso: Ana R. abrió 3 contactos y $4,420,000", async () => {
    await openDemoReveal();
    expect(screen.getByText("Contacto más valioso: Ana R.")).toBeInTheDocument();
    expect(screen.getByText("No te compró nada. Te abrió 3 contactos y $4,420,000.")).toBeInTheDocument();
  });
  it("«¿Y si no hubieras dado seguimiento?» avanza al paso 7", async () => {
    await openDemoReveal();
    await userEvent.click(screen.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }));
    expect(screen.getByText("Paso 7 de 10")).toBeInTheDocument();
  });
});

describe("pantalla 06 · cadena de un contacto", () => {
  const openChainFromNetwork = async (name: RegExp) => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
    await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
    await userEvent.click(screen.getByRole("button", { name }));
  };

  it("desde la revelación: la cadena de Ana R. vale $4,420,000 con origen y 4 eslabones, con fechas", async () => {
    await openDemoReveal();
    await userEvent.click(screen.getByRole("button", { name: "Ver la cadena de Ana R." }));
    expect(screen.getByText("Paso 6 de 10")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ana R. vale $4,420,000 en tu negocio" })).toBeInTheDocument();
    expect(screen.getByText("Todo lo que nació de un desayuno")).toBeInTheDocument();
    expect(screen.getByText("Desayuno Business Republic")).toBeInTheDocument();
    expect(screen.getByText("Origen · 2022")).toBeInTheDocument();
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(5); // origen + Ana + Luis + Sofía + Dario
    expect(within(rows[1]).getByText("Alianza · abr 2022")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Proyecto · presentado por Ana R. · jul 2022")).toBeInTheDocument();
    expect(within(rows[3]).getByText("$2,880,000")).toBeInTheDocument();
    expect(within(rows[3]).getByText("Recurrente $720,000 al año · 48 meses · presentado por Ana R. · sep 2022")).toBeInTheDocument();
    expect(within(rows[4]).getByText("Recurrente $720,000 al año · 24 meses · presentado por Sofía T. · jun 2023")).toBeInTheDocument();
    expect(screen.getByTestId("chain-total")).toHaveTextContent("$4,420,000");
  });
  it("Atrás regresa a la revelación si se abrió desde ahí", async () => {
    await openDemoReveal();
    await userEvent.click(screen.getByRole("button", { name: "Ver la cadena de Ana R." }));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 5 de 10")).toBeInTheDocument();
  });
  it("un contacto presentado: muestra el origen y a sus presentadores como contexto, sin sumarlos", async () => {
    await openChainFromNetwork(/^Sofía T\./);
    expect(screen.getByRole("heading", { name: "Sofía T. vale $4,320,000 en tu negocio" })).toBeInTheDocument();
    expect(screen.getByText("Todo lo que nació de Sofía T.")).toBeInTheDocument();
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(4); // origen (Ana es el primer contacto) + Ana (contexto) + Sofía + Dario
    expect(within(rows[0]).getByText("Desayuno Business Republic")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Alianza · te presentó a Sofía T. · abr 2022")).toBeInTheDocument();
    expect(within(rows[1]).queryByText("$0")).not.toBeInTheDocument(); // el contexto no lleva monto
    expect(screen.getByTestId("chain-total")).toHaveTextContent("$4,320,000");
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 4 de 10")).toBeInTheDocument();
  });
  it("un contacto directo que no es el primero empieza en «Tú», no en el origen", async () => {
    await openChainFromNetwork(/^Jorge P\./);
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(3); // Tú + Jorge + Rocío
    expect(within(rows[0]).getByText("Tú")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Lo conociste directamente · may 2022")).toBeInTheDocument();
    expect(screen.queryByText("Desayuno Business Republic")).not.toBeInTheDocument();
  });
  it("un contacto de una rama que no nació del origen no hereda el origen", async () => {
    await openChainFromNetwork(/^Bea C\./);
    const rows = screen.getAllByRole("listitem");
    expect(rows).toHaveLength(4); // Tú + Pepe + Elsa (contexto) + Bea
    expect(within(rows[0]).getByText("Tú")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Pepe G.")).toBeInTheDocument();
    expect(within(rows[2]).getByText("Elsa N.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bea C. vale $100,000 en tu negocio" })).toBeInTheDocument();
    expect(screen.getByTestId("chain-total")).toHaveTextContent("$100,000");
  });
});

describe("pantalla 05 · red propia", () => {
  const ownRoni = async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
    await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
    await userEvent.click(screen.getByRole("button", { name: "Agregar mi primer contacto" }));
    const sheet = screen.getByRole("dialog", { name: "Nuevo contacto" });
    await userEvent.type(within(sheet).getByLabelText("Nombre o iniciales"), "Mara L.");
    await userEvent.click(within(sheet).getByRole("button", { name: "Agregar a mi red" }));
    await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI" }));
  };

  it("calcula con los años de ingreso hasta hoy y no muestra «datos de ejemplo»", async () => {
    await ownRoni();
    const years = new Date().getFullYear() - 2022 + 1;
    expect(screen.getByText(`Inversión en ${years} años`)).toBeInTheDocument();
    expect(screen.getByTestId("investment")).toHaveTextContent(`$${(64_000 * years).toLocaleString("en-US")}`);
    expect(screen.getByTestId("business")).toHaveTextContent("$720,000");
    expect(screen.queryByText("Datos de ejemplo")).not.toBeInTheDocument();
  });
  it("contacto directo que compró y no abrió a nadie", async () => {
    await ownRoni();
    expect(screen.getByText("Te compró $720,000.")).toBeInTheDocument();
    expect(screen.getByText("1 recurrente")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "100% de contactos directos y 0% de contactos que te presentaron" })).toBeInTheDocument();
  });
});
