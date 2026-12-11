import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { MundoDeLaAplicacion } from "../support/mundo";

When("cierra la oferta {string}", async function (this: MundoDeLaAplicacion, titulo: string) {
  await this.pagina.goto("/mis-ofertas");
  const tarjetaDeLaOferta = this.pagina.locator(".oferta", { hasText: titulo });
  await tarjetaDeLaOferta.getByRole("link", { name: "Ver detalle" }).click();
  await this.presionar("Cerrar oferta");
});

Then(
  "la oferta {string} aparece en Mis ofertas con el estado {string}",
  async function (this: MundoDeLaAplicacion, titulo: string, estado: string) {
    await this.pagina.goto("/mis-ofertas");
    const tarjetaDeLaOferta = this.pagina.locator(".oferta", { hasText: titulo });
    await expect(tarjetaDeLaOferta.locator(".oferta-estado")).toHaveText(estado);
  },
);

Then("la oferta {string} no aparece en el listado público", async function (this: MundoDeLaAplicacion, titulo: string) {
  await this.pagina.goto("/ofertas");
  await expect(this.pagina.locator(".oferta", { hasText: titulo })).toHaveCount(0);
});

When(
  "abre el detalle de la oferta {string} desde Mis ofertas",
  async function (this: MundoDeLaAplicacion, titulo: string) {
    await this.pagina.goto("/mis-ofertas");
    const tarjetaDeLaOferta = this.pagina.locator(".oferta", { hasText: titulo });
    await this.presionar(tarjetaDeLaOferta.getByRole("link", { name: "Ver detalle" }));
  },
);

When(
  "abre el detalle de la oferta {string} desde el listado",
  async function (this: MundoDeLaAplicacion, titulo: string) {
    await this.pagina.goto("/ofertas");
    const tarjetaDeLaOferta = this.pagina.locator(".oferta", { hasText: titulo });
    await this.presionar(tarjetaDeLaOferta.getByRole("link", { name: "Ver detalle" }));
  },
);

// Sin sesión no se muestra el botón, así que se envía el formulario de cierre directamente a la ruta
When(
  "intento cerrar la oferta {string} sin iniciar sesión",
  async function (this: MundoDeLaAplicacion, titulo: string) {
    await this.pagina.goto("/ofertas");
    const tarjetaDeLaOferta = this.pagina.locator(".oferta", { hasText: titulo });
    const detalle = await tarjetaDeLaOferta.getByRole("link", { name: "Ver detalle" }).getAttribute("href");
    await this.pagina.evaluate((accion) => {
      const formulario = document.createElement("form");
      formulario.method = "post";
      formulario.action = accion;
      document.body.appendChild(formulario);
      formulario.submit();
    }, `${detalle}/cerrar`);
  },
);

Then("se me pide iniciar sesión", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina).toHaveURL("/login");
});

Then("no se muestra el botón {string}", async function (this: MundoDeLaAplicacion, boton: string) {
  await expect(this.pagina.getByRole("button", { name: boton, exact: true })).toHaveCount(0);
});
