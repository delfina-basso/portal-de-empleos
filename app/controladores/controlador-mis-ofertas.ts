import express, { Request, Response } from "express";
import Empleador from "../dominio/empleador";
import OfertaNoEncontradaError from "../dominio/oferta-no-encontrada-error";
import PostulacionNoEncontradaError from "../dominio/postulacion-no-encontrada-error";
import Postulacion from "../dominio/postulacion";
import Sistema from "../dominio/sistema";
import { registrarExcepcion, renderizarError } from "../web/registrar-excepcion";
import { EstadoHttp } from "../web/estado-http";
import FormatoDeFecha from "../web/formato-de-fecha";
import { requiereAutenticacion, usuarioActual } from "../web/autenticacion";
import { ofertasDelListado } from "./controlador-ofertas";

const TITULO_POSTULANTES = "Postulantes";
const ERROR_AL_LISTAR_POSTULANTES = "No se pudo obtener el listado de postulantes";

interface PostulanteDelListado {
  id: number;
  fecha: string;
  nombre: string;
  apellido: string;
}

const postulantesDelListado = (postulaciones: Postulacion[]): PostulanteDelListado[] => {
  const postulantes: PostulanteDelListado[] = [];
  for (const postulacion of postulaciones) {
    postulantes.push({
      id: postulacion.obtenerId(),
      fecha: FormatoDeFecha.formatear(postulacion.obtenerFechaPostulacion()),
      nombre: postulacion.obtenerNombre(),
      apellido: postulacion.obtenerApellido(),
    });
  }
  return postulantes;
};

// Rutas montadas en /mis-ofertas
export const crearControladorMisOfertas = (sistema: Sistema) => {
  const router = express.Router();

  router.get("/", requiereAutenticacion, async (req: Request, res: Response) => {
    try {
      // La ruta está protegida por requiereAutenticacion: siempre hay un empleador logueado
      const empleador = usuarioActual(req) as Empleador;
      const ofertas = await sistema.listarOfertasDe(empleador);
      res.render("ofertas/mis-ofertas", { titulo: "Mis ofertas", ofertas: ofertasDelListado(ofertas) });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo obtener el listado de tus ofertas");
    }
  });

  router.get("/:id/postulantes", requiereAutenticacion, async (req: Request, res: Response) => {
    try {
      const idOferta = Number(req.params.id);
      const empleador = usuarioActual(req) as Empleador;
      const postulacionesDeOferta = await sistema.listarPostulantesDe(idOferta, empleador);
      const oferta = postulacionesDeOferta.obtenerOferta();
      res.render("ofertas/postulantes", {
        titulo: TITULO_POSTULANTES,
        idOferta,
        tituloOferta: oferta.obtenerTitulo(),
        descripcionOferta: oferta.obtenerDescripcion(),
        ubicacionOferta: oferta.obtenerUbicacion(),
        postulantes: postulantesDelListado(postulacionesDeOferta.obtenerPostulaciones()),
      });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      if (error instanceof OfertaNoEncontradaError) {
        renderizarError(res, EstadoHttp.NO_ENCONTRADO, error.message);
      } else {
        renderizarError(res, EstadoHttp.ERROR_INTERNO, ERROR_AL_LISTAR_POSTULANTES);
      }
    }
  });

  router.get("/:id/postulantes/:idPostulacion", requiereAutenticacion, async (req: Request, res: Response) => {
    try {
      const empleador = usuarioActual(req) as Empleador;
      const idOferta = Number(req.params.id);
      const postulacion = await sistema.obtenerDetallePostulacion(
        idOferta,
        Number(req.params.idPostulacion),
        empleador,
      );

      res.render("ofertas/detalle-postulacion", {
        titulo: "Detalle de la postulación",
        idOferta,
        tituloOferta: postulacion.obtenerOferta().obtenerTitulo(),
        fecha: FormatoDeFecha.formatear(postulacion.obtenerFechaPostulacion()),
        nombre: postulacion.obtenerNombre(),
        apellido: postulacion.obtenerApellido(),
        mail: postulacion.obtenerMail(),
        cv: postulacion.obtenerCv(),
      });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      if (error instanceof PostulacionNoEncontradaError) {
        renderizarError(res, EstadoHttp.NO_ENCONTRADO, error.message);
      } else {
        renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo obtener el detalle de la postulación");
      }
    }
  });

  return router;
};
