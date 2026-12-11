import { DataTable, Given, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import Suscripcion from "../../app/dominio/suscripcion";
import { MundoDeLaAplicacion } from "../support/mundo";
import Sistema from "../../app/dominio/sistema";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import ProveedorDeFechaDelSistema from "../../app/adaptadores/proveedor-de-fecha-del-sistema";

// Steps usados tanto por la autenticación como por el registro de empleadores

// Se guarda directamente, sin pasar por la interfaz, para que el navegador del escenario siga sin sesión
Given("que existe el empleador:", async function (datos: DataTable) {
  const empleador = datos.rowsHash();

  const repositorioOferta = new RepositorioOfertaSql();
  const repositorioPostulacion = new RepositorioPostulacionSql(repositorioOferta);
  const repositorioEmpleador = new RepositorioEmpleadorSql();
  const proveedorDeFechaSistema = new ProveedorDeFechaDelSistema();

  await new Sistema(repositorioOferta, repositorioPostulacion, repositorioEmpleador, proveedorDeFechaSistema).registrar(
    empleador["nombre"],
    empleador["apellido"],
    empleador["email"],
    empleador["contraseña"],
    Suscripcion.GRATUITA,
    "2000-01-01",
  );
});

// Un empleador con sesión accede al formulario de publicación sin ser redirigido
Then("puede publicar ofertas", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas/nueva");
  await expect(this.pagina).toHaveURL("/ofertas/nueva");
});

// Un empleador sin sesión es redirigido al inicio de sesión
Then("no puede publicar ofertas", async function (this: MundoDeLaAplicacion) {
  await this.pagina.goto("/ofertas/nueva");
  await expect(this.pagina).toHaveURL("/login");
});

// La barra de navegación muestra al empleador con la sesión iniciada como "Nombre (email)"
Then("se le muestra que inició sesión como {string}", async function (this: MundoDeLaAplicacion, usuario: string) {
  await expect(this.pagina.getByText(usuario)).toBeVisible();
});

Then("ve el mensaje de error {string}", async function (this: MundoDeLaAplicacion, mensaje: string) {
  await expect(this.pagina.getByRole("alert")).toContainText(mensaje);
});
