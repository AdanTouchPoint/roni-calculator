import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useReducer } from "react";
import type { BrStandards } from "../../data/br-standards";
import { initialProjected, projectedReducer } from "../../state/projected";
import App from "../../App";
import Exposure from "./Exposure";

const toStep = async (target: 3 | 4 | 5) => {
  render(<App legalAccepted />);
  await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
  await userEvent.click(screen.getByRole("button", { name: "Proyectar mi RONI" }));
  for (let step = 2; step < target; step++) await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
};
const stepper = (name: RegExp | string) => screen.getByRole("group", { name });

describe("P3 · ¿Qué tan bien conviertes?", () => {
  it("viene con 2 de 10 aceptan, 1 de 10 cierra, 1 referido por cliente y 4 de 10 referidos cierran", async () => {
    await toStep(3);
    expect(screen.getByText("Paso 3 de 9")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "¿Qué tan bien conviertes?" })).toBeInTheDocument();
    expect(screen.getByLabelText("De cada 10 contactos, ¿cuántos aceptan una reunión?")).toHaveValue("2");
    expect(screen.getByLabelText("De cada 10 reuniones, ¿cuántas cierras?")).toHaveValue("1");
    expect(screen.getByLabelText("Referidos que te da cada cliente al año")).toHaveValue("1");
    expect(screen.getByLabelText("De cada 10 referidos, ¿cuántos cierras?")).toHaveValue("4");
    expect(screen.getByText("Efecto red")).toBeInTheDocument();
    expect(screen.getByText(/parte de los valores sugeridos por Business Republic/)).toBeInTheDocument();
  });
  it("mover un control cambia su valor y se conserva al ir a P4 y volver", async () => {
    await toStep(3);
    fireEvent.change(screen.getByLabelText("De cada 10 reuniones, ¿cuántas cierras?"), { target: { value: "2.5" } });
    expect(screen.getByLabelText("De cada 10 reuniones, ¿cuántas cierras?")).toHaveValue("2.5");
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByLabelText("De cada 10 reuniones, ¿cuántas cierras?")).toHaveValue("2.5");
  });
  it("la tasa de aceptación cambia las reuniones al año que se ven en P4", async () => {
    await toStep(3);
    fireEvent.change(screen.getByLabelText("De cada 10 contactos, ¿cuántos aceptan una reunión?"), { target: { value: "5" } });
    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    // 192 contactos × 50 % = 96 + 24 = 120 reuniones
    expect(screen.getByTestId("meetings")).toHaveTextContent("120");
  });
});

describe("P4 · ¿Cuánta gente vas a conocer?", () => {
  it("viene con 2 eventos, 8 contactos, 2 reuniones: 192 contactos y 62 reuniones al año", async () => {
    await toStep(4);
    expect(screen.getByText("Paso 4 de 9")).toBeInTheDocument();
    expect(within(stepper(/Eventos BR al mes/)).getByText("2")).toBeInTheDocument();
    expect(within(stepper(/Contactos nuevos por evento/)).getByText("8")).toBeInTheDocument();
    expect(within(stepper(/BR Connections/)).getByText("2")).toBeInTheDocument();
    expect(screen.getByTestId("new-contacts")).toHaveTextContent("192");
    expect(screen.getByTestId("meetings")).toHaveTextContent("62");
  });
  it("+ y − cambian el valor y recalculan; no baja de 0", async () => {
    await toStep(4);
    const events = stepper(/Eventos BR al mes/);
    await userEvent.click(within(events).getByRole("button", { name: "Aumentar" }));
    expect(within(events).getByText("3")).toBeInTheDocument();
    expect(screen.getByTestId("new-contacts")).toHaveTextContent("288"); // 3 × 8 × 12
    await userEvent.click(within(events).getByRole("button", { name: "Disminuir" }));
    await userEvent.click(within(events).getByRole("button", { name: "Disminuir" }));
    await userEvent.click(within(events).getByRole("button", { name: "Disminuir" }));
    expect(within(events).getByRole("button", { name: "Disminuir" })).toBeDisabled();
    expect(screen.getByTestId("new-contacts")).toHaveTextContent("0");
  });
  it("sin estándares BR la lectura dice «Pendiente estándar BR» en los tres", async () => {
    await toStep(4);
    expect(screen.getAllByText("Pendiente estándar BR")).toHaveLength(3);
  });
  it("sin ninguna fuente de reuniones avisa y bloquea Siguiente", async () => {
    await toStep(4);
    for (const label of [/Eventos BR al mes/, /BR Connections/]) {
      const group = stepper(label);
      await userEvent.click(within(group).getByRole("button", { name: "Disminuir" }));
      await userEvent.click(within(group).getByRole("button", { name: "Disminuir" }));
    }
    expect(screen.getByRole("alert")).toHaveTextContent("Captura al menos una fuente de reuniones");
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
  });
});

describe("P4 · estándares BR (inyectados)", () => {
  const standards: BrStandards = {
    eventsPerMonth: { average: 4, min: 3, max: 6 },
    contactsPerEvent: { average: 10, min: 5, max: 15 },
    platformMeetingsPerMonth: { average: 3, min: 1, max: 5 },
  };
  function Harness({ patch = {} }: { patch?: Partial<typeof initialProjected.inputs> }) {
    const [state, dispatch] = useReducer(projectedReducer, { ...initialProjected, inputs: { ...initialProjected.inputs, ...patch } });
    return <Exposure state={state} onChange={dispatch} onNext={() => {}} standards={standards} />;
  }

  it("lectura frente al rango: 2 eventos está debajo de 3–6; 8 contactos dentro; 2 reuniones dentro", () => {
    render(<Harness />);
    expect(within(stepper(/Eventos BR al mes/)).getByText("Debajo del rango BR")).toBeInTheDocument();
    expect(within(stepper(/Contactos nuevos por evento/)).getByText("Dentro del rango BR")).toBeInTheDocument();
    expect(within(stepper(/BR Connections/)).getByText("Dentro del rango BR")).toBeInTheDocument();
  });
  it("si el valor es 0 usa el promedio BR y lo dice", () => {
    render(<Harness patch={{ eventsPerMonth: 0 }} />);
    expect(within(stepper(/Eventos BR al mes/)).getByText("Usamos el promedio BR: 4")).toBeInTheDocument();
    expect(screen.getByTestId("new-contacts")).toHaveTextContent("384"); // 4 × 8 × 12
  });
  it("arriba del rango", () => {
    render(<Harness patch={{ eventsPerMonth: 9 }} />);
    expect(within(stepper(/Eventos BR al mes/)).getByText("Arriba del rango BR")).toBeInTheDocument();
  });
});

describe("P5 · tu inversión en Business Republic", () => {
  it("$64,000 al año, $192,000 en 3 años y $1,026 por reunión (entre 62 reuniones)", async () => {
    await toStep(5);
    expect(screen.getByText("Paso 5 de 9")).toBeInTheDocument();
    expect(screen.getByLabelText("Membresía anual")).toHaveValue("$40,000");
    expect(screen.getByLabelText("Gasto en eventos al mes")).toHaveValue("$2,000");
    expect(screen.getByTestId("annual-investment")).toHaveTextContent("$64,000");
    expect(screen.getByTestId("three-year-investment")).toHaveTextContent("$192,000");
    expect(screen.getByTestId("cost-per-meeting")).toHaveTextContent("$1,026");
    expect(screen.getByText("$64,000 al año entre 62 reuniones")).toBeInTheDocument();
  });
  it("cambiar la membresía recalcula todo", async () => {
    await toStep(5);
    const membership = screen.getByLabelText("Membresía anual");
    await userEvent.clear(membership);
    await userEvent.type(membership, "200000");
    expect(screen.getByTestId("annual-investment")).toHaveTextContent("$224,000");
    expect(screen.getByTestId("three-year-investment")).toHaveTextContent("$672,000");
    expect(screen.getByTestId("cost-per-meeting")).toHaveTextContent("$3,590"); // 224,000 / 62.4
  });
  it("sin inversión no se puede ver la proyección", async () => {
    await toStep(5);
    await userEvent.clear(screen.getByLabelText("Membresía anual"));
    await userEvent.clear(screen.getByLabelText("Gasto en eventos al mes"));
    expect(screen.getByRole("button", { name: "Ver mi proyección" })).toBeDisabled();
  });
  it("«Ver mi proyección» avanza al paso 6", async () => {
    await toStep(5);
    await userEvent.click(screen.getByRole("button", { name: "Ver mi proyección" }));
    expect(screen.getByText("Paso 6 de 9")).toBeInTheDocument();
  });
});
