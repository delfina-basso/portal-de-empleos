import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { MundoDeLaAplicacion } from "../support/mundo";

When("visita la página de inicio", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/");
});

// Se revisa solo el contenido principal: la barra de navegación siempre tiene links a estas páginas
Then("se le ofrece iniciar sesión", async function (this: MundoDeLaAplicacion) {
  const link = this.pagina.getByRole("main").getByRole("link", { name: "iniciá sesión", exact: true });
  await expect(link).toHaveAttribute("href", "/login");
});

Then("se le ofrece publicar una oferta", async function (this: MundoDeLaAplicacion) {
  const link = this.pagina.getByRole("main").getByRole("link", { name: "Publicar oferta", exact: true });
  await expect(link).toHaveAttribute("href", "/ofertas/nueva");
});
