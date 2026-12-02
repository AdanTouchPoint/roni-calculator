import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { LEGAL } from "../data/legal";
import LegalNotice from "./LegalNotice";

describe("LegalNotice", () => {
  it("es un diálogo modal con título y descripción accesibles", () => {
    render(<LegalNotice onAccept={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Aviso de privacidad" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription(expect.stringContaining("ninguna base de datos"));
  });
  it("el foco entra al aviso al abrirse", () => {
    render(<LegalNotice onAccept={() => {}} />);
    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  describe("contenido: enfocado en que no se guarda nada", () => {
    it("dice que los datos solo se usan para calcular en el momento", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.getByText(/únicamente para realizar los cálculos en el momento en que usa la aplicación/)).toBeInTheDocument();
    });
    it("dice que no se almacenan en ninguna base de datos ni se envían a un servidor", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.getByText(/No se almacena en ninguna base de datos ni se envía a ningún servidor/)).toBeInTheDocument();
      expect(screen.getByText(/Al cerrar o recargar la página, se borra/)).toBeInTheDocument();
    });
    it("es transparente sobre lo único que se recuerda: que se aceptó, durante 24 horas", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.getByText(/su dispositivo recuerda únicamente que usted lo aceptó, durante 24 horas/)).toBeInTheDocument();
    });
    it("aclara que solo sale del dispositivo si el usuario comparte o envía por correo", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.getByText(/Solo sale de su dispositivo si usted decide compartir la tarjeta o enviar su proyección por correo/)).toBeInTheDocument();
    });
    it("aclara que los resultados son estimaciones, sin garantía ni asesoría", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.getByText(/estimaciones informativas.*no constituyen asesoramiento profesional ni garantía de resultados futuros/)).toBeInTheDocument();
    });
    it("no promete cosas falsas: no habla de «tras finalizar el cálculo» ni de términos que no existen", () => {
      expect(LEGAL.paragraphs.join(" ")).not.toMatch(/una vez finalizado|términos de uso/i);
    });
  });

  describe("no recoge datos", () => {
    it("solo tiene una casilla de confirmación: ningún campo de texto, correo ni teléfono", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.getAllByRole("checkbox")).toHaveLength(1);
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
      expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
      expect(document.querySelector("form")).toBeNull();
    });
    it("no escribe nada en el dispositivo (ni localStorage ni sessionStorage ni cookies)", async () => {
      const local = vi.spyOn(Storage.prototype, "setItem");
      render(<LegalNotice onAccept={() => {}} />);
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
      expect(local).not.toHaveBeenCalled();
      expect(document.cookie).toBe("");
      local.mockRestore();
    });
  });

  describe("aceptar", () => {
    it("«Continuar» está deshabilitado hasta marcar la casilla", async () => {
      const onAccept = vi.fn();
      render(<LegalNotice onAccept={onAccept} />);
      const button = screen.getByRole("button", { name: "Continuar" });
      expect(button).toBeDisabled();
      await userEvent.click(button);
      expect(onAccept).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole("checkbox", { name: LEGAL.checkbox }));
      expect(button).toBeEnabled();
      await userEvent.click(button);
      expect(onAccept).toHaveBeenCalledTimes(1);
    });
    it("desmarcar la casilla vuelve a bloquear el botón", async () => {
      render(<LegalNotice onAccept={() => {}} />);
      const box = screen.getByRole("checkbox");
      await userEvent.click(box);
      await userEvent.click(box);
      expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
    });
    it("no se puede cerrar con Escape", async () => {
      const onAccept = vi.fn();
      render(<LegalNotice onAccept={onAccept} />);
      await userEvent.keyboard("{Escape}");
      expect(onAccept).not.toHaveBeenCalled();
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
    it("se puede aceptar solo con el teclado", async () => {
      const onAccept = vi.fn();
      render(<LegalNotice onAccept={onAccept} />);
      await userEvent.tab();
      // primero el texto, que tiene scroll propio y debe poder desplazarse con el teclado
      expect(screen.getByRole("region", { name: "Aviso de privacidad" })).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByRole("button", { name: LEGAL.more })).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByRole("checkbox")).toHaveFocus();
      await userEvent.keyboard(" ");
      await userEvent.tab();
      expect(screen.getByRole("button", { name: "Continuar" })).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      expect(onAccept).toHaveBeenCalledTimes(1);
    });
  });

  describe("enlace al aviso completo (opcional)", () => {
    it("sin URL no se muestra enlace", () => {
      render(<LegalNotice onAccept={() => {}} privacyUrl="" />);
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });
    it("con URL se muestra (tras «Ver más») y abre en pestaña nueva", async () => {
      render(<LegalNotice onAccept={() => {}} privacyUrl="https://ejemplo.com/privacidad" />);
      await userEvent.click(screen.getByRole("button", { name: LEGAL.more }));
      const link = screen.getByRole("link", { name: LEGAL.fullNotice });
      expect(link).toHaveAttribute("href", "https://ejemplo.com/privacidad");
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    });
  });

  describe("«Ver más»: el aviso se muestra resumido", () => {
    const shown = LEGAL.paragraphs.slice(0, LEGAL.visibleParagraphs);
    const folded = LEGAL.paragraphs.slice(LEGAL.visibleParagraphs);

    it("al abrir solo se ven los dos primeros párrafos; el resto está oculto", () => {
      render(<LegalNotice onAccept={() => {}} />);
      for (const text of shown) expect(screen.getByText(text)).toBeVisible();
      for (const text of folded) expect(screen.getByText(text)).not.toBeVisible();
      expect(screen.getByRole("button", { name: LEGAL.more })).toHaveAttribute("aria-expanded", "false");
    });
    it("el texto oculto no se expone a lectores de pantalla", () => {
      render(<LegalNotice onAccept={() => {}} />);
      expect(screen.queryByText(folded[0], { selector: "p" })).not.toBeVisible();
      expect(screen.getByRole("dialog")).not.toHaveAccessibleDescription(expect.stringContaining("estimaciones informativas"));
    });
    it("«Ver más» muestra todo y cambia a «Ver menos»; otra pulsación lo vuelve a plegar", async () => {
      render(<LegalNotice onAccept={() => {}} />);
      await userEvent.click(screen.getByRole("button", { name: LEGAL.more }));
      for (const text of LEGAL.paragraphs) expect(screen.getByText(text)).toBeVisible();
      const less = screen.getByRole("button", { name: LEGAL.less });
      expect(less).toHaveAttribute("aria-expanded", "true");
      await userEvent.click(less);
      for (const text of folded) expect(screen.getByText(text)).not.toBeVisible();
      expect(screen.getByRole("button", { name: LEGAL.more })).toBeInTheDocument();
    });
    it("el botón controla el bloque plegado (aria-controls)", () => {
      render(<LegalNotice onAccept={() => {}} />);
      const id = screen.getByRole("button", { name: LEGAL.more }).getAttribute("aria-controls")!;
      expect(document.getElementById(id)).toContainElement(screen.getByText(folded[0]));
    });
    it("no se pide aceptar nada distinto: la casilla sigue disponible sin desplegar", async () => {
      const onAccept = vi.fn();
      render(<LegalNotice onAccept={onAccept} />);
      await userEvent.click(screen.getByRole("checkbox"));
      await userEvent.click(screen.getByRole("button", { name: "Continuar" }));
      expect(onAccept).toHaveBeenCalledTimes(1);
    });
  });
});
