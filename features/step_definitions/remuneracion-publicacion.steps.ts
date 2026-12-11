import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import pool from "../../app/adaptadores/pool";
import { registrarse, EMPLEADOR_REGISTRADO } from "../support/acciones";
import { MundoDeLaAplicacion } from "../support/mundo";

const TITULO_OFERTA = "Desarrollador Ruby on Rails Trainee";
const DESCRIPCION_OFERTA = "Sin experiencia.";
const UBICACION_OFERTA = "Remoto";

Given("que el ofertador inició sesión", async function (this: MundoDeLaAplicacion) {
  await registrarse(this, {
    ...EMPLEADOR_REGISTRADO,
    confirmación: EMPLEADOR_REGISTRADO.contraseña,
  });

  await expect(this.pagina).toHaveURL("/");
});

When("completa los datos de una oferta sin especificar la remuneración", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas/nueva");

  await this.pagina.getByLabel("Título").fill(TITULO_OFERTA);
  await this.pagina.getByLabel("Descripción").fill(DESCRIPCION_OFERTA);
  await this.pagina.getByLabel("Ubicación").fill(UBICACION_OFERTA);
});

When(
  /^completa los datos de una oferta indicando una remuneración de (.+)$/,
  async function (this: MundoDeLaAplicacion, remuneracion: string) {
    await this.pagina.goto("/ofertas/nueva");

    await this.pagina.getByLabel("Título").fill(TITULO_OFERTA);
    await this.pagina.getByLabel("Descripción").fill(DESCRIPCION_OFERTA);
    await this.pagina.getByLabel("Ubicación").fill(UBICACION_OFERTA);
    await this.pagina.getByLabel("Remuneración (opcional)").fill(remuneracion);
  },
);

When("publica la oferta", async function (this: MundoDeLaAplicacion) {
  await this.presionar("Publicar oferta");

  const resultado = await pool.query<{ id: number }>("SELECT id FROM ofertas WHERE titulo = $1", [TITULO_OFERTA]);

  if (resultado.rows.length === 0) {
    throw new Error("No se encontró la oferta publicada");
  }

  this.idOferta = resultado.rows[0].id;
});

When("intenta publicar la oferta", async function (this: MundoDeLaAplicacion) {
  await this.presionar("Publicar oferta");
});

Then("el sistema publica la oferta correctamente", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina).toHaveURL("/");
});

Then("el sistema rechaza la publicación", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("heading", { name: "Publicar oferta" })).toBeVisible();
});

Then("veo un mensaje de error indicando que {string}", async function (this: MundoDeLaAplicacion, mensaje: string) {
  const campo = this.pagina.getByLabel("Remuneración (opcional)");

  await expect(campo).toHaveAttribute("aria-invalid", "true");
  await expect(campo).toHaveAccessibleDescription(mensaje);
});

Then("veo la remuneración {string}", async function (this: MundoDeLaAplicacion, remuneracion: string) {
  await expect(this.pagina.getByRole("main").getByText(remuneracion, { exact: true })).toBeVisible();
});
