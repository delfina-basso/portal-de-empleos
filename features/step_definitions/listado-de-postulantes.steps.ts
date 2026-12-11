import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import Oferta from "../../app/dominio/oferta";
import Postulacion from "../../app/dominio/postulacion";
import EstadoDeOferta from "../../app/dominio/estado-de-oferta";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import { MundoDeLaAplicacion } from "../support/mundo";

const PREFIJO_DEL_MAIL_DEL_POSTULANTE = "postulante";
const DOMINIO_DEL_MAIL_DEL_POSTULANTE = "@example.com";
const PRIMERA_POSICION = 0;
const SEGUNDA_POSICION = 1;
const CV_DEL_POSTULANTE = "https://www.linkedin.com/in/postulante";
const SEPARADOR_DE_FECHA = "-";
const POSICION_DEL_ANIO = 0;
const POSICION_DEL_MES = 1;
const POSICION_DEL_DIA = 2;
const PRIMER_MES_EN_DATE = 1;
const FECHA_NACIMIENTO_VALIDA = "1996-01-01";

let postulantesGuardados = 0;

const siguienteMailDePostulante = (): string => {
  postulantesGuardados = postulantesGuardados + 1;
  return PREFIJO_DEL_MAIL_DEL_POSTULANTE + postulantesGuardados + DOMINIO_DEL_MAIL_DEL_POSTULANTE;
};

const verificarPostulanteEnPosicion = async (
  mundo: MundoDeLaAplicacion,
  posicion: number,
  fecha: string,
  nombre: string,
  apellido: string,
): Promise<void> => {
  const fila = mundo.pagina.locator(".postulante").nth(posicion);
  await expect(fila.locator(".postulante-fecha")).toHaveText(fecha);
  await expect(fila.locator(".postulante-nombre")).toHaveText(nombre);
  await expect(fila.locator(".postulante-apellido")).toHaveText(apellido);
};

const fechaDesde = (texto: string): Date => {
  const partes = texto.split(SEPARADOR_DE_FECHA);
  const anio = Number(partes[POSICION_DEL_ANIO]);
  const mes = Number(partes[POSICION_DEL_MES]) - PRIMER_MES_EN_DATE;
  const dia = Number(partes[POSICION_DEL_DIA]);
  return new Date(anio, mes, dia);
};

const buscarOfertaPorTitulo = async (titulo: string): Promise<Oferta> => {
  const ofertas = await new RepositorioOfertaSql().recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);
  for (const oferta of ofertas) {
    if (oferta.obtenerTitulo() === titulo) {
      return oferta;
    }
  }
  throw new Error("No existe la oferta " + titulo);
};

Given(
  "{string} {string} se postuló a la oferta {string} el {string}",
  async function (nombre: string, apellido: string, titulo: string, fecha: string) {
    const oferta = await buscarOfertaPorTitulo(titulo);
    const postulacion = new Postulacion(
      nombre,
      apellido,
      siguienteMailDePostulante(),
      CV_DEL_POSTULANTE,
      oferta,
      fechaDesde(fecha),
      FECHA_NACIMIENTO_VALIDA,
    );
    await new RepositorioPostulacionSql(new RepositorioOfertaSql()).guardar(postulacion);
  },
);

When("veo los postulantes de la oferta {string}", async function (this: MundoDeLaAplicacion, titulo: string) {
  await this.pagina.goto("/mis-ofertas");
  const tarjetaDeLaOferta = this.pagina.locator(".oferta", { hasText: titulo });
  await tarjetaDeLaOferta.getByRole("link", { name: "Ver postulantes" }).click();
});

When(
  "entro a la página de postulantes de la oferta {string}",
  async function (this: MundoDeLaAplicacion, titulo: string) {
    const oferta = await buscarOfertaPorTitulo(titulo);
    await this.pagina.goto(`/mis-ofertas/${oferta.obtenerId()}/postulantes`);
  },
);

Then("la lista de postulantes se muestra vacía", async function (this: MundoDeLaAplicacion) {
  await expect(this.pagina.getByRole("heading", { name: "Postulantes (0)" })).toBeVisible();
  await expect(this.pagina.getByText("Todavía no hay postulantes para esta oferta.")).toBeVisible();
});

Then(
  "la lista muestra el postulante con fecha {string}, nombre {string} y apellido {string}",
  async function (this: MundoDeLaAplicacion, fecha: string, nombre: string, apellido: string) {
    const fila = this.pagina.locator(".postulante", { hasText: nombre });
    await expect(fila.locator(".postulante-fecha")).toHaveText(fecha);
    await expect(fila.locator(".postulante-nombre")).toHaveText(nombre);
    await expect(fila.locator(".postulante-apellido")).toHaveText(apellido);
  },
);

Then(
  "el listado muestra primero al postulante con fecha {string}, nombre {string} y apellido {string}",
  async function (this: MundoDeLaAplicacion, fecha: string, nombre: string, apellido: string) {
    await verificarPostulanteEnPosicion(this, PRIMERA_POSICION, fecha, nombre, apellido);
  },
);

Then(
  "segundo al postulante con fecha {string}, nombre {string} y apellido {string}",
  async function (this: MundoDeLaAplicacion, fecha: string, nombre: string, apellido: string) {
    await verificarPostulanteEnPosicion(this, SEGUNDA_POSICION, fecha, nombre, apellido);
  },
);

Then("puedo volver a Mis ofertas", async function (this: MundoDeLaAplicacion) {
  await this.pagina.getByRole("link", { name: "← Volver a Mis ofertas" }).click();
  await expect(this.pagina).toHaveURL("/mis-ofertas");
});
