import express, { Request, Response } from "express";
import DatosDeOfertaInvalidos from "../dominio/datos-de-oferta-invalidos";
import Empleador from "../dominio/empleador";
import Oferta from "../dominio/oferta";
import EstadoDeOferta from "../dominio/estado-de-oferta";
import Suscripcion from "../dominio/suscripcion";
import LimiteDeOfertasAlcanzadoError from "../dominio/limite-de-ofertas-alcanzado-error";
import OfertaNoEncontradaError from "../dominio/oferta-no-encontrada-error";
import Sistema from "../dominio/sistema";
import { registrarExcepcion, renderizarError } from "../web/registrar-excepcion";
import { EstadoHttp } from "../web/estado-http";
import { requiereAutenticacion, usuarioActual } from "../web/autenticacion";

// Campos del formulario de publicación (pueden faltar si el request no se envió desde el formulario)
interface FormularioOferta {
  titulo?: string;
  descripcion?: string;
  ubicacion?: string;
  edadMaxima?: string;
  remuneracion?: string;
}

const TITULO_PUBLICAR = "Publicar oferta";
const TEXTO_ESTADO_ABIERTA = "Abierta";
const TEXTO_ESTADO_CERRADA = "Cerrada";
const ERROR_AL_CERRAR_OFERTA = "No se pudo cerrar la oferta";
export const OFERTA_NO_ENCONTRADA = "No se encontró la oferta";

// A dónde vuelve el detalle de una oferta según desde qué listado se abrió. Solo se aceptan estos orígenes,
// nunca una URL del pedido, para que nadie pueda armar un link que lleve a otro sitio.
const VOLVER_A_OFERTAS = { enlace: "/ofertas", texto: "Volver a ofertas" };
const VOLVER_SEGUN_ORIGEN = new Map([["mis-ofertas", { enlace: "/mis-ofertas", texto: "Volver a mis ofertas" }]]);

// Cómo se muestra cada suscripción, igual que en el formulario de registro
export const NOMBRES_DE_SUSCRIPCION: Record<string, string> = {
  [Suscripcion.GRATUITA]: "Gratuita",
  [Suscripcion.EMPRESARIAL]: "Empresarial",
  [Suscripcion.ONG]: "ONG",
};

// Nombre en el formulario de cada campo que valida la oferta, para mostrar el error debajo de ese campo
const CAMPOS_DEL_FORMULARIO: Record<string, keyof FormularioOferta> = {
  [Oferta.TITULO]: "titulo",
  [Oferta.DESCRIPCION]: "descripcion",
  [Oferta.UBICACION]: "ubicacion",
  [Oferta.EDAD_MAXIMA]: "edadMaxima",
  [Oferta.REMUNERACION]: "remuneracion",
};

// Datos que el formulario de publicación muestra siempre, también cuando se vuelve a mostrar con errores
const datosDelFormulario = (req: Request) => {
  // La ruta está protegida por requiereAutenticacion: siempre hay un empleador logueado
  const empleador = usuarioActual(req) as Empleador;

  return {
    titulo: TITULO_PUBLICAR,
    suscripcion: NOMBRES_DE_SUSCRIPCION[empleador.obtenerSuscripcion()],
  };
};

const convertirEdadMaxima = (edadMaxima?: string): number | undefined => {
  if (edadMaxima === undefined || edadMaxima.trim() === "") {
    return undefined;
  }

  return Number(edadMaxima);
};

const convertirRemuneracion = (remuneracion?: string): number | undefined => {
  if (remuneracion === undefined || remuneracion.trim() === "") {
    return undefined;
  }

  return Number(remuneracion);
};

interface OfertaDelListado {
  titulo: string;
  ubicacion: string;
  id: number;
  estado: string;
  abierta: boolean;
}

const textoDelEstado = (estado: string): string => {
  if (estado === EstadoDeOferta.CERRADA) {
    return TEXTO_ESTADO_CERRADA;
  }

  return TEXTO_ESTADO_ABIERTA;
};

export const ofertasDelListado = (ofertas: Oferta[]): OfertaDelListado[] => {
  const ofertasParaMostrar: OfertaDelListado[] = [];

  for (const oferta of ofertas) {
    ofertasParaMostrar.push({
      titulo: oferta.obtenerTitulo(),
      ubicacion: oferta.obtenerUbicacion(),
      id: oferta.obtenerId(),
      estado: textoDelEstado(oferta.obtenerEstado()),
      abierta: oferta.estaAbierta(),
    });
  }

  return ofertasParaMostrar;
};

// Rutas montadas en /ofertas
export const crearControladorOfertas = (sistema: Sistema) => {
  const router = express.Router();

  router.get("/", async (req: Request, res: Response) => {
    try {
      const ofertas = await sistema.listarOfertas();

      res.render("ofertas/listado", {
        titulo: "Ofertas disponibles",
        ofertas: ofertasDelListado(ofertas),
        postulacionRegistrada: req.query.postulacion === "registrada",
      });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo obtener el listado de ofertas");
    }
  });

  router.get("/nueva", requiereAutenticacion, (req: Request, res: Response) => {
    res.render("ofertas/nuevo", datosDelFormulario(req));
  });

  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const oferta = await sistema.obtenerDetalleOferta(Number(req.params.id));

      const usuario = usuarioActual(req);

      const edadMaxima = oferta.obtenerEdadMaxima();

      const textoEdadMaxima = edadMaxima === undefined ? "Sin límite" : `${edadMaxima} años`;

      const remuneracion = oferta.obtenerRemuneracion();

      const textoRemuneracion = remuneracion === undefined ? "No especificada" : `U$D ${remuneracion}`;

      res.render("ofertas/detalle", {
        id: oferta.obtenerId(),
        estado: textoDelEstado(oferta.obtenerEstado()),
        abierta: oferta.estaAbierta(),
        puedeCerrar: oferta.puedeCerrar(usuario),
        titulo: oferta.obtenerTitulo(),
        descripcion: oferta.obtenerDescripcion(),
        ubicacion: oferta.obtenerUbicacion(),
        edadMaxima: textoEdadMaxima,
        remuneracion: textoRemuneracion,
        emailEmpleador: oferta.obtenerEmpleador().obtenerEmail(),
        volver: VOLVER_SEGUN_ORIGEN.get(String(req.query.desde)) ?? VOLVER_A_OFERTAS,
      });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      if (error instanceof OfertaNoEncontradaError) {
        renderizarError(res, EstadoHttp.NO_ENCONTRADO, OFERTA_NO_ENCONTRADA);
      } else {
        renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo obtener el detalle de la oferta");
      }
    }
  });

  router.post("/:id/cerrar", requiereAutenticacion, async (req: Request, res: Response) => {
    try {
      const empleador = usuarioActual(req) as Empleador;

      await sistema.cerrarOferta(Number(req.params.id), empleador);

      res.redirect(EstadoHttp.VER_OTRO, "/mis-ofertas");
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      renderizarError(res, EstadoHttp.ERROR_INTERNO, ERROR_AL_CERRAR_OFERTA);
    }
  });

  router.post(
    "/",
    requiereAutenticacion,
    async (req: Request<Record<string, string>, unknown, FormularioOferta>, res: Response) => {
      try {
        // La ruta está protegida por requiereAutenticacion: siempre hay un empleador logueado
        const empleador = usuarioActual(req) as Empleador;

        await sistema.publicarOferta(
          empleador,
          req.body.titulo ?? "",
          req.body.descripcion ?? "",
          req.body.ubicacion ?? "",
          convertirEdadMaxima(req.body.edadMaxima),
          convertirRemuneracion(req.body.remuneracion),
        );

        res.redirect(EstadoHttp.VER_OTRO, "/");
      } catch (error: unknown) {
        registrarExcepcion(req, error);

        if (error instanceof DatosDeOfertaInvalidos) {
          res.status(EstadoHttp.SOLICITUD_INCORRECTA).render("ofertas/nuevo", {
            ...datosDelFormulario(req),
            errores: { [CAMPOS_DEL_FORMULARIO[error.obtenerCampo()]]: error.message },
            nueva: req.body,
          });
        } else if (error instanceof LimiteDeOfertasAlcanzadoError) {
          res.status(EstadoHttp.SOLICITUD_INCORRECTA).render("ofertas/nuevo", {
            ...datosDelFormulario(req),
            error: error.message,
            nueva: req.body,
          });
        } else {
          renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo publicar la oferta");
        }
      }
    },
  );

  return router;
};
