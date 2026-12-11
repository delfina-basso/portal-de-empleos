import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import EstadoDeOferta from "../../app/dominio/estado-de-oferta";
import pool from "../../app/adaptadores/pool";
import { MundoDeLaAplicacion } from "../support/mundo";

const FECHA_NACIMIENTO_POR_DEFECTO = "2000-01-01";
const ID_DE_OFERTA_INEXISTENTE = 99999999;

// Se entra desde el listado porque el id de la oferta no se conoce de antemano
const abrirFormularioDePostulacion = async (mundo: MundoDeLaAplicacion, oferta: string) => {
  await mundo.pagina.goto("/ofertas");
  const tarjeta = mundo.pagina.locator(".oferta", { hasText: oferta });
  await mundo.presionar(tarjeta.getByRole("link", { name: "Postularme", exact: true }));
};

const enviarPostulacion = async (
  mundo: MundoDeLaAplicacion,
  nombre: string,
  apellido: string,
  mail: string,
  cv: string,
  fechaNacimiento: string = FECHA_NACIMIENTO_POR_DEFECTO,
) => {
  await mundo.pagina.getByLabel("Nombre").fill(nombre);
  await mundo.pagina.getByLabel("Apellido").fill(apellido);
  await mundo.pagina.getByLabel("Mail").fill(mail);

  const campoFechaNacimiento = mundo.pagina.getByLabel("Fecha de nacimiento");
  await campoFechaNacimiento.fill(fechaNacimiento);

  if (fechaNacimiento === "") {
    await campoFechaNacimiento.evaluate((campo) => campo.removeAttribute("required"));
  }

  await mundo.pagina.getByLabel("CV").fill(cv);
  await mundo.presionar("Enviar postulación");
};

When(
  "abre el formulario de postulación de la oferta {string}",
  async function (this: MundoDeLaAplicacion, oferta: string) {
    await abrirFormularioDePostulacion(this, oferta);
  },
);

Then(
  "ve que se postula a la oferta {string} en {string}",
  async function (this: MundoDeLaAplicacion, titulo: string, ubicacion: string) {
    const oferta = this.pagina.getByTestId("oferta-de-la-postulacion");
    await expect(oferta).toContainText(titulo);
    await expect(oferta).toContainText(ubicacion);
  },
);

Then("se le piden nombre, apellido, mail, fecha de nacimiento y CV", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByLabel("Nombre")).toBeVisible();
  await expect(this.pagina.getByLabel("Apellido")).toBeVisible();
  await expect(this.pagina.getByLabel("Mail")).toBeVisible();

  const fechaNacimiento = this.pagina.getByLabel("Fecha de nacimiento");

  await expect(fechaNacimiento).toBeVisible();
  await expect(fechaNacimiento).toHaveAttribute("type", "date");
  await expect(fechaNacimiento).toHaveAttribute("required", "");

  await expect(this.pagina.getByLabel("CV")).toBeVisible();
  await expect(this.pagina.getByRole("button", { name: "Enviar postulación", exact: true })).toBeVisible();
});

When(
  "me postulo a la oferta {string} con nombre {string}, apellido {string}, mail {string}, fechaNacimiento {string} y CV {string}",
  async function (
    this: MundoDeLaAplicacion,
    oferta: string,
    nombre: string,
    apellido: string,
    mail: string,
    fechaNacimiento: string,
    cv: string,
  ) {
    await abrirFormularioDePostulacion(this, oferta);
    await enviarPostulacion(this, nombre, apellido, mail, cv, fechaNacimiento);
  },
);

// El empleador cierra la oferta mientras el aspirante tiene abierto el formulario: se cierra directo en la base
When("se cierra la oferta {string}", async function (titulo: string) {
  await pool.query("UPDATE public.ofertas SET estado = $1 WHERE titulo = $2;", [EstadoDeOferta.CERRADA, titulo]);
});

When("se elimina la oferta {string}", async function (titulo: string) {
  await pool.query("DELETE FROM public.ofertas WHERE titulo = $1;", [titulo]);
});

When("abre el formulario de postulación de una oferta inexistente", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto(`/ofertas/${ID_DE_OFERTA_INEXISTENTE}/postulacion`);
});

When(
  "abre el formulario de postulación de la oferta con identificador {string}",
  async function (this: MundoDeLaAplicacion, identificador: string) {
    await this.pagina.goto(`/ofertas/${identificador}/postulacion`);
  },
);

When(
  "cambia el identificador de la oferta del formulario por {string}",
  async function (this: MundoDeLaAplicacion, identificador: string) {
    await this.pagina
      .locator('form[action$="/postulacion"]')
      .evaluate((formulario, id) => formulario.setAttribute("action", `/ofertas/${id}/postulacion`), identificador);
  },
);

When(
  "envía la postulación con nombre {string}, apellido {string}, mail {string}, fechaNacimiento {string} y CV {string}",
  async function (
    this: MundoDeLaAplicacion,
    nombre: string,
    apellido: string,
    mail: string,
    fechaNacimiento: string,
    cv: string,
  ) {
    await enviarPostulacion(this, nombre, apellido, mail, cv, fechaNacimiento);
  },
);

Then("se le ofrece postularse a la oferta {string}", async function (this: MundoDeLaAplicacion, oferta: string) {
  const tarjeta = this.pagina.locator(".oferta", { hasText: oferta });
  const link = tarjeta.getByRole("link", { name: "Postularme", exact: true });
  await expect(link).toHaveAttribute("href", /^\/ofertas\/\d+\/postulacion$/);
});

Then(
  "el campo {string} conserva el valor {string}",
  async function (this: MundoDeLaAplicacion, campo: string, valor: string) {
    await expect(this.pagina.getByLabel(campo)).toHaveValue(valor);
  },
);

Then("la postulación se registra exitosamente", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("status")).toContainText("Tu postulación se registró correctamente");
});
