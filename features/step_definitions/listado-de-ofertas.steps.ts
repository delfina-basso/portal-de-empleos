import { HASH_BCRYPT_DE_PRUEBA } from "../../test/datos-de-prueba";
import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import Empleador from "../../app/dominio/empleador";
import Oferta from "../../app/dominio/oferta";
import Suscripcion from "../../app/dominio/suscripcion";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import { MundoDeLaAplicacion } from "../support/mundo";

const DESCRIPCION = "Buscamos desarrollador con experiencia en Python y Django";
const UBICACION = "CABA, Argentina";

let empleadoresGuardados = 0;

const guardarOfertaDeUnEmpleadorNuevo = async (titulo: string, ubicacion: string, fechaPublicacion: Date) => {
  empleadoresGuardados = empleadoresGuardados + 1;
  const email = "empleador" + empleadoresGuardados + "@example.com";
  const empleador = new Empleador("Juana", "Lopez", email, HASH_BCRYPT_DE_PRUEBA, Suscripcion.EMPRESARIAL);
  await new RepositorioEmpleadorSql().guardar(empleador);
  const oferta = new Oferta(titulo, DESCRIPCION, ubicacion, empleador, fechaPublicacion);
  await new RepositorioOfertaSql().guardar(oferta);
};

const fechaDeHaceDias = (dias: number): Date => {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - dias);
  return fecha;
};

Given(
  "que existe la oferta con título {string} y ubicación {string}",
  async function (titulo: string, ubicacion: string) {
    await guardarOfertaDeUnEmpleadorNuevo(titulo, ubicacion, new Date());
  },
);

Given(
  "(que )existe la oferta con título {string} que fue creada hace {int} día(s)",
  async function (titulo: string, dias: number) {
    await guardarOfertaDeUnEmpleadorNuevo(titulo, UBICACION, fechaDeHaceDias(dias));
  },
);

Given("no soy un usuario registrado", async function (this: MundoDeLaAplicacion) {
  expect(await this.pagina.context().cookies()).toHaveLength(0);
});

When("un aspirante sin sesión visita el listado de ofertas", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas");
});

When("visualizo la lista de ofertas", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas");
});

Then("ve el listado de ofertas", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina).toHaveURL("/ofertas");
  await expect(this.pagina.getByRole("heading", { name: "Ofertas disponibles", level: 1 })).toBeVisible();
});

Then(
  "se muestra/lista la oferta con título {string} y ubicación {string}",
  async function (this: MundoDeLaAplicacion, titulo: string, ubicacion: string) {
    const tarjeta = this.pagina
      .locator(".oferta")
      .filter({ has: this.pagina.locator(".oferta-titulo", { hasText: titulo }) });
    await expect(tarjeta.locator(".oferta-titulo")).toHaveText(titulo);
    await expect(tarjeta.locator(".oferta-ubicacion")).toHaveText(ubicacion);
  },
);

Given("que no existen ofertas", async function () {
  await new RepositorioOfertaSql().eliminarTodos();
});

Then("la lista se muestra vacía", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByText("No hay ofertas disponibles.")).toBeVisible();
  await expect(this.pagina.locator(".oferta")).toHaveCount(0);
});

Then(
  "se muestra primero la oferta con título {string} y segundo la oferta con título {string}",
  async function (this: MundoDeLaAplicacion, primerTitulo: string, segundoTitulo: string) {
    const titulos = this.pagina.locator(".oferta-titulo");
    await expect(titulos.nth(0)).toHaveText(primerTitulo);
    await expect(titulos.nth(1)).toHaveText(segundoTitulo);
  },
);

Given("que existen {int} ofertas", async function (cantidad: number) {
  for (let numero = 1; numero <= cantidad; numero++) {
    await guardarOfertaDeUnEmpleadorNuevo("Oferta " + numero, UBICACION, new Date());
  }
});

Then("se muestran las {int} ofertas", async function (this: MundoDeLaAplicacion, cantidad: number) {
  await expect(this.pagina.locator(".oferta")).toHaveCount(cantidad);
});

Then("se le ofrece iniciar sesión para publicar una oferta", async function (this: MundoDeLaAplicacion) {
  const link = this.pagina.getByRole("link", { name: "Iniciá sesión", exact: true });
  await expect(link).toHaveAttribute("href", "/login");
  await expect(this.pagina.getByText("para publicar una oferta")).toBeVisible();
});

Then("no se le ofrece iniciar sesión para publicar una oferta", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("heading", { name: "Ofertas disponibles", level: 1 })).toBeVisible();
  await expect(this.pagina.getByText("para publicar una oferta")).toHaveCount(0);
});
