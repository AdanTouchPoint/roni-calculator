import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import App from "./App";

describe("App", () => {
  it("muestra el menú con los dos flujos", () => {
    render(<App legalAccepted />);
    expect(screen.getByRole("heading", { name: "RONI" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /RONI real/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /RONI proyectado/ })).toBeInTheDocument();
  });

  it("«RONI proyectado» va primero y destacado; «RONI real» es la segunda opción", () => {
    render(<App legalAccepted />);
    const options = screen.getAllByRole("button", { name: /^(0[12])?\s*RONI (real|proyectado)/ });
    expect(options.map((o) => o.textContent)).toEqual([
      expect.stringContaining("RONI proyectado"),
      expect.stringContaining("RONI real"),
    ]);
    expect(options[0]).toHaveClass("home__card--primary");
    expect(options[1]).not.toHaveClass("home__card--primary");
  });
  it("entra al flujo real con encabezado y paso, sin etiqueta de ejemplo", async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
    expect(screen.getByText("Paso 1 de 10")).toBeInTheDocument();
    expect(screen.queryByText("Datos de ejemplo")).not.toBeInTheDocument();
  });

  it("entra al flujo proyectado y regresa al inicio con Atrás", async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
    expect(screen.getByText("Paso 1 de 9")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Atrás" }));
    expect(screen.getByRole("heading", { name: "RONI" })).toBeInTheDocument();
  });

  it("el logo regresa al inicio", async () => {
    render(<App legalAccepted />);
    await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
    await userEvent.click(screen.getByRole("button", { name: "Ir al inicio" }));
    expect(screen.getByRole("button", { name: /RONI proyectado/ })).toBeInTheDocument();
  });

  describe("foco al cambiar de pantalla", () => {
    it("al entrar a un flujo y avanzar, el foco va al título de la nueva pantalla", async () => {
      render(<App legalAccepted />);
      await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
      expect(screen.getByRole("heading", { name: "¿Cuánto negocio te ha dado tu red?" })).toHaveFocus();
      await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
      expect(screen.getByRole("heading", { name: "Empecemos por el origen" })).toHaveFocus();
    });
    it("en una pantalla sin título el foco va a la pantalla, no se pierde en el documento", async () => {
      render(<App legalAccepted />);
      await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
      await userEvent.click(screen.getByRole("button", { name: "Ver un caso real (demo)" }));
      expect(document.activeElement).not.toBe(document.body);
      expect(document.activeElement?.tagName).toBe("MAIN");
    });
    it("la hoja de nuevo contacto conserva el foco en su campo de nombre", async () => {
      render(<App legalAccepted />);
      await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
      await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
      await userEvent.click(screen.getByRole("button", { name: "Agregar mi primer contacto" }));
      expect(screen.getByLabelText("Nombre o iniciales")).toHaveFocus();
    });
  });

  describe("aviso de privacidad (solo en la primera pantalla)", () => {
    it("aparece al abrir la app y deja el inicio inerte por detrás", () => {
      render(<App />);
      expect(screen.getByRole("dialog", { name: "Aviso de privacidad" })).toBeInTheDocument();
      expect(document.querySelector("main.app")).toHaveAttribute("inert");
    });
    it("las opciones del inicio están dentro del contenedor inerte hasta aceptar", () => {
      render(<App />);
      // jsdom no aplica «inert» al árbol accesible; en un navegador real no se pueden tocar (lo verifica el E2E)
      expect(screen.getByRole("button", { name: /RONI real/ }).closest("[inert]")).not.toBeNull();
      expect(screen.getByRole("button", { name: /RONI proyectado/ }).closest("[inert]")).not.toBeNull();
    });
    it("al aceptar desaparece, el inicio se activa y el foco va al título", async () => {
      render(<App />);
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.querySelector("main.app")).not.toHaveAttribute("inert");
      expect(screen.getByRole("heading", { name: "RONI" })).toHaveFocus();
      expect(screen.getByRole("button", { name: /RONI real/ })).toBeInTheDocument();
    });
    it("después de aceptar se puede entrar a cualquier flujo", async () => {
      render(<App />);
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
      await userEvent.click(screen.getByRole("button", { name: /RONI proyectado/ }));
      expect(screen.getByText("Paso 1 de 9")).toBeInTheDocument();
    });
    it("no vuelve a aparecer al regresar al inicio en la misma sesión", async () => {
      render(<App />);
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
      await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(); // ni dentro de los flujos
      await userEvent.click(screen.getByRole("button", { name: "Ir al inicio" }));
      expect(screen.getByRole("button", { name: /RONI proyectado/ })).toBeInTheDocument();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    const accept = async () => {
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
    };

    it("al recargar dentro de las 24 horas ya no vuelve a pedirse", async () => {
      const first = render(<App />);
      await accept();
      first.unmount(); // equivale a recargar la página
      render(<App />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(document.querySelector("main.app")).not.toHaveAttribute("inert");
      expect(screen.getByRole("button", { name: /RONI real/ })).toBeInTheDocument();
    });
    it("a las 24 horas vuelve a pedirse; a las 23 h 59 min todavía no", async () => {
      vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-03T12:00:00Z") });
      try {
        const first = render(<App />);
        await accept();
        first.unmount();

        vi.setSystemTime(new Date("2026-11-04T11:59:00Z"));
        const again = render(<App />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        again.unmount();

        vi.setSystemTime(new Date("2026-11-04T12:00:00Z"));
        render(<App />);
        expect(screen.getByRole("dialog", { name: "Aviso de privacidad" })).toBeInTheDocument();
      } finally {
        vi.useRealTimers();
      }
    });
    it("aceptar guarda solo la hora en el dispositivo: nada de lo que el usuario captura", async () => {
      render(<App />);
      await accept();
      expect(localStorage.length).toBe(1);
      expect(localStorage.key(0)).toBe("roni.legal.acceptedAt");
      expect(localStorage.getItem("roni.legal.acceptedAt")).toMatch(/^\d+$/);
      expect(document.cookie).toBe("");
    });
    it("capturar datos en los flujos no agrega nada al almacenamiento", async () => {
      render(<App />);
      await accept();
      await userEvent.click(screen.getByRole("button", { name: /RONI real/ }));
      await userEvent.click(screen.getByRole("button", { name: "Trazar mi red" }));
      await userEvent.click(screen.getByRole("button", { name: "Agregar mi primer contacto" }));
      await userEvent.type(screen.getByLabelText("Nombre o iniciales"), "Persona Secreta");
      await userEvent.click(screen.getByRole("button", { name: "Agregar a mi red" }));
      expect(localStorage.length).toBe(1);
      expect(JSON.stringify({ ...localStorage })).not.toContain("Persona Secreta");
      expect(sessionStorage.length).toBe(0);
    });
    it("un valor guardado dañado se ignora y se vuelve a pedir", () => {
      localStorage.setItem("roni.legal.acceptedAt", "basura");
      render(<App />);
      expect(screen.getByRole("dialog", { name: "Aviso de privacidad" })).toBeInTheDocument();
    });
    it("sin almacenamiento disponible el aviso funciona y se pide en cada visita", async () => {
      const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("bloqueado"); });
      const first = render(<App />);
      await accept();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(); // en esta visita sí avanza
      first.unmount();
      render(<App />);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      set.mockRestore();
    });
  });
});
