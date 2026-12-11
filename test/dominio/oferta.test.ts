import Oferta from "../../app/dominio/oferta";
import DatosDeOfertaInvalidos from "../../app/dominio/datos-de-oferta-invalidos";
import EstadoDeOferta from "../../app/dominio/estado-de-oferta";
import OfertaYaCerradaError from "../../app/dominio/oferta-ya-cerrada-error";
import Empleador from "../../app/dominio/empleador";
import Suscripcion from "../../app/dominio/suscripcion";

const TITULO = "Desarrollador Backend Python";
const DESCRIPCION =
  "Buscamos desarrollador con experiencia en Python y Django para equipo de 5 personas, modalidad remota";
const UBICACION = "CABA, Argentina";
const ID_EMPLEADOR = 3;
const ID_OTRO_EMPLEADOR = 9;
const EMPLEADOR = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, ID_EMPLEADOR);
const FECHA_PUBLICACION = new Date(2026, 10, 1);
const ID_OFERTA_SIN_ASIGNAR = 0;
const EDAD_MAXIMA_MINIMA = 18;
const EDAD_MAXIMA_MENOR_A_LA_PERMITIDA = EDAD_MAXIMA_MINIMA - 1;
const EDAD_MAXIMA_DECIMAL = 25.5;
const REMUNERACION_NEGATIVA = -2000;
const REMUNERACION_DECIMAL = 2000.5;

describe("Oferta", () => {
  describe("constructor", () => {
    test("deberia crear una oferta con todos los atributos", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION, 7);

      expect(oferta.obtenerTitulo()).toEqual(TITULO);
      expect(oferta.obtenerDescripcion()).toEqual(DESCRIPCION);
      expect(oferta.obtenerUbicacion()).toEqual(UBICACION);
      expect(oferta.obtenerId()).toEqual(7);
    });

    test("deberia crear una oferta sin id si no se indica", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerId()).toEqual(ID_OFERTA_SIN_ASIGNAR);
    });

    test("deberia crear una oferta con la fecha de publicacion indicada", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerFechaPublicacion()).toEqual(FECHA_PUBLICACION);
    });

    test("deberia conocer al empleador que la publico", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerEmpleador()).toBe(EMPLEADOR);
    });

    test("deberia arrojar DatosDeOfertaInvalidos si el titulo esta vacio", () => {
      const crear = () => new Oferta("", DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(crear).toThrow(DatosDeOfertaInvalidos);
      expect(crear).toThrow("El campo título es obligatorio");
    });

    test("deberia arrojar DatosDeOfertaInvalidos si el titulo tiene mas de 50 caracteres", () => {
      const crear = () => new Oferta("a".repeat(51), DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(crear).toThrow(DatosDeOfertaInvalidos);
      expect(crear).toThrow("El título no puede tener más de 50 caracteres.");
    });

    test("deberia indicar que el error por titulo de mas de 50 caracteres corresponde al campo titulo", () => {
      let errorObtenido: unknown;

      try {
        new Oferta("a".repeat(51), DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      } catch (error: unknown) {
        errorObtenido = error;
      }

      expect((errorObtenido as DatosDeOfertaInvalidos).obtenerCampo()).toEqual(Oferta.TITULO);
    });

    test("deberia quitar los espacios al principio y al final del titulo", () => {
      const oferta = new Oferta(
        "  Desarrollador Backend Python   ",
        DESCRIPCION,
        UBICACION,
        EMPLEADOR,
        FECHA_PUBLICACION,
      );

      expect(oferta.obtenerTitulo()).toEqual("Desarrollador Backend Python");
    });

    test("deberia arrojar DatosDeOfertaInvalidos si la descripcion esta vacia", () => {
      const crear = () => new Oferta(TITULO, "", UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(crear).toThrow(DatosDeOfertaInvalidos);
      expect(crear).toThrow("El campo descripción es obligatorio");
    });

    test("deberia quitar los espacios al principio y al final de la descripcion", () => {
      const oferta = new Oferta(
        TITULO,
        "  Buscamos desarrollador con experiencia en Python   ",
        UBICACION,
        EMPLEADOR,
        FECHA_PUBLICACION,
      );

      expect(oferta.obtenerDescripcion()).toEqual("Buscamos desarrollador con experiencia en Python");
    });

    test("deberia arrojar DatosDeOfertaInvalidos si la ubicacion esta vacia", () => {
      const crear = () => new Oferta(TITULO, DESCRIPCION, "", EMPLEADOR, FECHA_PUBLICACION);

      expect(crear).toThrow(DatosDeOfertaInvalidos);
      expect(crear).toThrow("El campo ubicación es obligatorio");
    });

    test("deberia quitar los espacios al principio y al final de la ubicacion", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, "  CABA, Argentina   ", EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerUbicacion()).toEqual("CABA, Argentina");
    });

    test("deberia crear una oferta sin edad maxima si no se indica", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerEdadMaxima()).toBeUndefined();
    });

    test("deberia crear una oferta con la edad maxima minima permitida", () => {
      const oferta = new Oferta(
        TITULO,
        DESCRIPCION,
        UBICACION,
        EMPLEADOR,
        FECHA_PUBLICACION,
        ID_OFERTA_SIN_ASIGNAR,
        EstadoDeOferta.ABIERTA,
        EDAD_MAXIMA_MINIMA,
      );

      expect(oferta.obtenerEdadMaxima()).toEqual(EDAD_MAXIMA_MINIMA);
    });

    test("deberia arrojar DatosDeOfertaInvalidos si la edad maxima es menor a 18", () => {
      const crear = () =>
        new Oferta(
          TITULO,
          DESCRIPCION,
          UBICACION,
          EMPLEADOR,
          FECHA_PUBLICACION,
          ID_OFERTA_SIN_ASIGNAR,
          EstadoDeOferta.ABIERTA,
          EDAD_MAXIMA_MENOR_A_LA_PERMITIDA,
        );

      expect(crear).toThrow(DatosDeOfertaInvalidos);
    });

    test("deberia arrojar DatosDeOfertaInvalidos si la edad maxima no es un numero entero", () => {
      const crear = () =>
        new Oferta(
          TITULO,
          DESCRIPCION,
          UBICACION,
          EMPLEADOR,
          FECHA_PUBLICACION,
          ID_OFERTA_SIN_ASIGNAR,
          EstadoDeOferta.ABIERTA,
          EDAD_MAXIMA_DECIMAL,
        );

      expect(crear).toThrow(DatosDeOfertaInvalidos);
    });
  });

  describe("crear", () => {
    test("deberia crear una oferta sin remuneracion si no se indica", () => {
      const oferta = Oferta.crear(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerRemuneracion()).toBeUndefined();
    });

    test("deberia crear una oferta con remuneracion igual a cero", () => {
      const oferta = Oferta.crear(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION, undefined, 0);

      expect(oferta.obtenerRemuneracion()).toEqual(0);
    });

    test("deberia rechazar una oferta con remuneracion negativa", () => {
      const crear = () =>
        Oferta.crear(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION, undefined, REMUNERACION_NEGATIVA);

      expect(crear).toThrow(DatosDeOfertaInvalidos);
      expect(crear).toThrow("El monto debe ser un número entero, no negativo");
    });

    test("deberia rechazar una oferta con remuneracion decimal", () => {
      const crear = () =>
        Oferta.crear(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION, undefined, REMUNERACION_DECIMAL);

      expect(crear).toThrow(DatosDeOfertaInvalidos);
      expect(crear).toThrow("El monto debe ser un número entero, no negativo");
    });
  });

  describe("cambiarId", () => {
    test("deberia asignarle el id indicado", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      oferta.cambiarId(42);

      expect(oferta.obtenerId()).toEqual(42);
    });
  });

  describe("esDe", () => {
    test("deberia ser del empleador que la publico", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      const empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        "hash",
        Suscripcion.GRATUITA,
        ID_EMPLEADOR,
      );

      expect(oferta.esDe(empleador)).toBe(true);
    });

    test("no deberia ser de otro empleador", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      const otroEmpleador = new Empleador(
        "Marta",
        "Diaz",
        "marta@example.com",
        "hash",
        Suscripcion.GRATUITA,
        ID_OTRO_EMPLEADOR,
      );

      expect(oferta.esDe(otroEmpleador)).toBe(false);
    });
  });

  describe("puedeCerrar", () => {
    const duenio = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, ID_EMPLEADOR);

    test("deberia poder cerrarla el empleador que la publico si esta abierta", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.puedeCerrar(duenio)).toBe(true);
    });

    test("no deberia poder cerrarla otro empleador", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      const otroEmpleador = new Empleador(
        "Marta",
        "Diaz",
        "marta@example.com",
        "hash",
        Suscripcion.GRATUITA,
        ID_OTRO_EMPLEADOR,
      );

      expect(oferta.puedeCerrar(otroEmpleador)).toBe(false);
    });

    test("no deberia poder cerrarla nadie si ya esta cerrada", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      oferta.cerrar();

      expect(oferta.puedeCerrar(duenio)).toBe(false);
    });

    test("no deberia poder cerrarla un visitante sin sesion", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.puedeCerrar(undefined)).toBe(false);
    });
  });

  describe("esIdValido", () => {
    test("deberia aceptar un entero positivo", () => {
      expect(Oferta.esIdValido(7)).toBe(true);
    });

    test.each([NaN, 0, -1, 1.5])("deberia rechazar %p", (id) => {
      expect(Oferta.esIdValido(id)).toBe(false);
    });
  });

  describe("obtenerEstado", () => {
    test("deberia estar abierta al crearse", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.obtenerEstado()).toEqual(EstadoDeOferta.ABIERTA);
    });
  });

  describe("cerrar", () => {
    test("deberia dejar la oferta en estado cerrada", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      oferta.cerrar();

      expect(oferta.obtenerEstado()).toEqual(EstadoDeOferta.CERRADA);
    });

    test("deberia arrojar OfertaYaCerradaError si la oferta ya esta cerrada", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      oferta.cerrar();

      expect(() => oferta.cerrar()).toThrow(OfertaYaCerradaError);
    });
  });

  describe("estaAbierta", () => {
    test("deberia estar abierta una oferta recien creada", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);

      expect(oferta.estaAbierta()).toBe(true);
    });

    test("no deberia estar abierta una oferta cerrada", () => {
      const oferta = new Oferta(TITULO, DESCRIPCION, UBICACION, EMPLEADOR, FECHA_PUBLICACION);
      oferta.cerrar();

      expect(oferta.estaAbierta()).toBe(false);
    });
  });
});
