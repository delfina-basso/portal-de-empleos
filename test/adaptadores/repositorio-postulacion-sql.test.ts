import { afterAll, beforeEach, describe, expect, test } from "@jest/globals";
import { DatabaseError } from "pg";
import { HASH_BCRYPT_DE_PRUEBA } from "../datos-de-prueba";
import Empleador from "../../app/dominio/empleador";
import Oferta from "../../app/dominio/oferta";
import Postulacion from "../../app/dominio/postulacion";
import Suscripcion from "../../app/dominio/suscripcion";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import pool from "../../app/adaptadores/pool";

const ID_OFERTA_INEXISTENTE = 999999;
const FECHA_POSTULACION = new Date(2026, 10, 1);
const FECHA_POSTULACION_MAS_RECIENTE = new Date(2026, 10, 3);
const FECHA_NACIMIENTO = "1996-01-01";

describe("RepositorioPostulacion", () => {
  const repositorioOferta = new RepositorioOfertaSql();
  const repositorioPostulacion = new RepositorioPostulacionSql(repositorioOferta);
  const repositorioEmpleador = new RepositorioEmpleadorSql();
  let oferta: Oferta;
  let empleador: Empleador;

  // Se borran en este orden por las claves foráneas
  const eliminarDatos = async () => {
    await repositorioPostulacion.eliminarTodos();
    await repositorioOferta.eliminarTodos();
    await repositorioEmpleador.eliminarTodos();
  };

  beforeEach(async () => {
    await eliminarDatos();
    empleador = new Empleador("Juana", "Lopez", "juana@example.com", HASH_BCRYPT_DE_PRUEBA, Suscripcion.GRATUITA);
    await repositorioEmpleador.guardar(empleador);
    oferta = new Oferta(
      "Desarrollador Backend Python",
      "Buscamos desarrollador con experiencia en Python",
      "CABA, Argentina",
      empleador,
      new Date(2026, 10, 5),
    );
    await repositorioOferta.guardar(oferta);
  });

  afterAll(async () => {
    await eliminarDatos();
    await pool.end();
  });

  describe("guardar", () => {
    test("deberia persistir una postulacion en sql y asignarle un id", async () => {
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        oferta,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );

      await repositorioPostulacion.guardar(postulacion);

      const resultado = await pool.query("SELECT * FROM public.postulaciones WHERE id = $1;", [
        postulacion.obtenerId(),
      ]);
      expect(postulacion.obtenerId()).toBeGreaterThan(0);
      expect(resultado.rows[0]).toMatchObject({
        nombre: "Ana",
        apellido: "Gómez",
        mail: "ana.gomez@gmail.com",
        cv: "https://www.linkedin.com/in/anagomez",
        id_oferta: oferta.obtenerId(),
      });
    });

    test("deberia fallar si la oferta de la postulacion no existe", async () => {
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        new Oferta(
          "Oferta sin guardar",
          "Nunca se guardó en la base",
          "CABA, Argentina",
          empleador,
          new Date(2026, 10, 5),
          ID_OFERTA_INEXISTENTE,
        ),
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );

      await expect(repositorioPostulacion.guardar(postulacion)).rejects.toThrow();
    });

    test("deberia fallar con el error de la base si ese mail ya se postulo a la oferta", async () => {
      const crearPostulacion = () =>
        new Postulacion(
          "Ana",
          "Gómez",
          "ana.gomez@gmail.com",
          "https://www.linkedin.com/in/anagomez",
          oferta,
          FECHA_POSTULACION,
          FECHA_NACIMIENTO,
        );
      await repositorioPostulacion.guardar(crearPostulacion());

      await expect(repositorioPostulacion.guardar(crearPostulacion())).rejects.toBeInstanceOf(DatabaseError);
    });
  });

  describe("recuperarTodasPorOferta", () => {
    test("deberia devolver solo las postulaciones de esa oferta", async () => {
      const otraOferta = new Oferta(
        "Diseñador UX/UI",
        "Buscamos diseñador UX/UI con portfolio",
        "Rosario, Santa Fe",
        empleador,
        new Date(2026, 10, 5),
      );
      await repositorioOferta.guardar(otraOferta);
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        oferta,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );
      await repositorioPostulacion.guardar(postulacion);
      const postulacionAOtraOferta = new Postulacion(
        "Juan",
        "Pérez",
        "juan.perez@gmail.com",
        "https://www.linkedin.com/in/juanperez",
        otraOferta,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );
      await repositorioPostulacion.guardar(postulacionAOtraOferta);

      const postulaciones = await repositorioPostulacion.recuperarTodasPorOferta(oferta);

      expect(postulaciones).toEqual([postulacion]);
    });

    test("deberia devolver las postulaciones de la oferta de la mas reciente a la mas antigua", async () => {
      const postulacionMasAntigua = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        oferta,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );
      await repositorioPostulacion.guardar(postulacionMasAntigua);
      const postulacionMasReciente = new Postulacion(
        "Juan",
        "Pérez",
        "juan.perez@gmail.com",
        "https://www.linkedin.com/in/juanperez",
        oferta,
        FECHA_POSTULACION_MAS_RECIENTE,
        FECHA_NACIMIENTO,
      );
      await repositorioPostulacion.guardar(postulacionMasReciente);

      const postulaciones = await repositorioPostulacion.recuperarTodasPorOferta(oferta);

      expect(postulaciones).toEqual([postulacionMasReciente, postulacionMasAntigua]);
    });
  });

  describe("recuperarPorId", () => {
    test("deberia devolver la postulacion con el id solicitado", async () => {
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        oferta,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );
      await repositorioPostulacion.guardar(postulacion);

      const recuperada = await repositorioPostulacion.recuperarPorId(postulacion.obtenerId());

      expect(recuperada).toEqual(postulacion);
    });

    test("deberia devolver la postulacion con la oferta a la que se postulo", async () => {
      const postulacion = new Postulacion(
        "Ana",
        "Gómez",
        "ana.gomez@gmail.com",
        "https://www.linkedin.com/in/anagomez",
        oferta,
        FECHA_POSTULACION,
        FECHA_NACIMIENTO,
      );
      await repositorioPostulacion.guardar(postulacion);

      const recuperada = await repositorioPostulacion.recuperarPorId(postulacion.obtenerId());

      expect(recuperada?.obtenerOferta()).toEqual(oferta);
    });
  });

  test("deberia devolver null si la postulacion no existe", async () => {
    const recuperada = await repositorioPostulacion.recuperarPorId(0);

    expect(recuperada).toBeNull();
  });
});
