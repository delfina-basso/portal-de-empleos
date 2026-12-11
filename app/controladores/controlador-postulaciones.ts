import express, { Request, Response } from "express";
import DatosDePostulacionInvalidos from "../dominio/datos-de-postulacion-invalidos";
import Postulacion from "../dominio/postulacion";
import PostulacionDuplicadaError from "../dominio/postulacion-duplicada-error";
import OfertaYaCerradaError from "../dominio/oferta-ya-cerrada-error";
import OfertaNoEncontradaError from "../dominio/oferta-no-encontrada-error";
import Sistema from "../dominio/sistema";
import { registrarExcepcion, renderizarError } from "../web/registrar-excepcion";
import { EstadoHttp } from "../web/estado-http";
import { OFERTA_NO_ENCONTRADA } from "./controlador-ofertas";

// Campos del formulario de postulación (pueden faltar si el request no se envió desde el formulario)
interface FormularioPostulacion {
  nombre?: string;
  apellido?: string;
  mail?: string;
  cv?: string;
  fechaNacimiento?: string;
}

const TITULO_POSTULARME = "Postularme";

// Nombre en el formulario de cada campo que valida la postulación, para mostrar el error debajo de ese campo
const CAMPOS_DEL_FORMULARIO: Record<string, keyof FormularioPostulacion> = {
  [Postulacion.NOMBRE]: "nombre",
  [Postulacion.APELLIDO]: "apellido",
  [Postulacion.MAIL]: "mail",
  [Postulacion.CV]: "cv",
  [Postulacion.FECHA_NACIMIENTO]: "fechaNacimiento",
};

// Rutas montadas en /ofertas: postularse no requiere iniciar sesión
export const crearControladorPostulaciones = (sistema: Sistema) => {
  const router = express.Router();

  const renderizarFormulario = async (
    req: Request<Record<string, string>, unknown, FormularioPostulacion>,
    res: Response,
    estado: EstadoHttp,
    datos: object,
  ) => {
    try {
      const idOferta = Number(req.params.id);
      const oferta = await sistema.obtenerDetalleOferta(idOferta);
      res.status(estado).render("ofertas/postulacion", {
        titulo: TITULO_POSTULARME,
        idOferta,
        tituloOferta: oferta.obtenerTitulo(),
        ubicacionOferta: oferta.obtenerUbicacion(),
        ...datos,
      });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      if (error instanceof OfertaNoEncontradaError) {
        renderizarError(res, EstadoHttp.NO_ENCONTRADO, OFERTA_NO_ENCONTRADA);
      } else {
        renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo abrir el formulario de postulación");
      }
    }
  };

  router.get("/:id/postulacion", async (req: Request, res: Response) => {
    await renderizarFormulario(req, res, EstadoHttp.OK, {});
  });

  router.post(
    "/:id/postulacion",
    async (req: Request<Record<string, string>, unknown, FormularioPostulacion>, res: Response) => {
      try {
        await sistema.postularse(
          Number(req.params.id),
          req.body.nombre ?? "",
          req.body.apellido ?? "",
          req.body.mail ?? "",
          req.body.cv ?? "",
          req.body.fechaNacimiento ?? "",
        );
        res.redirect(EstadoHttp.VER_OTRO, "/ofertas?postulacion=registrada");
      } catch (error: unknown) {
        registrarExcepcion(req, error);
        if (error instanceof DatosDePostulacionInvalidos) {
          await renderizarFormulario(req, res, EstadoHttp.SOLICITUD_INCORRECTA, {
            errores: { [CAMPOS_DEL_FORMULARIO[error.obtenerCampo()]]: error.message },
            nueva: req.body,
          });
        } else if (error instanceof PostulacionDuplicadaError) {
          await renderizarFormulario(req, res, EstadoHttp.CONFLICTO, { error: error.message, nueva: req.body });
        } else if (error instanceof OfertaYaCerradaError) {
          await renderizarFormulario(req, res, EstadoHttp.CONFLICTO, { error: error.message, nueva: req.body });
        } else if (error instanceof OfertaNoEncontradaError) {
          renderizarError(res, EstadoHttp.NO_ENCONTRADO, OFERTA_NO_ENCONTRADA);
        } else {
          renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo registrar la postulación");
        }
      }
    },
  );

  return router;
};
