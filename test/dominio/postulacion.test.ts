import DatosDePostulacionInvalidos from "../../app/dominio/datos-de-postulacion-invalidos";
import Empleador from "../../app/dominio/empleador";
import Oferta from "../../app/dominio/oferta";
import Postulacion from "../../app/dominio/postulacion";
import Suscripcion from "../../app/dominio/suscripcion";

const NOMBRE = "Ana";
const APELLIDO = "Gómez";
const MAIL = "ana.gomez@gmail.com";
const CV = "https://www.linkedin.com/in/anagomez";
const ID_OFERTA = 7;
const FECHA_POSTULACION = new Date(2026, 10, 1);
const FECHA_NACIMIENTO_VALIDA = "1996-01-01";
const EMPLEADOR = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, 3);

const crearOferta = (id: number) =>
  new Oferta(
    "Desarrollador Backend Python",
    "Buscamos desarrollador con experiencia en Python",
    "CABA",
    EMPLEADOR,
    FECHA_POSTULACION,
    id,
  );

const OFERTA = crearOferta(ID_OFERTA);

const campoDelError = (crear: () => Postulacion): string | undefined => {
  try {
    crear();
  } catch (error: unknown) {
    return (error as DatosDePostulacionInvalidos).obtenerCampo();
  }
  return undefined;
};

const fechaNacimientoHaceAnios = (anios: number): string => {
  const hoy = new Date();
  const anio = hoy.getFullYear() - anios;
  const mes = hoy.getMonth();
  const ultimoDiaDelMes = new Date(anio, mes + 1, 0).getDate();
  const dia = Math.min(hoy.getDate(), ultimoDiaDelMes);

  return [anio, String(mes + 1).padStart(2, "0"), String(dia).padStart(2, "0")].join("-");
};

describe("Postulacion", () => {
  describe("constructor", () => {
    test("deberia crear una postulacion con todos los atributos", () => {
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      expect(postulacion.obtenerNombre()).toEqual("Ana");
      expect(postulacion.obtenerApellido()).toEqual("Gómez");
      expect(postulacion.obtenerMail()).toEqual("ana.gomez@gmail.com");
      expect(postulacion.obtenerCv()).toEqual("https://www.linkedin.com/in/anagomez");
      expect(postulacion.obtenerOferta()).toBe(OFERTA);
    });

    test("deberia crear una postulacion con una fecha de nacimiento valida", () => {
      const postulacion = new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, "1996-06-15");

      expect(postulacion.obtenerFechaNacimiento()).toEqual(new Date(1996, 5, 15));
    });

    test.each(["15-06-1996", "1996/06/15", "1996-6-15", "1996-06-5"])(
      "deberia arrojar DatosDePostulacionInvalidos si la fecha de nacimiento '%s' tiene un formato incorrecto",
      (fechaNacimiento) => {
        const crear = () => new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, fechaNacimiento);

        expect(crear).toThrow(DatosDePostulacionInvalidos);
        expect(crear).toThrow("La fecha de nacimiento no es válida");
        expect(campoDelError(crear)).toEqual(Postulacion.FECHA_NACIMIENTO);
      },
    );

    test.each(["2025-02-29", "2026-04-31", "2026-13-01", "2026-00-10"])(
      "deberia arrojar DatosDePostulacionInvalidos si la fecha de nacimiento '%s' no existe",
      (fechaNacimiento) => {
        const crear = () => new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, fechaNacimiento);

        expect(crear).toThrow(DatosDePostulacionInvalidos);
        expect(crear).toThrow("La fecha de nacimiento no es válida");
        expect(campoDelError(crear)).toEqual(Postulacion.FECHA_NACIMIENTO);
      },
    );

    test("deberia arrojar DatosDePostulacionInvalidos si la fecha de nacimiento es futura", () => {
      const manana = new Date();
      manana.setDate(manana.getDate() + 1);

      const fechaFutura = [
        manana.getFullYear(),
        String(manana.getMonth() + 1).padStart(2, "0"),
        String(manana.getDate()).padStart(2, "0"),
      ].join("-");

      const crear = () => new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, fechaFutura);

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("La fecha de nacimiento no es válida");
      expect(campoDelError(crear)).toEqual(Postulacion.FECHA_NACIMIENTO);
    });

    test("deberia arrojar DatosDePostulacionInvalidos si el postulante es menor de 18 años", () => {
      const crear = () =>
        new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, fechaNacimientoHaceAnios(17));

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("Debes tener al menos 18 años para postularte");
      expect(campoDelError(crear)).toEqual(Postulacion.FECHA_NACIMIENTO);
    });

    test("deberia aceptar un postulante de 18 años", () => {
      const postulacion = new Postulacion(
        NOMBRE,
        APELLIDO,
        MAIL,
        CV,
        OFERTA,
        FECHA_POSTULACION,
        fechaNacimientoHaceAnios(18),
      );

      expect(postulacion.obtenerEdad(new Date())).toEqual(18);
    });

    test.each(["", "   "])(
      "deberia arrojar DatosDePostulacionInvalidos si la fecha de nacimiento está vacía",
      (fechaNacimiento) => {
        const crear = () => new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, fechaNacimiento);

        expect(crear).toThrow(DatosDePostulacionInvalidos);
        expect(crear).toThrow("El campo fechaNacimiento es obligatorio");
        expect(campoDelError(crear)).toEqual(Postulacion.FECHA_NACIMIENTO);
      },
    );

    test("deberia crear una postulacion con el id indicado", () => {
      const postulacion = new Postulacion(
        NOMBRE,
        APELLIDO,
        MAIL,
        CV,
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
        5,
      );

      expect(postulacion.obtenerId()).toEqual(5);
    });

    test.each(["", "   "])("deberia arrojar DatosDePostulacionInvalidos si el nombre es '%s'", (nombre) => {
      const crear = () =>
        new Postulacion(nombre, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, FECHA_NACIMIENTO_VALIDA);

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("El campo nombre es obligatorio");
      expect(campoDelError(crear)).toEqual(Postulacion.NOMBRE);
    });

    test("deberia quitar los espacios al principio y al final del nombre", () => {
      const postulacion = new Postulacion(
        "  Ana  ",
        APELLIDO,
        MAIL,
        CV,
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      expect(postulacion.obtenerNombre()).toEqual("Ana");
    });

    test.each(["", "   "])("deberia arrojar DatosDePostulacionInvalidos si el apellido es '%s'", (apellido) => {
      const crear = () =>
        new Postulacion(NOMBRE, apellido, MAIL, CV, OFERTA, FECHA_POSTULACION, FECHA_NACIMIENTO_VALIDA);

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("El campo apellido es obligatorio");
      expect(campoDelError(crear)).toEqual(Postulacion.APELLIDO);
    });

    test("deberia quitar los espacios al principio y al final del apellido", () => {
      const postulacion = new Postulacion(
        NOMBRE,
        "  Gómez  ",
        MAIL,
        CV,
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      expect(postulacion.obtenerApellido()).toEqual("Gómez");
    });

    test.each(["", "   "])("deberia arrojar DatosDePostulacionInvalidos si el mail es '%s'", (mail) => {
      const crear = () =>
        new Postulacion(NOMBRE, APELLIDO, mail, CV, OFERTA, FECHA_POSTULACION, FECHA_NACIMIENTO_VALIDA);

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("El campo mail es obligatorio");
      expect(campoDelError(crear)).toEqual(Postulacion.MAIL);
    });

    test("deberia normalizar el mail a minusculas y sin espacios", () => {
      const postulacion = new Postulacion(
        NOMBRE,
        APELLIDO,
        "  Ana.Gomez@Gmail.COM ",
        CV,
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      expect(postulacion.obtenerMail()).toEqual("ana.gomez@gmail.com");
    });

    test("deberia arrojar DatosDePostulacionInvalidos si el mail no tiene un formato valido", () => {
      const crear = () =>
        new Postulacion(
          NOMBRE,
          APELLIDO,
          "ana.gomez.gmail.com",
          CV,
          OFERTA,
          FECHA_POSTULACION,
          FECHA_NACIMIENTO_VALIDA,
        );

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("El mail no es válido");
      expect(campoDelError(crear)).toEqual(Postulacion.MAIL);
    });

    test.each(["", "   "])("deberia arrojar DatosDePostulacionInvalidos si el CV es '%s'", (cv) => {
      const crear = () =>
        new Postulacion(NOMBRE, APELLIDO, MAIL, cv, OFERTA, FECHA_POSTULACION, FECHA_NACIMIENTO_VALIDA);

      expect(crear).toThrow(DatosDePostulacionInvalidos);
      expect(crear).toThrow("El campo CV es obligatorio");
      expect(campoDelError(crear)).toEqual(Postulacion.CV);
    });

    test("deberia quitar los espacios al principio y al final del CV", () => {
      const postulacion = new Postulacion(
        NOMBRE,
        APELLIDO,
        MAIL,
        `  ${CV}  `,
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      expect(postulacion.obtenerCv()).toEqual(CV);
    });

    test.each(["linkedin.com/in/anagomez", "ftp://linkedin.com/in/anagomez", "https:/linkedin.com"])(
      "deberia arrojar DatosDePostulacionInvalidos si el CV '%s' no empieza con http:// o https://",
      (cv) => {
        const crear = () =>
          new Postulacion(NOMBRE, APELLIDO, MAIL, cv, OFERTA, FECHA_POSTULACION, FECHA_NACIMIENTO_VALIDA);

        expect(crear).toThrow(DatosDePostulacionInvalidos);
        expect(crear).toThrow("El CV debe ser una URL válida que empiece con http:// o https://");
        expect(campoDelError(crear)).toEqual(Postulacion.CV);
      },
    );

    test.each(["http://", "https://", "https://linked in.com/in/anagomez"])(
      "deberia arrojar DatosDePostulacionInvalidos si el CV '%s' no es una URL valida",
      (cv) => {
        const crear = () =>
          new Postulacion(NOMBRE, APELLIDO, MAIL, cv, OFERTA, FECHA_POSTULACION, FECHA_NACIMIENTO_VALIDA);

        expect(crear).toThrow(DatosDePostulacionInvalidos);
        expect(crear).toThrow("El CV debe ser una URL válida que empiece con http:// o https://");
      },
    );

    test("deberia aceptar un CV que empieza con http://", () => {
      const postulacion = new Postulacion(
        NOMBRE,
        APELLIDO,
        MAIL,
        "http://www.linkedin.com/in/anagomez",
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      expect(postulacion.obtenerCv()).toEqual("http://www.linkedin.com/in/anagomez");
    });
  });

  describe("cambiarId", () => {
    test("deberia asignarle el id indicado", () => {
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        OFERTA,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO_VALIDA,
      );

      postulacion.cambiarId(5);

      expect(postulacion.obtenerId()).toEqual(5);
    });
  });

  describe("obtenerEdad", () => {
    const FECHA_REFERENCIA = new Date(2026, 10, 1);

    test("deberia calcular la edad si el postulante ya cumplió años", () => {
      const postulacion = new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, "1996-10-31");

      expect(postulacion.obtenerEdad(FECHA_REFERENCIA)).toEqual(30);
    });

    test("deberia calcular la edad si el postulante todavía no cumplió años", () => {
      const postulacion = new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, "1996-11-02");

      expect(postulacion.obtenerEdad(FECHA_REFERENCIA)).toEqual(29);
    });
  });

  describe("esDeLaOferta", () => {
    test("deberia ser de la oferta a la que se postulo", () => {
      const postulacion = new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, "1996-10-31");

      expect(postulacion.esDeLaOferta(crearOferta(ID_OFERTA))).toBe(true);
    });

    test("no deberia ser de otra oferta", () => {
      const postulacion = new Postulacion(NOMBRE, APELLIDO, MAIL, CV, OFERTA, FECHA_POSTULACION, "1996-10-31");

      expect(postulacion.esDeLaOferta(crearOferta(ID_OFERTA + 1))).toBe(false);
    });
  });
});
