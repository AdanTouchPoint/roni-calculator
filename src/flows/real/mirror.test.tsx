import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../../App";

const goDemo = async (stopAt: 5 | 7 | 8 | 9) => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
  await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
  await userEvent.click(screen.getByRole("button", { name: "Ver mi RONI" }));
  if (stopAt === 5) return;
  await userEvent.click(screen.getByRole("button", { name: "¿Y si no hubieras dado seguimiento?" }));
  if (stopAt === 7) return;
  await userEvent.click(screen.getByRole("button", { name: "Activar el espejo" }));
  if (stopAt === 8) return;
  await userEvent.click(screen.getByRole("button", { name: "Apagar toda la red" }));
};
const node = (name: RegExp) => screen.getByRole("button", { name });

describe("pantalla 07 · transición al espejo", () => {
  it("muestra el mensaje, usa el tema oscuro y ofrece activar o volver", async () => {
    await goDemo(7);
    expect(screen.getByText("Paso 7 de 10")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ahora veamos lo que no existiría." })).toBeInTheDocument();
    expect(screen.getByText(/Todo lo que nació de él desaparece de tu red/)).toBeInTheDocument();
    expect(document.body).toHaveClass("theme-mirror");
    expect(screen.getByRole("img", { name: "Business Republic" })).toHaveAttribute("src", "/brand/business-republic-blanco.png");
  });
  it("«Volver a mi RONI» regresa a la revelación y quita el tema oscuro", async () => {
    await goDemo(7);
    await userEvent.click(screen.getByRole("button", { name: "Volver a mi RONI" }));
    expect(screen.getByText("Paso 5 de 10")).toBeInTheDocument();
    expect(document.body).not.toHaveClass("theme-mirror");
  });
  it("Atrás regresa a la revelación", async () => {
    await goDemo(7);
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 5 de 10")).toBeInTheDocument();
  });
  it("después de ver la cadena, Atrás desde el espejo sigue yendo a la revelación", async () => {
    await goDemo(5);
    await userEvent.click(screen.getByRole("button", { name: "Ver la cadena de Ana R." }));
    await userEvent.click(screen.getByRole("button", { name: "¿Y si no le hubieras dado seguimiento?" }));
    expect(screen.getByText("Paso 7 de 10")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Paso 5 de 10")).toBeInTheDocument();
  });
});

describe("pantalla 08 · cortar un contacto", () => {
  it("al entrar nada está cortado: red completa de $6,980,000 y Restaurar bloqueado", async () => {
    await goDemo(8);
    expect(screen.getByText("Paso 8 de 10")).toBeInTheDocument();
    expect(screen.getByText("Tu red completa")).toBeInTheDocument();
    expect(screen.getByTestId("remaining-total")).toHaveTextContent("$6,980,000");
    expect(screen.getByRole("button", { name: "Restaurar" })).toBeDisabled();
  });
  it("cortar a Ana R.: −$4,420,000, la red baja a $2,560,000 y 3 contactos desaparecen", async () => {
    await goDemo(8);
    await userEvent.click(node(/^Ana R\./));
    expect(screen.getByText("Sin seguimiento a Ana R.")).toBeInTheDocument();
    expect(screen.getByTestId("lost-total")).toHaveTextContent("−$4,420,000");
    expect(screen.getByText("3 contactos que nunca habrías conocido")).toBeInTheDocument();
    expect(screen.getByText("Tu red sin Ana R.")).toBeInTheDocument();
    expect(screen.getByTestId("remaining-total")).toHaveTextContent("$2,560,000");
    expect(screen.getByRole("button", { name: "Ana R., 1º grado, alianza, $0, cortado" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Sofía T., 2º grado, cliente recurrente, $2,880,000, no existiría" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Dario K., 3º grado, cliente recurrente, $1,440,000, no existiría" })).toBeInTheDocument();
  });
  it("lo que desapareció con otro contacto no se puede tocar", async () => {
    await goDemo(8);
    await userEvent.click(node(/^Ana R\./));
    expect(screen.queryByRole("button", { name: /^Sofía T\./ })).not.toBeInTheDocument();
  });
  it("tocar otro contacto cambia el corte; tocar el cortado lo restaura", async () => {
    await goDemo(8);
    await userEvent.click(node(/^Ana R\./));
    await userEvent.click(node(/^Mara L\./));
    expect(screen.getByText("Sin seguimiento a Mara L.")).toBeInTheDocument();
    expect(screen.getByTestId("lost-total")).toHaveTextContent("−$2,160,000"); // Mara 720,000 + Iván 1,440,000
    expect(screen.getByTestId("remaining-total")).toHaveTextContent("$4,820,000");
    await userEvent.click(screen.getByRole("button", { name: /^Mara L\., .*cortado$/ }));
    expect(screen.getByText("Tu red completa")).toBeInTheDocument();
    expect(screen.getByTestId("remaining-total")).toHaveTextContent("$6,980,000");
  });
  it("«Restaurar» devuelve la red completa", async () => {
    await goDemo(8);
    await userEvent.click(node(/^Ana R\./));
    await userEvent.click(screen.getByRole("button", { name: "Restaurar" }));
    expect(screen.getByTestId("remaining-total")).toHaveTextContent("$6,980,000");
    expect(screen.queryByTestId("lost-total")).not.toBeInTheDocument();
  });
  it("cortar un contacto sin descendientes: «No abrió a nadie más»", async () => {
    await goDemo(8);
    await userEvent.click(node(/^Bea C\./));
    expect(screen.getByTestId("lost-total")).toHaveTextContent("−$100,000");
    expect(screen.getByText("No abrió a nadie más")).toBeInTheDocument();
  });
  it("al volver a activar el espejo el corte se limpia", async () => {
    await goDemo(8);
    await userEvent.click(node(/^Ana R\./));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    await userEvent.click(screen.getByRole("button", { name: "Activar el espejo" }));
    expect(screen.getByText("Tu red completa")).toBeInTheDocument();
  });
});

describe("pantalla 09 · apagar toda la red", () => {
  it("−$6,980,000 con 11 contactos, 9 clientes y 2 alianzas", async () => {
    await goDemo(9);
    expect(screen.getByText("Paso 9 de 10")).toBeInTheDocument();
    expect(screen.getByTestId("network-off-total")).toHaveTextContent("−$6,980,000");
    expect(screen.getByText("en negocio que hoy no existiría")).toBeInTheDocument();
  });
  it("compara lo ahorrado ($256,000) contra lo que no se generaría ($6,980,000): 27 veces", async () => {
    await goDemo(9);
    expect(screen.getByTestId("saved")).toHaveTextContent("$256,000");
    expect(screen.getByTestId("lost")).toHaveTextContent("$6,980,000");
    expect(screen.getByText("No invertir te habría costado 27 veces lo que te ahorrabas.")).toBeInTheDocument();
  });
  it("conteos por tipo", async () => {
    await goDemo(9);
    const group = (term: string) => screen.getByText(term).closest("div") as HTMLElement;
    expect(within(group("contactos")).getByText("11")).toBeInTheDocument();
    expect(within(group("clientes")).getByText("9")).toBeInTheDocument();
    expect(within(group("alianzas")).getByText("2")).toBeInTheDocument();
  });
  it("«Volver a mi red» regresa a la red y «Ver mi tarjeta» avanza al paso 10", async () => {
    await goDemo(9);
    await userEvent.click(screen.getByRole("button", { name: "Volver a mi red" }));
    expect(screen.getByText("Paso 4 de 10")).toBeInTheDocument();
    expect(document.body).not.toHaveClass("theme-mirror");
  });
  it("«Ver mi tarjeta RONI» avanza al paso 10", async () => {
    await goDemo(9);
    await userEvent.click(screen.getByRole("button", { name: "Ver mi tarjeta RONI" }));
    expect(screen.getByText("Paso 10 de 10")).toBeInTheDocument();
  });
});
