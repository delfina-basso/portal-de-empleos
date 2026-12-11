import Suscripcion from "../../app/dominio/suscripcion";

describe("Suscripcion", () => {
  test("deberia definir la suscripcion gratuita", () => {
    expect(Suscripcion.GRATUITA).toEqual("GRATUITA");
  });

  test("deberia considerar valida la suscripcion gratuita", () => {
    expect(Suscripcion.esValida(Suscripcion.GRATUITA)).toBe(true);
  });

  test("deberia considerar valida la suscripcion empresarial", () => {
    expect(Suscripcion.esValida(Suscripcion.EMPRESARIAL)).toBe(true);
  });

  test("deberia considerar valida la suscripcion ong", () => {
    expect(Suscripcion.esValida(Suscripcion.ONG)).toBe(true);
  });
});
