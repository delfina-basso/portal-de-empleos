import { DataTable, Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import Empleador from "../../app/dominio/empleador";
import Oferta from "../../app/dominio/oferta";
import Suscripcion from "../../app/dominio/suscripcion";
import { MundoDeLaAplicacion } from "../support/mundo";

const DESCRIPCION = "Desarrollo y mantenimiento de aplicaciones web con JavaScript";
const UBICACION = "CABA";
const EMAIL_EMPLEADOR = "rrhh@techcorp.com.ar";
const MENSAJE_EDAD_MAXIMA = "Su edad es superior al límite máximo";
const EDAD_POR_DEFECTO = 30;

const fechaNacimientoHaceAnios = (edad: number): string => {
  const hoy = new Date();

  const nacimiento = new Date(hoy.getFullYear() - edad, hoy.getMonth(), hoy.getDate());

  const anio = nacimiento.getFullYear();
  const mes = String(nacimiento.getMonth() + 1).padStart(2, "0");
  const dia = String(nacimiento.getDate()).padStart(2, "0");

  return `${anio}-${mes}-${dia}`;
};

const completarFormulario = async (mundo: MundoDeLaAplicacion, edad: number) => {
  if (mundo.idOferta === undefined) {
    throw new Error("El escenario no preparó una oferta");
  }

  const fechaNacimiento = fechaNacimientoHaceAnios(edad);

  await mundo.pagina.goto(`/ofertas/${mundo.idOferta}/postulacion`);

  await mundo.pagina.getByLabel("Nombre").fill("Ana");
  await mundo.pagina.getByLabel("Apellido").fill("Gómez");
  await mundo.pagina.getByLabel("Mail").fill("ana.gomez@gmail.com");
  await mundo.pagina.getByLabel("Fecha de nacimiento").fill(fechaNacimiento);
  await mundo.pagina.getByLabel("CV").fill("https://www.linkedin.com/in/anagomez");
};

Given(
  "que existe una oferta publicada con los siguientes datos:",
  async function (this: MundoDeLaAplicacion, tabla: DataTable) {
    const datos = tabla.rowsHash();

    const empleador = await Empleador.registrar(
      "Juana",
      "Pérez",
      EMAIL_EMPLEADOR,
      "Secreta123",
      Suscripcion.GRATUITA,
      "2000-01-01",
    );

    await new RepositorioEmpleadorSql().guardar(empleador);

    const limiteEdad = datos["límite de edad"]?.trim();

    const edadMaxima =
      limiteEdad === undefined || limiteEdad === "Sin límite" ? undefined : Number(limiteEdad.replace(" años", ""));

    const oferta = Oferta.crear(datos["título"], DESCRIPCION, UBICACION, empleador, new Date(), edadMaxima);

    await new RepositorioOfertaSql().guardar(oferta);

    this.idOferta = oferta.obtenerId();
  },
);

Given("el postulante tiene {int} años", function (this: MundoDeLaAplicacion, edad: number) {
  this.edadPostulante = edad;
});

Given("el postulante no inició sesión ni está registrado", async function (this: MundoDeLaAplicacion) {
  expect(await this.pagina.context().cookies()).toHaveLength(0);
});

When(
  "completo el formulario de postulación con mis datos y mi fecha de nacimiento",
  async function (this: MundoDeLaAplicacion) {
    await completarFormulario(this, this.edadPostulante ?? EDAD_POR_DEFECTO);
  },
);

When(
  "completo el formulario de postulación con mis datos y mi fecha de nacimiento correspondiente a {int} años",
  async function (this: MundoDeLaAplicacion, edad: number) {
    await completarFormulario(this, edad);
  },
);

When("envío la postulación", async function (this: MundoDeLaAplicacion) {
  await this.presionar("Enviar postulación");
});

Then("el sistema acepta mi postulación", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("status")).toContainText("Tu postulación se registró correctamente");
});

Then("el sistema rechaza mi postulación", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByLabel("Fecha de nacimiento")).toHaveAttribute("aria-invalid", "true");
});

Then("veo un mensaje de error con el motivo", async function (this: MundoDeLaAplicacion) {
  const error = this.pagina.locator("#error-fechaNacimiento");

  await expect(error).toHaveText(MENSAJE_EDAD_MAXIMA);
});
