import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import EstadoDeOferta from "../../app/dominio/estado-de-oferta";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import Postulacion from "../../app/dominio/postulacion";
import { MundoDeLaAplicacion } from "../support/mundo";

const FECHA_NACIMIENTO_VALIDA = "1996-01-01";

const buscarOferta = async (titulo: string) => {
  const ofertas = await new RepositorioOfertaSql().recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);
  const oferta = ofertas.find((oferta) => oferta.obtenerTitulo() === titulo);
  if (!oferta) {
    throw new Error("No existe la oferta " + titulo);
  }
  return oferta;
};

Given(
  "existe la postulación de {string} {string} a la oferta {string} con mail {string}, CV {string} y fecha {string}",
  async function (nombre: string, apellido: string, titulo: string, mail: string, cv: string, fecha: string) {
    const oferta = await buscarOferta(titulo);
    const postulacion = new Postulacion(
      nombre,
      apellido,
      mail,
      cv,
      oferta,
      new Date(fecha + "T12:00:00"),
      FECHA_NACIMIENTO_VALIDA,
    );
    await new RepositorioPostulacionSql(new RepositorioOfertaSql()).guardar(postulacion);
  },
);

When(
  "veo el detalle de la postulación de {string} a la oferta {string}",
  async function (this: MundoDeLaAplicacion, _mail: string, titulo: string) {
    await this.pagina.goto("/mis-ofertas");

    const tarjeta = this.pagina.locator(".oferta", { hasText: titulo });
    await tarjeta.getByRole("link", { name: "Ver postulantes", exact: true }).click();

    const fila = this.pagina.locator(".postulante", { hasText: "Ana" });
    await fila.getByRole("link", { name: "Ver detalle", exact: true }).click();
  },
);

Then(
  "el detalle muestra la oferta {string}, fecha {string}, nombre {string}, apellido {string}, mail {string} y CV {string}",
  async function (
    this: MundoDeLaAplicacion,
    titulo: string,
    fecha: string,
    nombre: string,
    apellido: string,
    mail: string,
    cv: string,
  ) {
    const contenido = this.pagina.getByRole("main");
    for (const dato of [titulo, fecha, nombre, apellido, mail]) {
      await expect(contenido.getByText(dato, { exact: true })).toBeVisible();
    }
    await expect(contenido.getByRole("link", { name: cv, exact: true })).toHaveAttribute("href", cv);
  },
);

When("accedo al detalle de una postulación inexistente", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/mis-ofertas/0/postulantes/0");
});

Then("veo {string} en el detalle de la postulación", async function (this: MundoDeLaAplicacion, mensaje: string) {
  await expect(this.pagina.getByRole("main")).toContainText(mensaje);
});

Then(
  "el CV {string} se abre en una pestaña nueva al hacer clic",
  async function (this: MundoDeLaAplicacion, cv: string) {
    const pagina = this.pagina;
    const contexto = pagina.context();

    await contexto.route(cv, async (ruta) => {
      await ruta.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<html><body>CV de prueba</body></html>",
      });
    });

    const nuevaPestanaPromesa = pagina.waitForEvent("popup");
    await pagina.getByRole("main").getByRole("link", { name: cv, exact: true }).click();
    const nuevaPestana = await nuevaPestanaPromesa;

    await expect(nuevaPestana).toHaveURL(cv);
    await expect(pagina).toHaveURL(/\/mis-ofertas\/\d+\/postulantes\/\d+$/);
    await nuevaPestana.close();
  },
);
