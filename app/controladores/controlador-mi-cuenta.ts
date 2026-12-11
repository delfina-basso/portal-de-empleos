import express, { Request, Response } from "express";
import Empleador from "../dominio/empleador";
import Sistema from "../dominio/sistema";
import { requiereAutenticacion, usuarioActual } from "../web/autenticacion";
import { registrarExcepcion, renderizarError } from "../web/registrar-excepcion";
import { EstadoHttp } from "../web/estado-http";
import FormatoDeFecha from "../web/formato-de-fecha";
import { NOMBRES_DE_SUSCRIPCION } from "./controlador-ofertas";

const MONEDA = "USD";

const formatearMonto = (monto: number): string => `${monto} ${MONEDA}`;

const formatearFechaNacimiento = (fechaNacimiento?: Date): string =>
  fechaNacimiento === undefined ? "" : FormatoDeFecha.formatear(fechaNacimiento);

export const crearControladorMiCuenta = (sistema: Sistema) => {
  const router = express.Router();

  router.get("/", requiereAutenticacion, async (req: Request, res: Response) => {
    try {
      const empleador = usuarioActual(req) as Empleador;
      const facturacion = await sistema.obtenerFacturacion(empleador);
      res.render("cuenta/mi-cuenta", {
        titulo: "Mi Cuenta",
        nombre: empleador.obtenerNombre(),
        apellido: empleador.obtenerApellido(),
        email: empleador.obtenerEmail(),
        fechaNacimiento: formatearFechaNacimiento(empleador.obtenerFechaNacimiento()),
        suscripcion: NOMBRES_DE_SUSCRIPCION[empleador.obtenerSuscripcion()],
        totalAdeudado: formatearMonto(facturacion.obtenerTotalAdeudado()),
        explicacionDelTotal: facturacion.obtenerExplicacion(),
      });
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo obtener los datos de tu cuenta");
    }
  });

  return router;
};
