import ValidadorDeEmail from "../../app/dominio/validador-de-email";

const DOMINIO = "@example.com";

describe("ValidadorDeEmail", () => {
  describe("normalizar", () => {
    test("deberia pasar el email a minusculas y quitarle los espacios", () => {
      expect(ValidadorDeEmail.normalizar("  Juana@Example.COM ")).toEqual("juana@example.com");
    });
  });

  describe("esValido", () => {
    test("deberia aceptar un email con formato valido", () => {
      expect(ValidadorDeEmail.esValido("juana@example.com")).toBe(true);
    });

    test.each(["juana.example.com", "juana@", "juana@example", "@example.com", "jua na@example.com", ""])(
      "deberia rechazar el email '%s'",
      (email) => {
        expect(ValidadorDeEmail.esValido(email)).toBe(false);
      },
    );

    test("deberia aceptar un email de 254 caracteres", () => {
      expect(ValidadorDeEmail.esValido("a".repeat(254 - DOMINIO.length) + DOMINIO)).toBe(true);
    });

    test("deberia rechazar un email de mas de 254 caracteres", () => {
      expect(ValidadorDeEmail.esValido("a".repeat(255 - DOMINIO.length) + DOMINIO)).toBe(false);
    });
  });
});
