import { expect, test, type Page } from "@playwright/test";
import { openApp } from "./helpers";

/** Recorrido completo del flujo real (pantallas 01 a 10) en los dos tamaños de referencia. */
const VIEWPORTS = [
  { name: "móvil 390×844", width: 390, height: 844 },
  { name: "tablet 768×1024", width: 768, height: 1024 },
];

const noOverflow = async (page: Page, where: string) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `desborda horizontalmente en ${where}`).toBeLessThanOrEqual(0);
};
const step = (page: Page, n: number) => expect(page.getByText(`Paso ${n} de 10`)).toBeVisible();

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("recorrido demo: 01 → 10 con las cifras del caso compuesto", async ({ page }) => {
      await openApp(page);
      await page.getByRole("button", { name: /RONI real/ }).click();
      await step(page, 1); await noOverflow(page, "01");

      await page.getByRole("button", { name: "Ver un caso real (demo)" }).click();
      await step(page, 4);
      await expect(page.getByTestId("business-total")).toHaveText("$6,980,000");
      await noOverflow(page, "04");

      await page.getByRole("button", { name: "Ver mi RONI" }).click();
      await step(page, 5);
      await expect(page.getByRole("heading", { name: "Tu RONI: 27x" })).toBeVisible();
      await expect(page.getByTestId("investment")).toHaveText("$256,000");
      await noOverflow(page, "05");

      await page.getByRole("button", { name: "Ver la cadena de Ana R." }).click();
      await step(page, 6);
      await expect(page.getByTestId("chain-total")).toHaveText("$4,420,000");
      await noOverflow(page, "06");

      await page.getByRole("button", { name: "¿Y si no le hubieras dado seguimiento?" }).click();
      await step(page, 7); await noOverflow(page, "07");

      await page.getByRole("button", { name: "Activar el espejo" }).click();
      await step(page, 8);
      await page.getByRole("button", { name: /^Ana R\./ }).click();
      await expect(page.getByTestId("lost-total")).toHaveText("−$4,420,000");
      await expect(page.getByTestId("remaining-total")).toHaveText("$2,560,000");
      await noOverflow(page, "08");

      await page.getByRole("button", { name: "Apagar toda la red" }).click();
      await step(page, 9);
      await expect(page.getByTestId("network-off-total")).toHaveText("−$6,980,000");
      await noOverflow(page, "09");

      await page.getByRole("button", { name: "Ver mi tarjeta RONI" }).click();
      await step(page, 10);
      await expect(page.getByRole("article", { name: "Tarjeta Mi RONI" })).toContainText("27x");
      await noOverflow(page, "10");
    });

    test("recorrido red propia: 01 → 10 agregando contactos con fecha", async ({ page }) => {
      await openApp(page);
      await page.getByRole("button", { name: /RONI real/ }).click();
      await page.getByRole("button", { name: "Trazar mi red" }).click();
      await step(page, 2);
      await expect(page.getByTestId("annual-investment")).toHaveText("$64,000");
      await noOverflow(page, "02");

      await page.getByRole("button", { name: "Agregar mi primer contacto" }).click();
      await step(page, 3);
      const sheet = page.getByRole("dialog", { name: "Nuevo contacto" });
      await noOverflow(page, "03");

      // Ana R.: alianza, abr 2022
      await sheet.getByLabel("Nombre o iniciales").fill("Ana R.");
      await sheet.getByLabel("Mes").selectOption("4");
      await sheet.getByLabel("Año").fill("2022");
      await sheet.getByRole("radio", { name: "Alianza" }).click();
      await sheet.getByRole("button", { name: "Agregar a mi red" }).click();
      await step(page, 4);

      // Sofía T.: recurrente 48 meses, presentada por Ana, sep 2022
      await page.getByRole("button", { name: "+ Contacto" }).click();
      await sheet.getByLabel("Nombre o iniciales").fill("Sofía T.");
      await sheet.getByLabel("¿Quién te lo presentó?").selectOption({ label: "Ana R." });
      await sheet.getByLabel("Mes").selectOption("9");
      await sheet.getByLabel("Año").fill("2022");
      await sheet.getByLabel("Duración").selectOption("48");
      await sheet.getByRole("button", { name: "Agregar a mi red" }).click();
      await expect(page.getByTestId("business-total")).toHaveText("$2,880,000");
      await expect(page.getByText("2 contactos · 2 generaciones · desde 2022")).toBeVisible();
      await noOverflow(page, "04 con red propia");

      await page.getByRole("button", { name: "Ver mi RONI" }).click();
      await step(page, 5);
      await expect(page.getByTestId("business")).toHaveText("$2,880,000");
      await noOverflow(page, "05 con red propia");

      await page.getByRole("button", { name: "Ver la cadena de Ana R." }).click();
      await expect(page.getByText("Origen · 2022")).toBeVisible();
      await expect(page.getByTestId("chain-total")).toHaveText("$2,880,000");
      await noOverflow(page, "06 con red propia");

      await page.getByRole("button", { name: "¿Y si no le hubieras dado seguimiento?" }).click();
      await page.getByRole("button", { name: "Activar el espejo" }).click();
      await page.getByRole("button", { name: /^Ana R\./ }).click();
      await expect(page.getByTestId("lost-total")).toHaveText("−$2,880,000");
      await expect(page.getByTestId("remaining-total")).toHaveText("$0");
      await page.getByRole("button", { name: "Apagar toda la red" }).click();
      await expect(page.getByTestId("network-off-total")).toHaveText("−$2,880,000");
      await noOverflow(page, "09 con red propia");

      await page.getByRole("button", { name: "Ver mi tarjeta RONI" }).click();
      await step(page, 10);
      const card = page.getByRole("article", { name: "Tarjeta Mi RONI" });
      await expect(card).not.toContainText("Datos de ejemplo");
      await expect(card).toContainText("$2,880,000 en negocio desde 2022.");
      await noOverflow(page, "10 con red propia");
    });
  });
}
