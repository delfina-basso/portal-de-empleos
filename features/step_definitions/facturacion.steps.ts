import Oferta from "../../app/dominio/oferta";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import { Given, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { MundoDeLaAplicacion } from "../support/mundo";

Then("se le muestra la sección de facturación", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("heading", { name: "Facturación", level: 2 })).toBeVisible();
});

Then("se muestra el total adeudado {string}", async function (this: MundoDeLaAplicacion, total: string) {
  const dato = this.pagina
    .locator(".dato-de-facturacion")
    .filter({ has: this.pagina.getByText("Total adeudado", { exact: true }) });
  await expect(dato.locator("dd")).toHaveText(total);
});

Then("se muestra la explicación {string}", async function (this: MundoDeLaAplicacion, explicacion: string) {
  await expect(this.pagina.locator(".explicacion-de-facturacion")).toHaveText(explicacion);
});

Given("(que ){string} tiene {int} ofertas activas", async function (email: string, cantidad: number) {
  const DESCRIPCION = "Buscamos desarrollador con experiencia en Python y Django";
  const UBICACION = "CABA, Argentina";

  const empleador = await new RepositorioEmpleadorSql().recuperarPorEmail(email);
  const repositorioOferta = new RepositorioOfertaSql();

  for (let numero = 1; numero <= cantidad; numero++) {
    const oferta = Oferta.crear("Oferta " + numero, DESCRIPCION, UBICACION, empleador!, new Date());
    await repositorioOferta.guardar(oferta);
  }
});

Given(
  "(que ){string} tiene {int} ofertas publicadas, de las cuales {int} están cerradas",
  async function (email: string, publicadas: number, cerradas: number) {
    const DESCRIPCION = "Buscamos desarrollador con experiencia en Python y Django";
    const UBICACION = "CABA, Argentina";

    const empleador = await new RepositorioEmpleadorSql().recuperarPorEmail(email);
    const repositorioOferta = new RepositorioOfertaSql();

    for (let numero = 1; numero <= publicadas; numero++) {
      const oferta = Oferta.crear("Oferta " + numero, DESCRIPCION, UBICACION, empleador!, new Date());
      await repositorioOferta.guardar(oferta);
      if (numero <= cerradas) {
        oferta.cerrar();
        await repositorioOferta.guardar(oferta);
      }
    }
  },
);
