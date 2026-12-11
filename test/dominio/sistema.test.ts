import Sistema from "../../app/dominio/sistema";
import Oferta from "../../app/dominio/oferta";
import { IRepositorioOferta } from "../../app/dominio/puerto-repositorio-oferta";
import { IRepositorioPostulacion } from "../../app/dominio/puerto-repositorio-postulacion";
import { IProveedorDeFecha } from "../../app/dominio/puerto-proveedor-de-fecha";
import Empleador from "../../app/dominio/empleador";
import Suscripcion from "../../app/dominio/suscripcion";
import LimiteDeOfertasAlcanzadoError from "../../app/dominio/limite-de-ofertas-alcanzado-error";
import OfertaNoEncontradaError from "../../app/dominio/oferta-no-encontrada-error";
import EstadoDeOferta from "../../app/dominio/estado-de-oferta";
import { Mock, mock } from "ts-jest-mocker";
import Facturacion from "../../app/dominio/facturacion";
import Postulacion from "../../app/dominio/postulacion";
import PostulacionDuplicadaError from "../../app/dominio/postulacion-duplicada-error";
import PostulacionNoEncontradaError from "../../app/dominio/postulacion-no-encontrada-error";
import OfertaYaCerradaError from "../../app/dominio/oferta-ya-cerrada-error";
import DatosDePostulacionInvalidos from "../../app/dominio/datos-de-postulacion-invalidos";
import EmpleadorYaExisteError from "../../app/dominio/empleador-ya-existe-error";
import DatosDeEmpleadorInvalidos from "../../app/dominio/datos-de-empleador-invalidos";
import { IRepositorioEmpleador } from "../../app/dominio/puerto-repositorio-empleador";

const ID_EMPLEADOR = 3;
const ID_OFERTA = 7;
const ID_OTRO_EMPLEADOR = 9;
const FECHA_DE_HOY = new Date(2026, 10, 2);
const EDAD_MAXIMA = 35;
const FECHA_NACIMIENTO_VALIDA = "1996-01-01";
const ID_POSTULACION = 12;

const crearEmpleador = (id: number) =>
  new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, id);

const crearOferta = (estado: string, edadMaxima?: number, id: number = ID_OFERTA) =>
  new Oferta(
    "Desarrollador Backend Python",
    "Buscamos desarrollador con experiencia en Python",
    "CABA",
    crearEmpleador(ID_EMPLEADOR),
    FECHA_DE_HOY,
    id,
    estado,
    edadMaxima,
  );

describe("Sistema", () => {
  let sistema: Sistema;
  let mockRepositorioOferta: Mock<IRepositorioOferta>;
  let mockRepositorioPostulacion: Mock<IRepositorioPostulacion>;
  let mockRepositorioEmpleador: Mock<IRepositorioEmpleador>;
  let mockProveedorDeFecha: Mock<IProveedorDeFecha>;
  let empleador: Empleador;

  beforeEach(() => {
    mockRepositorioOferta = mock<IRepositorioOferta>();
    mockRepositorioPostulacion = mock<IRepositorioPostulacion>();
    mockRepositorioEmpleador = mock<IRepositorioEmpleador>();
    mockProveedorDeFecha = mock<IProveedorDeFecha>();
    mockProveedorDeFecha.hoy.mockReturnValue(FECHA_DE_HOY);
    sistema = new Sistema(
      mockRepositorioOferta,
      mockRepositorioPostulacion,
      mockRepositorioEmpleador,
      mockProveedorDeFecha,
    );
    empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, ID_EMPLEADOR);
  });

  describe("publicarOferta", () => {
    test("deberia crear una Oferta y guardarla en el repositorio", async () => {
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(0);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      const ofertaPublicada = await sistema.publicarOferta(
        empleador,
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
      );

      expect(mockRepositorioOferta.guardar).toHaveBeenCalledTimes(1);
      expect(mockRepositorioOferta.guardar).toHaveBeenCalledWith(ofertaPublicada);
      expect(ofertaPublicada.obtenerTitulo()).toEqual("Desarrollador Backend Python");
      expect(ofertaPublicada.obtenerDescripcion()).toEqual("Buscamos desarrollador con experiencia en Python");
      expect(ofertaPublicada.obtenerUbicacion()).toEqual("CABA, Argentina");
    });

    test("deberia publicar una oferta con edad maxima", async () => {
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(0);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      const ofertaPublicada = await sistema.publicarOferta(
        empleador,
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        EDAD_MAXIMA,
      );

      expect(ofertaPublicada.obtenerEdadMaxima()).toEqual(EDAD_MAXIMA);
    });

    test("deberia publicar una oferta con remuneracion", async () => {
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(0);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      const ofertaPublicada = await sistema.publicarOferta(
        empleador,
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        undefined,
        2000,
      );

      expect(ofertaPublicada.obtenerRemuneracion()).toEqual(2000);
      expect(mockRepositorioOferta.guardar).toHaveBeenCalledWith(ofertaPublicada);
    });

    test("deberia asignarle a la oferta el id del empleador que la publica", async () => {
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(0);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      const ofertaPublicada = await sistema.publicarOferta(
        empleador,
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
      );

      expect(ofertaPublicada.obtenerEmpleador()).toBe(empleador);
    });

    test("deberia publicar la oferta con la fecha que da el proveedor de fecha", async () => {
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(0);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      const ofertaPublicada = await sistema.publicarOferta(
        empleador,
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
      );

      expect(ofertaPublicada.obtenerFechaPublicacion()).toEqual(FECHA_DE_HOY);
    });

    test("no deberia publicar la oferta si el empleador alcanzo el limite de su suscripcion", async () => {
      const empleadorGratuito = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        "hash",
        Suscripcion.GRATUITA,
        ID_EMPLEADOR,
      );
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(1);

      const publicar = sistema.publicarOferta(
        empleadorGratuito,
        "Diseñador UX/UI",
        "Buscamos diseñador UX/UI con portfolio",
        "Rosario, Santa Fe",
      );

      await expect(publicar).rejects.toThrow(LimiteDeOfertasAlcanzadoError);
      expect(mockRepositorioOferta.contarPorEmpleadorYEstado).toHaveBeenCalledWith(
        empleadorGratuito,
        EstadoDeOferta.ABIERTA,
      );
      expect(mockRepositorioOferta.guardar).not.toHaveBeenCalled();
    });

    test("deberia contar solo las ofertas abiertas para el limite de la suscripcion", async () => {
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(0);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      await sistema.publicarOferta(
        empleador,
        "Diseñador UX/UI",
        "Buscamos diseñador UX/UI con portfolio",
        "Rosario, Santa Fe",
      );

      expect(mockRepositorioOferta.contarPorEmpleadorYEstado).toHaveBeenCalledWith(empleador, EstadoDeOferta.ABIERTA);
    });
  });

  describe("listarOfertas", () => {
    test("deberia devolver solo las ofertas abiertas que devuelve el repositorio", async () => {
      const ofertas = [
        new Oferta(
          "Desarrollador Backend Python",
          "Buscamos desarrollador",
          "CABA, Argentina",
          crearEmpleador(ID_EMPLEADOR),
          new Date(2026, 10, 1),
        ),
      ];
      mockRepositorioOferta.recuperarTodasPorEstado.mockResolvedValue(ofertas);

      const resultado = await sistema.listarOfertas();

      expect(mockRepositorioOferta.recuperarTodasPorEstado).toHaveBeenCalledWith(EstadoDeOferta.ABIERTA);
      expect(resultado).toEqual(ofertas);
    });
  });

  describe("listarOfertasDe", () => {
    test("deberia devolver las ofertas que el repositorio tiene del empleador", async () => {
      const ofertas = [
        new Oferta(
          "Desarrollador Backend Python",
          "Buscamos desarrollador",
          "CABA, Argentina",
          crearEmpleador(ID_EMPLEADOR),
          new Date(2026, 10, 1),
        ),
      ];
      mockRepositorioOferta.recuperarTodasPorEmpleador.mockResolvedValue(ofertas);

      const resultado = await sistema.listarOfertasDe(empleador);

      expect(mockRepositorioOferta.recuperarTodasPorEmpleador).toHaveBeenCalledWith(empleador);
      expect(resultado).toEqual(ofertas);
    });
  });

  describe("obtenerDetalle", () => {
    const crearOferta = () =>
      new Oferta(
        "Desarrollador Backend",
        "Experiencia en Python",
        "CABA",
        crearEmpleador(ID_EMPLEADOR),
        FECHA_DE_HOY,
        ID_OFERTA,
      );

    test("deberia devolver la oferta", async () => {
      const oferta = crearOferta();
      mockRepositorioOferta.recuperarPorId.mockResolvedValue(oferta);

      const detalle = await sistema.obtenerDetalleOferta(ID_OFERTA);

      expect(mockRepositorioOferta.recuperarPorId).toHaveBeenCalledWith(ID_OFERTA);
      expect(detalle).toBe(oferta);
    });

    test("deberia fallar con OfertaNoEncontradaError si la oferta no existe", async () => {
      mockRepositorioOferta.recuperarPorId.mockResolvedValue(null);

      await expect(sistema.obtenerDetalleOferta(ID_OFERTA)).rejects.toThrow(OfertaNoEncontradaError);
    });

    test("deberia fallar con OfertaNoEncontradaError sin consultar el repositorio si el id no es valido", async () => {
      await expect(sistema.obtenerDetalleOferta(NaN)).rejects.toThrow(OfertaNoEncontradaError);
      expect(mockRepositorioOferta.recuperarPorId).not.toHaveBeenCalled();
    });
  });

  describe("cerrarOferta", () => {
    test("deberia cerrar la oferta del empleador y persistir el cambio", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador",
        "CABA, Argentina",
        crearEmpleador(ID_EMPLEADOR),
        FECHA_DE_HOY,
        ID_OFERTA,
      );
      mockRepositorioOferta.recuperarPorId.mockResolvedValue(oferta);
      mockRepositorioOferta.guardar.mockResolvedValue(undefined);

      await sistema.cerrarOferta(ID_OFERTA, empleador);

      expect(mockRepositorioOferta.recuperarPorId).toHaveBeenCalledWith(ID_OFERTA);
      expect(oferta.obtenerEstado()).toEqual(EstadoDeOferta.CERRADA);
      expect(mockRepositorioOferta.guardar).toHaveBeenCalledWith(oferta);
    });

    test("no deberia cerrar la oferta si es de otro empleador", async () => {
      const ofertaAjena = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador",
        "CABA, Argentina",
        crearEmpleador(ID_OTRO_EMPLEADOR),
        FECHA_DE_HOY,
        ID_OFERTA,
      );
      mockRepositorioOferta.recuperarPorId.mockResolvedValue(ofertaAjena);

      const cerrar = sistema.cerrarOferta(ID_OFERTA, empleador);

      await expect(cerrar).rejects.toThrow(OfertaNoEncontradaError);
      expect(ofertaAjena.estaAbierta()).toBe(true);
      expect(mockRepositorioOferta.guardar).not.toHaveBeenCalled();
    });

    test("no deberia cerrar la oferta si no existe", async () => {
      mockRepositorioOferta.recuperarPorId.mockResolvedValue(null);

      const cerrar = sistema.cerrarOferta(ID_OFERTA, empleador);

      await expect(cerrar).rejects.toThrow(OfertaNoEncontradaError);
      expect(mockRepositorioOferta.guardar).not.toHaveBeenCalled();
    });
  });

  describe("obtenerFacturacion", () => {
    test("deberia obtener la facturacion del empleador segun sus ofertas abiertas", async () => {
      const empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        "hash",
        Suscripcion.EMPRESARIAL,
        ID_EMPLEADOR,
      );
      mockRepositorioOferta.contarPorEmpleadorYEstado.mockResolvedValue(11);

      const facturacion = await sistema.obtenerFacturacion(empleador);

      expect(facturacion).toBeInstanceOf(Facturacion);
      expect(facturacion.obtenerTotalAdeudado()).toEqual(22);
      expect(facturacion.obtenerExplicacion()).toEqual(empleador.explicarTotalAdeudado(11));
      expect(mockRepositorioOferta.contarPorEmpleadorYEstado).toHaveBeenCalledWith(empleador, EstadoDeOferta.ABIERTA);
    });
  });
  describe("postulacion", () => {
    beforeEach(() => {
      mockRepositorioOferta.recuperarPorId.mockResolvedValue(crearOferta(EstadoDeOferta.ABIERTA));
    });

    describe("postularse", () => {
      test("deberia crear una Postulacion y guardarla en el repositorio", async () => {
        const oferta = crearOferta(EstadoDeOferta.ABIERTA);
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(oferta);
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue([]);
        mockRepositorioPostulacion.guardar.mockResolvedValue(undefined);

        const postulacion = await sistema.postularse(
          ID_OFERTA,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          FECHA_NACIMIENTO_VALIDA,
        );

        expect(mockRepositorioPostulacion.guardar).toHaveBeenCalledTimes(1);
        expect(mockRepositorioPostulacion.guardar).toHaveBeenCalledWith(postulacion);
        expect(postulacion.obtenerOferta()).toBe(oferta);
        expect(mockRepositorioPostulacion.recuperarTodasPorOferta).toHaveBeenCalledWith(oferta);
        expect(postulacion.obtenerNombre()).toEqual("Ana");
        expect(postulacion.obtenerApellido()).toEqual("Gómez");
        expect(postulacion.obtenerMail()).toEqual("ana.gomez@gmail.com");
        expect(postulacion.obtenerCv()).toEqual("https://www.linkedin.com/in/anagomez");
        expect(postulacion.obtenerFechaNacimiento()).toEqual(new Date(1996, 0, 1));
      });

      test("deberia registrar la postulacion con la fecha que da el proveedor de fecha", async () => {
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue([]);
        mockRepositorioPostulacion.guardar.mockResolvedValue(undefined);

        const postulacion = await sistema.postularse(
          ID_OFERTA,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          FECHA_NACIMIENTO_VALIDA,
        );

        expect(postulacion.obtenerFechaPostulacion()).toEqual(FECHA_DE_HOY);
      });

      test("deberia arrojar PostulacionDuplicadaError si ese mail ya se postulo a la oferta", async () => {
        const existente = new Postulacion(
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          crearOferta(EstadoDeOferta.ABIERTA),
          FECHA_DE_HOY,
          FECHA_NACIMIENTO_VALIDA,
        );
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue([existente]);

        const postularse = sistema.postularse(
          ID_OFERTA,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          FECHA_NACIMIENTO_VALIDA,
        );

        await expect(postularse).rejects.toThrow(PostulacionDuplicadaError);
      });

      test("deberia arrojar OfertaNoEncontradaError y no guardar si la oferta no existe", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(null);

        const postularse = sistema.postularse(
          ID_OFERTA,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          FECHA_NACIMIENTO_VALIDA,
        );

        await expect(postularse).rejects.toThrow(OfertaNoEncontradaError);
        expect(mockRepositorioPostulacion.guardar).not.toHaveBeenCalled();
      });

      test("deberia arrojar OfertaNoEncontradaError sin consultar el repositorio si el id de la oferta no es valido", async () => {
        const postularse = sistema.postularse(
          NaN,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          FECHA_NACIMIENTO_VALIDA,
        );

        await expect(postularse).rejects.toThrow(OfertaNoEncontradaError);
        expect(mockRepositorioOferta.recuperarPorId).not.toHaveBeenCalled();
        expect(mockRepositorioPostulacion.guardar).not.toHaveBeenCalled();
      });

      test("deberia arrojar OfertaYaCerradaError y no guardar si la oferta esta cerrada", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(crearOferta(EstadoDeOferta.CERRADA));

        const postularse = sistema.postularse(
          ID_OFERTA,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          FECHA_NACIMIENTO_VALIDA,
        );

        await expect(postularse).rejects.toThrow(OfertaYaCerradaError);
        expect(mockRepositorioPostulacion.guardar).not.toHaveBeenCalled();
      });

      test("deberia aceptar una postulacion cuando el postulante no supera la edad maxima", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(crearOferta(EstadoDeOferta.ABIERTA, 45));
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue([]);
        mockRepositorioPostulacion.guardar.mockResolvedValue(undefined);

        const postulacion = await sistema.postularse(
          ID_OFERTA,
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          "1996-01-01",
        );

        expect(postulacion.obtenerEdad(FECHA_DE_HOY)).toEqual(30);
        expect(mockRepositorioPostulacion.guardar).toHaveBeenCalledWith(postulacion);
      });

      test("deberia rechazar una postulacion cuando el postulante tiene exactamente la edad maxima", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(crearOferta(EstadoDeOferta.ABIERTA, 45));
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue([]);

        const fechaNacimiento = new Date(FECHA_DE_HOY);
        fechaNacimiento.setFullYear(fechaNacimiento.getFullYear() - 45);

        const fechaNacimientoTexto = [
          fechaNacimiento.getFullYear(),
          String(fechaNacimiento.getMonth() + 1).padStart(2, "0"),
          String(fechaNacimiento.getDate()).padStart(2, "0"),
        ].join("-");

        let errorObtenido: unknown;

        try {
          await sistema.postularse(
            ID_OFERTA,
            "Ana",
            "Gómez",
            "ana.gomez@gmail.com",
            "https://www.linkedin.com/in/anagomez",
            fechaNacimientoTexto,
          );
        } catch (error) {
          errorObtenido = error;
        }

        expect(errorObtenido).toBeInstanceOf(DatosDePostulacionInvalidos);

        if (!(errorObtenido instanceof DatosDePostulacionInvalidos)) {
          throw new Error("Se esperaba un error por alcanzar la edad máxima");
        }

        expect(errorObtenido.message).toEqual("Su edad es superior al límite máximo");
        expect(errorObtenido.obtenerCampo()).toEqual(Postulacion.FECHA_NACIMIENTO);
        expect(mockRepositorioPostulacion.guardar).not.toHaveBeenCalled();
      });

      test("deberia rechazar una postulacion cuando el postulante supera la edad maxima", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(crearOferta(EstadoDeOferta.ABIERTA, 45));
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue([]);

        let errorObtenido: unknown;

        try {
          await sistema.postularse(
            ID_OFERTA,
            "Juan",
            "Pérez",
            "juan.perez@gmail.com",
            "https://www.linkedin.com/in/juanperez",
            "1976-01-01",
          );
        } catch (error) {
          errorObtenido = error;
        }

        expect(errorObtenido).toBeInstanceOf(DatosDePostulacionInvalidos);

        if (!(errorObtenido instanceof DatosDePostulacionInvalidos)) {
          throw new Error("Se esperaba un error por superar la edad máxima");
        }

        expect(errorObtenido.message).toEqual("Su edad es superior al límite máximo");
        expect(errorObtenido.obtenerCampo()).toEqual(Postulacion.FECHA_NACIMIENTO);
        expect(mockRepositorioPostulacion.guardar).not.toHaveBeenCalled();
      });
    });

    describe("listarPostulantesDe", () => {
      test("deberia devolver la oferta con las postulaciones que el repositorio tiene de ella", async () => {
        const oferta = crearOferta(EstadoDeOferta.ABIERTA);
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(oferta);
        const postulaciones = [
          new Postulacion(
            "Ana",
            "Gómez",
            "ana.gomez@gmail.com",
            "https://www.linkedin.com/in/anagomez",
            oferta,
            FECHA_DE_HOY,
            FECHA_NACIMIENTO_VALIDA,
          ),
        ];
        mockRepositorioPostulacion.recuperarTodasPorOferta.mockResolvedValue(postulaciones);

        const resultado = await sistema.listarPostulantesDe(ID_OFERTA, crearEmpleador(ID_EMPLEADOR));

        expect(mockRepositorioPostulacion.recuperarTodasPorOferta).toHaveBeenCalledWith(oferta);
        expect(resultado.obtenerOferta()).toBe(oferta);
        expect(resultado.obtenerPostulaciones()).toBe(postulaciones);
      });

      test("deberia fallar con OfertaNoEncontradaError si la oferta no es del empleador", async () => {
        const otroEmpleador = crearEmpleador(ID_OTRO_EMPLEADOR);

        await expect(sistema.listarPostulantesDe(ID_OFERTA, otroEmpleador)).rejects.toThrow(OfertaNoEncontradaError);
        expect(mockRepositorioPostulacion.recuperarTodasPorOferta).not.toHaveBeenCalled();
      });

      test("deberia fallar con OfertaNoEncontradaError si la oferta no existe", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(null);

        await expect(sistema.listarPostulantesDe(ID_OFERTA, crearEmpleador(ID_EMPLEADOR))).rejects.toThrow(
          OfertaNoEncontradaError,
        );
        expect(mockRepositorioPostulacion.recuperarTodasPorOferta).not.toHaveBeenCalled();
      });
    });

    describe("obtenerDetallePostulacion", () => {
      test("deberia devolver la postulacion de la oferta", async () => {
        const postulacion = new Postulacion(
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          crearOferta(EstadoDeOferta.ABIERTA),
          FECHA_DE_HOY,
          FECHA_NACIMIENTO_VALIDA,
          ID_POSTULACION,
        );
        mockRepositorioPostulacion.recuperarPorId.mockResolvedValue(postulacion);

        const detalle = await sistema.obtenerDetallePostulacion(
          ID_OFERTA,
          ID_POSTULACION,
          crearEmpleador(ID_EMPLEADOR),
        );

        expect(mockRepositorioPostulacion.recuperarPorId).toHaveBeenCalledWith(ID_POSTULACION);
        expect(detalle).toBe(postulacion);
      });

      test("deberia arrojar PostulacionNoEncontradaError si la postulacion no es de la oferta solicitada", async () => {
        const postulacionDeOtraOferta = new Postulacion(
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          crearOferta(EstadoDeOferta.ABIERTA, undefined, ID_OFERTA + 1),
          FECHA_DE_HOY,
          FECHA_NACIMIENTO_VALIDA,
          ID_POSTULACION,
        );
        mockRepositorioPostulacion.recuperarPorId.mockResolvedValue(postulacionDeOtraOferta);

        const detalle = sistema.obtenerDetallePostulacion(ID_OFERTA, ID_POSTULACION, crearEmpleador(ID_EMPLEADOR));

        await expect(detalle).rejects.toThrow(PostulacionNoEncontradaError);
      });

      test("deberia arrojar PostulacionNoEncontradaError si el empleador no es dueño de la oferta", async () => {
        const detalle = sistema.obtenerDetallePostulacion(ID_OFERTA, ID_POSTULACION, crearEmpleador(ID_OTRO_EMPLEADOR));

        await expect(detalle).rejects.toThrow(PostulacionNoEncontradaError);
        expect(mockRepositorioPostulacion.recuperarPorId).not.toHaveBeenCalled();
      });

      test("deberia arrojar PostulacionNoEncontradaError si la oferta no existe", async () => {
        mockRepositorioOferta.recuperarPorId.mockResolvedValue(null);

        const detalle = sistema.obtenerDetallePostulacion(ID_OFERTA, ID_POSTULACION, crearEmpleador(ID_EMPLEADOR));

        await expect(detalle).rejects.toThrow(PostulacionNoEncontradaError);
        expect(mockRepositorioPostulacion.recuperarPorId).not.toHaveBeenCalled();
      });

      test("deberia arrojar PostulacionNoEncontradaError si la postulacion no existe", async () => {
        mockRepositorioPostulacion.recuperarPorId.mockResolvedValue(null);

        const detalle = sistema.obtenerDetallePostulacion(ID_OFERTA, ID_POSTULACION, crearEmpleador(ID_EMPLEADOR));

        await expect(detalle).rejects.toThrow(PostulacionNoEncontradaError);
      });
    });
  });

  describe("registro y autenticacion de empleadores", () => {
    describe("registrar", () => {
      test("deberia crear un Empleador con la contraseña hasheada y guardarlo en el repositorio", async () => {
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(null);
        mockRepositorioEmpleador.guardar.mockResolvedValue(undefined);

        const empleador = await sistema.registrar(
          "Juana",
          "Lopez",
          "Juana@Example.com",
          "Secreta123",
          Suscripcion.GRATUITA,
          "2000-01-01",
        );

        expect(mockRepositorioEmpleador.guardar).toHaveBeenCalledTimes(1);
        const empleadorGuardado = mockRepositorioEmpleador.guardar.mock.calls[0][0];
        expect(empleadorGuardado).toBe(empleador);
        expect(empleadorGuardado.obtenerEmail()).toEqual("juana@example.com");
        expect(empleadorGuardado.obtenerHashContrasena()).not.toEqual("Secreta123");
        expect(await empleadorGuardado.verificarContrasena("Secreta123")).toBe(true);
      });

      test("deberia guardar el empleador con la suscripcion elegida", async () => {
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(null);
        mockRepositorioEmpleador.guardar.mockResolvedValue(undefined);

        await sistema.registrar(
          "Juana",
          "Lopez",
          "juana@organizacion.ong",
          "Secreta123",
          Suscripcion.ONG,
          "2000-01-01",
        );

        const empleadorGuardado = mockRepositorioEmpleador.guardar.mock.calls[0][0];
        expect(empleadorGuardado.obtenerSuscripcion()).toEqual(Suscripcion.ONG);
      });

      test("deberia guardar el empleador con su fecha de nacimiento", async () => {
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(null);
        mockRepositorioEmpleador.guardar.mockResolvedValue(undefined);

        const empleador = await sistema.registrar(
          "Juana",
          "Lopez",
          "juana@example.com",
          "Secreta123",
          Suscripcion.GRATUITA,
          "2000-01-01",
          "Secreta123",
        );

        expect(empleador.obtenerFechaNacimiento()).toEqual(new Date(2000, 0, 1));
        expect(mockRepositorioEmpleador.guardar).toHaveBeenCalledWith(empleador);
      });

      test("deberia arrojar EmpleadorYaExisteError si ya hay un empleador con el mismo email", async () => {
        const existente = await Empleador.registrar(
          "Juana",
          "Lopez",
          "juana@example.com",
          "Secreta123",
          Suscripcion.GRATUITA,
          "2000-01-01",
        );
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(existente);

        await expect(
          sistema.registrar("Otra", "Persona", "juana@example.com", "OtraClave123", Suscripcion.GRATUITA, "2000-01-01"),
        ).rejects.toThrow(EmpleadorYaExisteError);

        expect(mockRepositorioEmpleador.recuperarPorEmail).toHaveBeenCalledWith("juana@example.com");
        expect(mockRepositorioEmpleador.guardar).not.toHaveBeenCalled();
      });

      test("deberia arrojar DatosDeEmpleadorInvalidos y no guardar si la confirmacion no coincide", async () => {
        await expect(
          sistema.registrar(
            "Juana",
            "Lopez",
            "juana@example.com",
            "Secreta123",
            Suscripcion.GRATUITA,
            "2000-01-01",
            "distinta123",
          ),
        ).rejects.toThrow("Las contraseñas no coinciden");

        expect(mockRepositorioEmpleador.guardar).not.toHaveBeenCalled();
      });

      test("deberia arrojar DatosDeEmpleadorInvalidos y no guardar si los datos son invalidos", async () => {
        await expect(
          sistema.registrar("Juana", "Lopez", "juana@example.com", "corta", Suscripcion.GRATUITA, "2000-01-01"),
        ).rejects.toThrow(DatosDeEmpleadorInvalidos);

        expect(mockRepositorioEmpleador.guardar).not.toHaveBeenCalled();
      });
    });

    describe("autenticar", () => {
      let empleador: Empleador;

      beforeEach(async () => {
        empleador = await Empleador.registrar(
          "Juana",
          "Lopez",
          "juana@example.com",
          "Secreta123",
          Suscripcion.GRATUITA,
          "2000-01-01",
        );
      });

      test("deberia devolver el empleador si el email y la contraseña son correctos", async () => {
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(empleador);

        const resultado = await sistema.autenticar(" JUANA@example.com ", "Secreta123");

        expect(resultado).toBe(empleador);
        expect(mockRepositorioEmpleador.recuperarPorEmail).toHaveBeenCalledWith("juana@example.com");
      });

      test("deberia devolver null si la contraseña es incorrecta", async () => {
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(empleador);

        expect(await sistema.autenticar("juana@example.com", "OtraClave123")).toBeNull();
      });

      test("deberia devolver null si el empleador no existe", async () => {
        mockRepositorioEmpleador.recuperarPorEmail.mockResolvedValue(null);

        expect(await sistema.autenticar("nadie@example.com", "Secreta123")).toBeNull();
      });
    });

    describe("obtenerPorId", () => {
      test("deberia devolver el empleador que devuelve el repositorio", async () => {
        const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, 3);
        mockRepositorioEmpleador.recuperarPorId.mockResolvedValue(empleador);

        expect(await sistema.obtenerPorId(3)).toBe(empleador);
        expect(mockRepositorioEmpleador.recuperarPorId).toHaveBeenCalledWith(3);
      });
    });
  });
});
