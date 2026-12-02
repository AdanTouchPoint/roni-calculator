import { expect, type Page } from "@playwright/test";

/** Marca la casilla del aviso de privacidad y continúa. */
export async function acceptLegal(page: Page) {
  await page.getByRole("checkbox", { name: /He leído este aviso/ }).check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
}

/** Abre la app y acepta el aviso de privacidad (solo aparece en la primera pantalla). */
export async function openApp(page: Page) {
  await page.goto("/");
  await acceptLegal(page);
}
