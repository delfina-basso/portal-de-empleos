import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { registrarse } from "../support/acciones";
import { MundoDeLaAplicacion } from "../support/mundo";

When("quiero registrarme con contraseña {string}", async function (this: MundoDeLaAplicacion, contraseña: string) {
  await registrarse(this, {
    nombre: "Juana",
    apellido: "Lopez",
    email: "juana@example.com",
    contraseña,
    confirmación: contraseña,
  });
});

// El error lo puede mostrar el navegador, cuando no deja enviar el formulario por la validación de los campos
// (por ejemplo, minlength), o la aplicación, con un alerta
Then("obtengo un error", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.locator('[role="alert"], form :invalid').first()).toBeVisible();
  await this.pagina.goto("/ofertas/nueva");
  await expect(this.pagina).toHaveURL("/login");
});
