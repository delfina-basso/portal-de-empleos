import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import { MundoDeLaAplicacion } from "../support/mundo";
import Sistema from "../../app/dominio/sistema";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import ProveedorDeFechaDelSistema from "../../app/adaptadores/proveedor-de-fecha-del-sistema";

const RUTAS_DE_LAS_SECCIONES: Record<string, string> = {
  "Mi Cuenta": "/mi-cuenta",
};

Given(
  "que existe un empleador con nombre {string}, apellido {string}, email {string}, contraseña {string}, fecha de nacimiento {string} y suscripción {string}",
  async function (
    nombre: string,
    apellido: string,
    email: string,
    contrasena: string,
    fechaNacimiento: string,
    suscripcion: string,
  ) {
    const repositorioOferta = new RepositorioOfertaSql();
    const repositorioPostulacion = new RepositorioPostulacionSql(repositorioOferta);
    const repositorioEmpleador = new RepositorioEmpleadorSql();
    const proveedorDeFechaSistema = new ProveedorDeFechaDelSistema();

    await new Sistema(
      repositorioOferta,
      repositorioPostulacion,
      repositorioEmpleador,
      proveedorDeFechaSistema,
    ).registrar(nombre, apellido, email, contrasena, suscripcion.toUpperCase(), fechaNacimiento);
  },
);

Given("que no inició sesión en el sitio", async function (this: MundoDeLaAplicacion) {
  expect(await this.pagina.context().cookies()).toHaveLength(0);
});

When("intenta acceder a {string}", async function (this: MundoDeLaAplicacion, seccion: string) {
  await this.pagina.goto(RUTAS_DE_LAS_SECCIONES[seccion]);
});

Then("se le muestra la sección {string}", async function (this: MundoDeLaAplicacion, seccion: string) {
  await expect(this.pagina).toHaveURL(RUTAS_DE_LAS_SECCIONES[seccion]);
  await expect(this.pagina.getByRole("heading", { name: seccion, level: 1 })).toBeVisible();
});

Then("no se le muestra {string} en la barra de navegación", async function (this: MundoDeLaAplicacion, link: string) {
  await expect(this.pagina.getByRole("navigation").getByRole("link", { name: link, exact: true })).toHaveCount(0);
});

Then(
  /^se muestra (?:el|la) (nombre|apellido|email|fecha de nacimiento|tipo de suscripción) "([^"]*)"$/,
  async function (this: MundoDeLaAplicacion, campo: string, valor: string) {
    const etiqueta = campo.charAt(0).toUpperCase() + campo.slice(1);
    const dato = this.pagina
      .locator(".dato-de-cuenta")
      .filter({ has: this.pagina.getByText(etiqueta, { exact: true }) });
    await expect(dato.locator("dd")).toHaveText(valor);
  },
);

Then("no se muestra el email {string}", async function (this: MundoDeLaAplicacion, email: string) {
  await expect(this.pagina.getByRole("main").getByText(email)).toHaveCount(0);
});

Then("no se muestra la contraseña", async function (this: MundoDeLaAplicacion) {
  const datos = this.pagina.locator(".dato-de-cuenta");
  await expect(datos.filter({ has: this.pagina.getByText("Contraseña", { exact: true }) })).toHaveCount(0);
  await expect(this.pagina.getByRole("main").getByText(/\$2[aby]\$/)).toHaveCount(0);
});
