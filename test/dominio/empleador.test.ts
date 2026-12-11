import bcrypt from "bcryptjs";
import Empleador from "../../app/dominio/empleador";
import DatosDeEmpleadorInvalidos from "../../app/dominio/datos-de-empleador-invalidos";
import Suscripcion from "../../app/dominio/suscripcion";
import LimiteDeOfertasAlcanzadoError from "../../app/dominio/limite-de-ofertas-alcanzado-error";

describe("Empleador", () => {
  describe("constructor", () => {
    test("deberia crear un empleador con todos los atributos", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL, 7);

      expect(empleador.obtenerNombre()).toEqual("Juana");
      expect(empleador.obtenerApellido()).toEqual("Lopez");
      expect(empleador.obtenerEmail()).toEqual("juana@example.com");
      expect(empleador.obtenerHashContrasena()).toEqual("hash");
      expect(empleador.obtenerSuscripcion()).toEqual(Suscripcion.EMPRESARIAL);
      expect(empleador.obtenerId()).toEqual(7);
    });

    test("deberia normalizar el email a minusculas y sin espacios", () => {
      const empleador = new Empleador("Juana", "Lopez", "  Juana@Example.COM ", "hash", Suscripcion.GRATUITA);

      expect(empleador.obtenerEmail()).toEqual("juana@example.com");
    });

    test("deberia quitar los espacios al principio y al final del nombre y apellido", () => {
      const empleador = new Empleador("  Juana ", " Lopez  ", "juana@example.com", "hash", Suscripcion.GRATUITA);

      expect(empleador.obtenerNombre()).toEqual("Juana");
      expect(empleador.obtenerApellido()).toEqual("Lopez");
    });

    test.each([
      ["nombre vacio", "", "Lopez", "juana@example.com", "El campo nombre es obligatorio"],
      ["nombre con solo espacios", "   ", "Lopez", "juana@example.com", "El campo nombre es obligatorio"],
      ["apellido vacio", "Juana", "", "juana@example.com", "El campo apellido es obligatorio"],
      ["nombre demasiado largo", "a".repeat(41), "Lopez", "juana@example.com", "no puede tener más de 40"],
      ["email sin arroba", "Juana", "Lopez", "juana.example.com", "El email no es válido"],
      ["email sin dominio", "Juana", "Lopez", "juana@", "El email no es válido"],
      ["email vacio", "Juana", "Lopez", "", "El email no es válido"],
    ])("deberia arrojar DatosDeEmpleadorInvalidos con %s", (_caso, nombre, apellido, email, mensaje) => {
      const crear = () => new Empleador(nombre, apellido, email, "hash", Suscripcion.GRATUITA);

      expect(crear).toThrow(DatosDeEmpleadorInvalidos);
      expect(crear).toThrow(mensaje);
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si no tiene hash de contraseña", () => {
      expect(() => new Empleador("Juana", "Lopez", "juana@example.com", "", Suscripcion.GRATUITA)).toThrow(
        DatosDeEmpleadorInvalidos,
      );
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si la suscripcion no es valida", () => {
      const crear = () => new Empleador("Juana", "Lopez", "juana@example.com", "hash", "PREMIUM");

      expect(crear).toThrow(DatosDeEmpleadorInvalidos);
      expect(crear).toThrow("La suscripción no es válida");
    });

    test("deberia permitir la suscripcion ONG con un email .ong", () => {
      const empleador = new Empleador("Juana", "Lopez", "test@organizacion.ong", "hash", Suscripcion.ONG);

      expect(empleador.obtenerSuscripcion()).toEqual(Suscripcion.ONG);
    });

    test("deberia permitir la suscripcion ONG con un email .ong.com", () => {
      const empleador = new Empleador("Juana", "Lopez", "test@organizacion.ong.com", "hash", Suscripcion.ONG);

      expect(empleador.obtenerSuscripcion()).toEqual(Suscripcion.ONG);
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si elige la suscripcion ONG sin el segmento .ong completo", () => {
      const crear = () => new Empleador("Juana", "Lopez", "test@organizacion.ongs.com", "hash", Suscripcion.ONG);

      expect(crear).toThrow(DatosDeEmpleadorInvalidos);
      expect(crear).toThrow("Suscripción inválida para su tipo de mail");
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si elige la suscripcion ONG con un email de gmail", () => {
      const crear = () => new Empleador("Juana", "Lopez", "test@gmail.com", "hash", Suscripcion.ONG);

      expect(crear).toThrow(DatosDeEmpleadorInvalidos);
      expect(crear).toThrow("Suscripción inválida para su tipo de mail");
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si elige la suscripcion ONG con .ong antes del arroba", () => {
      const crear = () => new Empleador("Juana", "Lopez", "test.ong@gmail.com", "hash", Suscripcion.ONG);

      expect(crear).toThrow(DatosDeEmpleadorInvalidos);
      expect(crear).toThrow("Suscripción inválida para su tipo de mail");
    });

    describe("fecha de nacimiento", () => {
      test("deberia conservar la fecha de nacimiento indicada", () => {
        const empleador = new Empleador(
          "Juana",
          "Lopez",
          "juana@example.com",
          "hash",
          Suscripcion.GRATUITA,
          7,
          "2000-01-01",
        );

        expect(empleador.obtenerFechaNacimiento()).toEqual(new Date(2000, 0, 1));
      });

      test("deberia rechazar una fecha de nacimiento inválida", () => {
        const crear = () =>
          new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, 7, "123");

        expect(crear).toThrow(DatosDeEmpleadorInvalidos);
        expect(crear).toThrow("Fecha inválida");
      });

      test("deberia rechazar una fecha de nacimiento inexistente", () => {
        const crear = () =>
          new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, 7, "2026-02-30");

        expect(crear).toThrow(DatosDeEmpleadorInvalidos);
        expect(crear).toThrow("Fecha inválida");
      });

      test("deberia rechazar una fecha de nacimiento futura", () => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date(2026, 10, 10));

        try {
          const crearEmpleador = () =>
            new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA, 7, "2026-11-11");

          expect(crearEmpleador).toThrow(DatosDeEmpleadorInvalidos);
          expect(crearEmpleador).toThrow("Fecha inválida");
        } finally {
          jest.useRealTimers();
        }
      });
    });
  });

  describe("registrar", () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    test("no deberia calcular el hash si la suscripcion no es valida", async () => {
      const calcularHash = jest.spyOn(bcrypt, "hash");

      await expect(
        Empleador.registrar("Juana", "Lopez", "juana@example.com", "Secreta123", "PREMIUM", "2000-01-01"),
      ).rejects.toThrow("La suscripción no es válida");

      expect(calcularHash).not.toHaveBeenCalled();
    });

    test("no deberia calcular el hash si la suscripcion no corresponde al email", async () => {
      const calcularHash = jest.spyOn(bcrypt, "hash");

      await expect(
        Empleador.registrar("Juana", "Lopez", "test@gmail.com", "Secreta123", Suscripcion.ONG, "2000-01-01"),
      ).rejects.toThrow("Suscripción inválida para su tipo de mail");

      expect(calcularHash).not.toHaveBeenCalled();
    });

    test("deberia guardar un hash de la contraseña y no la contraseña en texto plano", async () => {
      const empleador = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      expect(empleador.obtenerHashContrasena()).not.toEqual("Secreta123");
      expect(empleador.obtenerHashContrasena()).not.toContain("Secreta123");
      expect(empleador.obtenerHashContrasena()).toMatch(/^\$2[aby]\$/);
    });

    test("deberia registrar al empleador con la suscripcion indicada", async () => {
      const empleador = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@organizacion.ong",
        "Secreta123",
        Suscripcion.ONG,
        "2000-01-01",
      );

      expect(empleador.obtenerSuscripcion()).toEqual(Suscripcion.ONG);
    });

    test("deberia generar hashes distintos para la misma contraseña", async () => {
      const empleador1 = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );
      const empleador2 = await Empleador.registrar(
        "Ana",
        "Garcia",
        "ana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      expect(empleador1.obtenerHashContrasena()).not.toEqual(empleador2.obtenerHashContrasena());
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si la contraseña tiene menos de 8 caracteres", async () => {
      await expect(
        Empleador.registrar("Juana", "Lopez", "juana@example.com", "Seg123", Suscripcion.GRATUITA, "2000-01-01"),
      ).rejects.toThrow("La contraseña debe tener al menos 8 caracteres");
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si la contraseña no tiene una mayuscula", async () => {
      const registrar = Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "segura123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
      await expect(registrar).rejects.toThrow("La contraseña debe contener al menos una mayúscula");
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si la contraseña no tiene una minuscula", async () => {
      const registrar = Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "SEGURA123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
      await expect(registrar).rejects.toThrow("La contraseña debe contener al menos una minúscula");
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si la contraseña no tiene un numero", async () => {
      const registrar = Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "SeguraCla",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
      await expect(registrar).rejects.toThrow("La contraseña debe contener al menos un número");
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si los demas datos son invalidos", async () => {
      await expect(
        Empleador.registrar("Juana", "Lopez", "no-es-un-email", "Secreta123", Suscripcion.GRATUITA, "2000-01-01"),
      ).rejects.toThrow(DatosDeEmpleadorInvalidos);
    });
  });

  describe("registrar validando edad", () => {
    test("deberia rechazar el registro de un menor de 18 años", async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 10, 10));

      try {
        const registrar = Empleador.registrar(
          "Juan",
          "Sanchez",
          "juansanchez@gmail.com",
          "Segura123",
          Suscripcion.GRATUITA,
          "2010-01-01",
          "Segura123",
        );

        await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
        await expect(registrar).rejects.toThrow("Debes ser mayor de edad para registrarte");
      } finally {
        jest.useRealTimers();
      }
    });

    test("deberia rechazar el registro el dia anterior a cumplir 18 años", async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 10, 10));

      try {
        const registrar = Empleador.registrar(
          "Juan",
          "Sanchez",
          "juansanchez@gmail.com",
          "Segura123",
          Suscripcion.GRATUITA,
          "2008-11-11",
          "Segura123",
        );

        await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
        await expect(registrar).rejects.toThrow("Debes ser mayor de edad para registrarte");
      } finally {
        jest.useRealTimers();
      }
    });

    test("deberia permitir el registro el dia que cumple 18 años", async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 10, 10));

      try {
        const empleador = await Empleador.registrar(
          "Juan",
          "Perez",
          "juanperez@gmail.com",
          "Segura123",
          Suscripcion.GRATUITA,
          "2008-11-10",
          "Segura123",
        );

        expect(empleador.obtenerFechaNacimiento()).toEqual(new Date(2008, 10, 10));
      } finally {
        jest.useRealTimers();
      }
    });

    test("deberia rechazar el registro de una persona mayor de 120 años", async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date(2026, 10, 10));

      try {
        const registrar = Empleador.registrar(
          "Juan",
          "Perez",
          "juanperez@gmail.com",
          "Segura123",
          Suscripcion.GRATUITA,
          "1905-11-10",
          "Segura123",
        );

        await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
        await expect(registrar).rejects.toThrow("Fecha inválida");
      } finally {
        jest.useRealTimers();
      }
    });

    test("deberia rechazar el registro sin fecha de nacimiento", async () => {
      const registrar = Empleador.registrar("Juan", "Perez", "juanperez@gmail.com", "Segura123", Suscripcion.GRATUITA);

      await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
      await expect(registrar).rejects.toThrow("La fecha de nacimiento es obligatoria");
    });

    test("deberia rechazar el registro con la fecha de nacimiento vacia", async () => {
      const registrar = Empleador.registrar(
        "Juan",
        "Perez",
        "juanperez@gmail.com",
        "Segura123",
        Suscripcion.GRATUITA,
        "",
      );

      await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
      await expect(registrar).rejects.toThrow("La fecha de nacimiento es obligatoria");
    });
  });

  describe("registrar con confirmacion de contraseña", () => {
    test("deberia registrar al empleador si la confirmacion coincide con la contraseña", async () => {
      const empleador = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
        "Secreta123",
      );

      expect(await empleador.verificarContrasena("Secreta123")).toBe(true);
    });

    test("deberia arrojar DatosDeEmpleadorInvalidos si la confirmacion no coincide con la contraseña", async () => {
      const registrar = Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
        "distinta123",
      );

      await expect(registrar).rejects.toThrow(DatosDeEmpleadorInvalidos);
      await expect(registrar).rejects.toThrow("Las contraseñas no coinciden");
    });

    test("deberia validar la confirmacion aunque este vacia", async () => {
      await expect(
        Empleador.registrar(
          "Juana",
          "Lopez",
          "juana@example.com",
          "Secreta123",
          Suscripcion.GRATUITA,
          "2000-01-01",
          "",
        ),
      ).rejects.toThrow("Las contraseñas no coinciden");
    });

    test("no deberia validar la confirmacion si no esta presente", async () => {
      const empleador = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
        undefined,
      );

      expect(empleador.obtenerEmail()).toEqual("juana@example.com");
    });

    test("deberia validar el largo de la contraseña antes que la confirmacion", async () => {
      await expect(
        Empleador.registrar("Juana", "Lopez", "juana@example.com", "corta", Suscripcion.GRATUITA, "2000-01-01", "otra"),
      ).rejects.toThrow("La contraseña debe tener al menos 8 caracteres");
    });
  });

  describe("verificarContrasena", () => {
    test("deberia devolver true si la contraseña es correcta", async () => {
      const empleador = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      expect(await empleador.verificarContrasena("Secreta123")).toBe(true);
    });

    test("deberia devolver false si la contraseña es incorrecta", async () => {
      const empleador = await Empleador.registrar(
        "Juana",
        "Lopez",
        "juana@example.com",
        "Secreta123",
        Suscripcion.GRATUITA,
        "2000-01-01",
      );

      expect(await empleador.verificarContrasena("OtraClave123")).toBe(false);
    });
  });

  describe("validarPuedePublicarOferta", () => {
    test("deberia arrojar LimiteDeOfertasAlcanzadoError si tiene suscripcion gratuita y ya publico una oferta", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA);

      const validar = () => empleador.validarPuedePublicarOferta(1);

      expect(validar).toThrow(LimiteDeOfertasAlcanzadoError);
      expect(validar).toThrow("Tu suscripción gratuita ya tiene una oferta activa.");
    });

    test("deberia permitir publicar si tiene suscripcion gratuita y todavia no publico ofertas", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA);

      const validar = () => empleador.validarPuedePublicarOferta(0);

      expect(validar).not.toThrow();
    });

    test("deberia permitir publicar si tiene suscripcion empresarial aunque ya haya publicado una oferta", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      const validar = () => empleador.validarPuedePublicarOferta(1);

      expect(validar).not.toThrow();
    });
  });

  describe("calcularTotalAdeudado", () => {
    test("deberia adeudar 0 si tiene suscripcion gratuita", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA);

      expect(empleador.calcularTotalAdeudado(0)).toBe(0);
    });

    test("deberia adeudar 0 si tiene suscripcion ong", () => {
      const empleador = new Empleador("Lucia", "Benitez", "lucia@fundacion.ong.ar", "hash", Suscripcion.ONG);

      expect(empleador.calcularTotalAdeudado(0)).toBe(0);
    });

    test("deberia adeudar 20 si tiene suscripcion empresarial", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.calcularTotalAdeudado(0)).toBe(20);
    });

    test("deberia sumar 2 por cada oferta activa adicional a las 10 incluidas si tiene suscripcion empresarial", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.calcularTotalAdeudado(11)).toBe(22);
    });

    test("deberia adeudar solo el costo de la suscripcion si tiene suscripcion empresarial y exactamente 10 ofertas activas", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.calcularTotalAdeudado(10)).toBe(20);
    });

    test("deberia sumar 2 por cada una de las ofertas activas adicionales si tiene suscripcion empresarial y 13 ofertas activas", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.calcularTotalAdeudado(13)).toBe(26);
    });

    test("deberia adeudar 0 si tiene suscripcion ong aunque tenga ofertas activas", () => {
      const empleador = new Empleador("Lucia", "Benitez", "lucia@fundacion.ong.ar", "hash", Suscripcion.ONG);

      expect(empleador.calcularTotalAdeudado(5)).toBe(0);
    });
  });

  describe("explicarTotalAdeudado", () => {
    test("deberia explicar que el importe es cero para la suscripcion gratuita", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA);

      expect(empleador.explicarTotalAdeudado(1)).toEqual("Tenés una suscripción gratuita, por eso el importe es cero.");
    });

    test("deberia explicar que el importe es cero para la suscripcion ONG", () => {
      const empleador = new Empleador("Lucia", "Benitez", "lucia@fundacion.ong.ar", "hash", Suscripcion.ONG);

      expect(empleador.explicarTotalAdeudado(5)).toEqual("Tenés una suscripción ONG, por eso el importe es cero.");
    });

    test("deberia explicar el costo de la suscripcion empresarial sin ofertas activas", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.explicarTotalAdeudado(0)).toEqual(
        "Tenés una suscripción empresarial sin ofertas activas, por eso el importe es 20 USD: el costo de la suscripción, que incluye hasta 10 ofertas activas.",
      );
    });

    test("deberia explicar el costo de la suscripcion empresarial con una oferta activa", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.explicarTotalAdeudado(1)).toEqual(
        "Tenés una suscripción empresarial con 1 oferta activa, por eso el importe es 20 USD: el costo de la suscripción, que incluye hasta 10 ofertas activas.",
      );
    });

    test("deberia explicar el costo de la suscripcion empresarial con 10 ofertas activas", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.explicarTotalAdeudado(10)).toEqual(
        "Tenés una suscripción empresarial con 10 ofertas activas, por eso el importe es 20 USD: el costo de la suscripción, que incluye hasta 10 ofertas activas.",
      );
    });

    test("deberia explicar el costo de una oferta activa adicional", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.explicarTotalAdeudado(11)).toEqual(
        "Tenés una suscripción empresarial con 11 ofertas activas, por eso el importe es 22 USD: 20 USD de la suscripción, que incluye hasta 10 ofertas activas, más 2 USD por 1 oferta activa adicional.",
      );
    });

    test("deberia explicar el costo de varias ofertas activas adicionales", () => {
      const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);

      expect(empleador.explicarTotalAdeudado(13)).toEqual(
        "Tenés una suscripción empresarial con 13 ofertas activas, por eso el importe es 26 USD: 20 USD de la suscripción, que incluye hasta 10 ofertas activas, más 2 USD por cada una de las 3 ofertas activas adicionales.",
      );
    });
  });
});
