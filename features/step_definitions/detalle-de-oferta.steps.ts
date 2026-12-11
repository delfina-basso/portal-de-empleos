import { DataTable, Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import Empleador from "../../app/dominio/empleador";
import Oferta from "../../app/dominio/oferta";
import Suscripcion from "../../app/dominio/suscripcion";
import { MundoDeLaAplicacion } from "../support/mundo";

Given(
  "que existe una oferta publicada por {string} con los siguientes datos:",
  async function (this: MundoDeLaAplicacion, email: string, tabla: DataTable) {
    const datos = tabla.rowsHash();
    const empleador = await Empleador.registrar(
      "Juana",
      "Pérez",
      email,
      "Secreta123",
      Suscripcion.GRATUITA,
      "2000-01-01",
    );
    await new RepositorioEmpleadorSql().guardar(empleador);

    const limiteEdad = datos["límite de edad"]?.trim();

    const edadMaxima =
      limiteEdad === undefined || limiteEdad === "Sin límite" ? undefined : Number(limiteEdad.replace(" años", ""));

    const oferta = Oferta.crear(
      datos["título"],
      datos["descripción"],
      datos["ubicación"],
      empleador,
      new Date(),
      edadMaxima,
    );
    await new RepositorioOfertaSql().guardar(oferta);
    this.idOferta = oferta.obtenerId();
  },
);

When("visualizo los detalles de la oferta", async function (this: MundoDeLaAplicacion) {
  if (this.idOferta === undefined) {
    throw new Error("El escenario no preparó una oferta");
  }

  await this.pagina.goto(`/ofertas/${this.idOferta}`);
});

Then("veo el título {string}", async function (this: MundoDeLaAplicacion, titulo: string) {
  const contenido = this.pagina.getByRole("main");
  await expect(contenido.getByRole("heading", { name: titulo, exact: true })).toBeVisible();
});

Then("veo la descripción {string}", async function (this: MundoDeLaAplicacion, descripcion: string) {
  await expect(this.pagina.getByRole("main").getByText(descripcion, { exact: true })).toBeVisible();
});

Then("veo la ubicación {string}", async function (this: MundoDeLaAplicacion, ubicacion: string) {
  await expect(this.pagina.getByRole("main").getByText(ubicacion, { exact: true })).toBeVisible();
});

Then("veo el correo de contacto {string}", async function (this: MundoDeLaAplicacion, email: string) {
  await expect(this.pagina.getByRole("main").getByText(email, { exact: true })).toBeVisible();
});

Then("veo el límite de edad {string}", async function (this: MundoDeLaAplicacion, limiteEdad: string) {
  const contenido = this.pagina.getByRole("main");

  await expect(contenido.getByText(limiteEdad, { exact: true })).toBeVisible();
});
