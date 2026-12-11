import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import pool from "../../app/adaptadores/pool";
import { registrarse, EMPLEADOR_REGISTRADO } from "../support/acciones";
import { MundoDeLaAplicacion } from "../support/mundo";

const TITULO_OFERTA_EDAD_MAXIMA = "Desarrollador Backend Python";
const DESCRIPCION_OFERTA_EDAD_MAXIMA = "Buscamos desarrollador con experiencia en Python";
const UBICACION_OFERTA_EDAD_MAXIMA = "CABA, Argentina";

Given("que inició sesión un empleador registrado", async function (this: MundoDeLaAplicacion) {
  // Registrarse inicia la sesión en el navegador del escenario
  await registrarse(this, { ...EMPLEADOR_REGISTRADO, confirmación: EMPLEADOR_REGISTRADO.contraseña });
  await expect(this.pagina, "No se pudo registrar el empleador").toHaveURL("/");
});

Given(
  "que inició sesión un empleador registrado con suscripción {string}",
  async function (this: MundoDeLaAplicacion, suscripcion: string) {
    await registrarse(this, {
      ...EMPLEADOR_REGISTRADO,
      confirmación: EMPLEADOR_REGISTRADO.contraseña,
      suscripción: suscripcion,
    });

    await expect(this.pagina, "No se pudo registrar el empleador").toHaveURL("/");
  },
);

When("abre el formulario de publicación", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas/nueva");
});

Then("ve que su suscripción es {string}", async function (this: MundoDeLaAplicacion, suscripcion: string) {
  await expect(this.pagina.getByTestId("suscripcion")).toHaveText(suscripcion);
});

When(
  "publica la oferta con título {string}, descripción {string} y ubicación {string}",
  async function (this: MundoDeLaAplicacion, titulo: string, descripcion: string, ubicacion: string) {
    await this.pagina.goto("/ofertas/nueva");
    await this.pagina.getByLabel("Título").fill(titulo);
    await this.pagina.getByLabel("Descripción").fill(descripcion);
    await this.pagina.getByLabel("Ubicación").fill(ubicacion);
    await this.presionar("Publicar oferta");
  },
);

When("publica una oferta sin edad máxima", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas/nueva");
  await this.pagina.getByLabel("Título").fill(TITULO_OFERTA_EDAD_MAXIMA);
  await this.pagina.getByLabel("Descripción").fill(DESCRIPCION_OFERTA_EDAD_MAXIMA);
  await this.pagina.getByLabel("Ubicación").fill(UBICACION_OFERTA_EDAD_MAXIMA);
  await this.presionar("Publicar oferta");
});

When(/^publica una oferta con edad máxima de (.+) años$/, async function (this: MundoDeLaAplicacion, edad: string) {
  await this.pagina.goto("/ofertas/nueva");
  await this.pagina.getByLabel("Título").fill(TITULO_OFERTA_EDAD_MAXIMA);
  await this.pagina.getByLabel("Descripción").fill(DESCRIPCION_OFERTA_EDAD_MAXIMA);
  await this.pagina.getByLabel("Ubicación").fill(UBICACION_OFERTA_EDAD_MAXIMA);
  await this.pagina.getByLabel("Edad máxima (opcional)").fill(edad);
  await this.presionar("Publicar oferta");
});

// El error se muestra debajo del campo y queda asociado a él para los lectores de pantalla
Then(
  "el campo {string} muestra el error {string}",
  async function (this: MundoDeLaAplicacion, campo: string, mensaje: string) {
    const entrada = this.pagina.getByLabel(campo);

    await expect(entrada).toHaveAttribute("aria-invalid", "true");
    await expect(entrada).toHaveAccessibleDescription(mensaje);
  },
);

Then("la oferta se publica exitosamente", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina).toHaveURL("/");
});

Then("la oferta tiene una edad máxima de {int} años", async function (edad: number) {
  const resultado = await pool.query<{ edad_maxima: number | null }>(
    "SELECT edad_maxima FROM ofertas WHERE titulo = $1",
    [TITULO_OFERTA_EDAD_MAXIMA],
  );

  expect(resultado.rows[0].edad_maxima).toEqual(edad);
});

Then("la publicación de la oferta falla", async function () {
  const resultado = await pool.query<{ cantidad: string }>(
    "SELECT COUNT(*) AS cantidad FROM ofertas WHERE titulo = $1",
    [TITULO_OFERTA_EDAD_MAXIMA],
  );

  expect(Number(resultado.rows[0].cantidad)).toEqual(0);
});
