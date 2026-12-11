import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import { MundoDeLaAplicacion } from "../support/mundo";

Given("todavía no publiqué ninguna oferta", async function () {
  await new RepositorioOfertaSql().eliminarTodos();
});

When("visualizo el listado de mis ofertas", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/mis-ofertas");
});

Then("no se lista ninguna oferta", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("heading", { name: "Mis ofertas", level: 1 })).toBeVisible();
  await expect(this.pagina.locator(".oferta")).toHaveCount(0);
});

Then("se muestra el mensaje {string}", async function (this: MundoDeLaAplicacion, mensaje: string) {
  await expect(this.pagina.getByText(mensaje)).toBeVisible();
});

When("hago clic en {string} en la barra de navegación", async function (this: MundoDeLaAplicacion, link: string) {
  await this.pagina.getByRole("navigation").getByRole("link", { name: link, exact: true }).click();
});

Then("veo el listado de mis ofertas", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina).toHaveURL("/mis-ofertas");
  await expect(this.pagina.getByRole("heading", { name: "Mis ofertas", level: 1 })).toBeVisible();
});

// Se busca el botón dentro de la tarjeta de esa oferta, para no confundirlo con el de otra
When(
  "presiono {string} en la oferta {string}",
  async function (this: MundoDeLaAplicacion, boton: string, titulo: string) {
    const tarjeta = this.pagina
      .locator(".oferta")
      .filter({ has: this.pagina.locator(".oferta-titulo", { hasText: titulo }) });
    await tarjeta.getByRole("link", { name: boton, exact: true }).click();
  },
);

When("presiono el link {string}", async function (this: MundoDeLaAplicacion, link: string) {
  await this.pagina.getByRole("main").getByRole("link", { name: link, exact: true }).click();
});
