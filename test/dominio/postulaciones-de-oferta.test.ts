import Empleador from "../../app/dominio/empleador";
import Oferta from "../../app/dominio/oferta";
import Postulacion from "../../app/dominio/postulacion";
import PostulacionDuplicadaError from "../../app/dominio/postulacion-duplicada-error";
import PostulacionesDeOferta from "../../app/dominio/postulaciones-de-oferta";
import Suscripcion from "../../app/dominio/suscripcion";

const FECHA = new Date(2026, 10, 1);

describe("PostulacionesDeOferta", () => {
  let oferta: Oferta;
  let postulaciones: Postulacion[];

  beforeEach(() => {
    const empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.GRATUITA);
    oferta = new Oferta(
      "Desarrollador Backend Python",
      "Buscamos desarrollador con experiencia en Python",
      "CABA",
      empleador,
      FECHA,
    );
    postulaciones = [
      new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        oferta,
        FECHA,
        "1996-01-01",
      ),
    ];
  });

  test("deberia informar la oferta", () => {
    const postulacionesDeOferta = new PostulacionesDeOferta(oferta, postulaciones);

    expect(postulacionesDeOferta.obtenerOferta()).toBe(oferta);
  });

  test("deberia informar las postulaciones de la oferta", () => {
    const postulacionesDeOferta = new PostulacionesDeOferta(oferta, postulaciones);

    expect(postulacionesDeOferta.obtenerPostulaciones()).toEqual(postulaciones);
  });

  describe("agregar", () => {
    const crearPostulacion = (mail: string) =>
      new Postulacion("Luis", "Pérez", mail, "https://www.linkedin.com/in/luisperez", oferta, FECHA, "1990-05-10");

    test("deberia agregar una postulacion con un mail que todavia no se postulo", () => {
      const postulacionesDeOferta = new PostulacionesDeOferta(oferta, postulaciones);
      const nueva = crearPostulacion("luis.perez@gmail.com");

      postulacionesDeOferta.agregar(nueva);

      expect(postulacionesDeOferta.obtenerPostulaciones()).toContain(nueva);
    });

    test("deberia arrojar PostulacionDuplicadaError y no agregarla si ese mail ya se postulo", () => {
      const postulacionesDeOferta = new PostulacionesDeOferta(oferta, postulaciones);
      const repetida = crearPostulacion("ana.gomez@gmail.com");

      expect(() => postulacionesDeOferta.agregar(repetida)).toThrow(PostulacionDuplicadaError);
      expect(postulacionesDeOferta.obtenerPostulaciones()).not.toContain(repetida);
    });
  });
});
