import express, { NextFunction, Request, Response } from "express";
import passport from "passport";
import DatosDeEmpleadorInvalidos from "../dominio/datos-de-empleador-invalidos";
import Empleador from "../dominio/empleador";
import EmpleadorYaExisteError from "../dominio/empleador-ya-existe-error";
import { registrarExcepcion, renderizarError } from "../web/registrar-excepcion";
import { EstadoHttp } from "../web/estado-http";
import Sistema from "../dominio/sistema";

// Campos de los formularios (pueden faltar si el request no se envió desde el formulario)
interface FormularioLogin {
  email?: string;
  contrasena?: string;
}

interface FormularioRegistro {
  nombre?: string;
  apellido?: string;
  email?: string;
  contrasena?: string;
  confirmacion?: string;
  suscripcion?: string;
  fechaNacimiento?: string;
}

export const crearControladorAutenticacion = (sistema: Sistema) => {
  const router = express.Router();

  // Inicia la sesión del empleador y lo lleva a la página de inicio
  const iniciarSesion = (req: Request, res: Response, usuario: Empleador) => {
    req.login(usuario, (error) => {
      if (error) {
        registrarExcepcion(req, error);
        renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo iniciar la sesión");
      } else {
        res.redirect(EstadoHttp.VER_OTRO, "/");
      }
    });
  };

  router.get("/login", (req: Request, res: Response) => {
    if (req.isAuthenticated()) {
      res.redirect(EstadoHttp.ENCONTRADO, "/");
    } else {
      res.render("autenticacion/login", { titulo: "Iniciar sesión" });
    }
  });

  router.post(
    "/login",
    (req: Request<Record<string, string>, unknown, FormularioLogin>, res: Response, next: NextFunction) => {
      passport.authenticate("local", (error: Error | null, usuario: Empleador | false) => {
        if (error) {
          registrarExcepcion(req, error);
          renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo iniciar la sesión");
        } else if (!usuario) {
          res.status(EstadoHttp.NO_AUTORIZADO).render("autenticacion/login", {
            titulo: "Iniciar sesión",
            error: "Email o contraseña incorrectos",
            email: req.body.email,
          });
        } else {
          iniciarSesion(req, res, usuario);
        }
      })(req, res, next);
    },
  );

  router.get("/registro", (req: Request, res: Response) => {
    if (req.isAuthenticated()) {
      res.redirect(EstadoHttp.ENCONTRADO, "/");
    } else {
      res.render("autenticacion/registro", { titulo: "Registro" });
    }
  });

  router.post("/registro", async (req: Request<Record<string, string>, unknown, FormularioRegistro>, res: Response) => {
    const { nombre, apellido, email, contrasena, confirmacion, suscripcion, fechaNacimiento } = req.body; // Las contraseñas no se devuelven al formulario
    const renderizarFormulario = (estado: EstadoHttp, error: string) => {
      res.status(estado).render("autenticacion/registro", {
        titulo: "Registro",
        error,
        nuevo: { nombre, apellido, email, fechaNacimiento },
      });
    };

    try {
      const empleador = await sistema.registrar(
        nombre ?? "",
        apellido ?? "",
        email ?? "",
        contrasena ?? "",
        suscripcion ?? "",
        fechaNacimiento,
        confirmacion,
      );
      iniciarSesion(req, res, empleador);
    } catch (error: unknown) {
      registrarExcepcion(req, error);
      if (error instanceof DatosDeEmpleadorInvalidos) {
        renderizarFormulario(EstadoHttp.SOLICITUD_INCORRECTA, error.message);
      } else if (error instanceof EmpleadorYaExisteError) {
        renderizarFormulario(EstadoHttp.CONFLICTO, error.message);
      } else {
        renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo registrar el empleador");
      }
    }
  });

  router.post("/logout", (req: Request, res: Response) => {
    req.logout((error) => {
      if (error) {
        registrarExcepcion(req, error);
        renderizarError(res, EstadoHttp.ERROR_INTERNO, "No se pudo cerrar la sesión");
      } else {
        res.redirect(EstadoHttp.VER_OTRO, "/login");
      }
    });
  });

  return router;
};
