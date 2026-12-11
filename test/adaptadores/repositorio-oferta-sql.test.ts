import { HASH_BCRYPT_DE_PRUEBA } from "../datos-de-prueba";
import Oferta from "../../app/dominio/oferta";
import Empleador from "../../app/dominio/empleador";
import EstadoDeOferta from "../../app/dominio/estado-de-oferta";
import Suscripcion from "../../app/dominio/suscripcion";
import { describe, expect, test } from "@jest/globals";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import pool from "../../app/adaptadores/pool";

const ID_EMPLEADOR_INEXISTENTE = 999999;
const ID_FUERA_DEL_RANGO_DE_LA_COLUMNA = 99999999999;
const FECHA_PUBLICACION = new Date(2026, 10, 1, 10, 30);
const EDAD_MAXIMA = 35;
const EMPLEADOR_INEXISTENTE = new Empleador(
  "Marta",
  "Diaz",
  "marta@example.com",
  HASH_BCRYPT_DE_PRUEBA,
  Suscripcion.GRATUITA,
  ID_EMPLEADOR_INEXISTENTE,
);

describe("RepositorioOferta", () => {
  const repositorioOferta = new RepositorioOfertaSql();
  const repositorioEmpleador = new RepositorioEmpleadorSql();
  let idEmpleador: number;
  let empleador: Empleador;

  // Se borran en este orden por las claves foráneas
  const eliminarDatos = async () => {
    await new RepositorioPostulacionSql(new RepositorioOfertaSql()).eliminarTodos();
    await repositorioOferta.eliminarTodos();
    await repositorioEmpleador.eliminarTodos();
  };

  beforeEach(async () => {
    await eliminarDatos();
    empleador = new Empleador("Juana", "Lopez", "juana@example.com", HASH_BCRYPT_DE_PRUEBA, Suscripcion.GRATUITA);
    await repositorioEmpleador.guardar(empleador);
    idEmpleador = empleador.obtenerId();
  });

  // Sin ofertas pendientes, otras suites pueden borrar empleadores sin violar la clave foránea
  afterAll(async () => {
    await eliminarDatos();
    await pool.end();
  });

  describe("guardar", () => {
    test("deberia persistir una oferta en sql y asignarle un id", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );

      await repositorioOferta.guardar(oferta);

      expect(oferta.obtenerId()).toBeGreaterThan(0);
    });

    test("deberia fallar si el empleador de la oferta no existe", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        EMPLEADOR_INEXISTENTE,
        FECHA_PUBLICACION,
      );

      await expect(repositorioOferta.guardar(oferta)).rejects.toThrow();
    });

    test("deberia persistir el cierre de una oferta ya guardada", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );
      await repositorioOferta.guardar(oferta);
      oferta.cerrar();

      await repositorioOferta.guardar(oferta);

      const recuperada = (await repositorioOferta.recuperarPorId(oferta.obtenerId())) as Oferta;

      expect(recuperada.obtenerEstado()).toEqual(EstadoDeOferta.CERRADA);
    });
  });

  describe("recuperarPorId", () => {
    test("deberia devolver la oferta con el empleador que la publico", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );
      await repositorioOferta.guardar(oferta);

      const ofertaRecuperada = await repositorioOferta.recuperarPorId(oferta.obtenerId());

      if (ofertaRecuperada === null) {
        throw new Error("Se esperaba recuperar la oferta guardada");
      }

      expect(ofertaRecuperada.obtenerEmpleador()).toEqual(empleador);
    });

    test("deberia devolver la oferta con el estado con el que se guardo", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );
      oferta.cerrar();
      await repositorioOferta.guardar(oferta);

      const recuperada = (await repositorioOferta.recuperarPorId(oferta.obtenerId())) as Oferta;

      expect(recuperada.obtenerEstado()).toEqual(EstadoDeOferta.CERRADA);
    });

    test("deberia guardar y recuperar la edad maxima de una oferta", async () => {
      const oferta = Oferta.crear(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
        EDAD_MAXIMA,
      );

      await repositorioOferta.guardar(oferta);

      const ofertaRecuperada = await repositorioOferta.recuperarPorId(oferta.obtenerId());

      if (ofertaRecuperada === null) {
        throw new Error("Se esperaba recuperar la oferta guardada");
      }

      expect(ofertaRecuperada.obtenerEdadMaxima()).toEqual(EDAD_MAXIMA);
    });

    test("deberia guardar y recuperar la remuneracion de una oferta", async () => {
      const remuneracion = 2000;

      const oferta = Oferta.crear(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
        undefined,
        remuneracion,
      );

      await repositorioOferta.guardar(oferta);

      const ofertaRecuperada = await repositorioOferta.recuperarPorId(oferta.obtenerId());

      if (ofertaRecuperada === null) {
        throw new Error("Se esperaba recuperar la oferta guardada");
      }

      expect(ofertaRecuperada.obtenerRemuneracion()).toEqual(remuneracion);
    });

    test("deberia recuperar una oferta sin remuneracion", async () => {
      const oferta = Oferta.crear(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );

      await repositorioOferta.guardar(oferta);

      const ofertaRecuperada = await repositorioOferta.recuperarPorId(oferta.obtenerId());

      if (ofertaRecuperada === null) {
        throw new Error("Se esperaba recuperar la oferta guardada");
      }

      expect(ofertaRecuperada.obtenerRemuneracion()).toBeUndefined();
    });

    test("deberia devolver null si la oferta no existe", async () => {
      const oferta = await repositorioOferta.recuperarPorId(999999);

      expect(oferta).toBeNull();
    });

    test("deberia devolver null si el id no entra en la columna de la tabla", async () => {
      const ofertaRecuperada = await repositorioOferta.recuperarPorId(ID_FUERA_DEL_RANGO_DE_LA_COLUMNA);

      expect(ofertaRecuperada).toBeNull();
    });
  });

  describe("recuperarTodasPorEstado", () => {
    test("deberia devolver solo las ofertas del estado establecido de la mas reciente a la mas antigua", async () => {
      const antigua = new Oferta("Analista QA", "Testing manual", "Rosario", empleador, new Date(2026, 10, 1));
      const reciente = new Oferta("Diseñador UX/UI", "Con portfolio", "Córdoba", empleador, new Date(2026, 10, 3));
      const cerrada = new Oferta("Desarrollador", "Con Python", "CABA", empleador, new Date(2026, 10, 2));
      cerrada.cerrar();

      await repositorioOferta.guardar(antigua);
      await repositorioOferta.guardar(reciente);
      await repositorioOferta.guardar(cerrada);

      const ofertas = await repositorioOferta.recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);

      expect(ofertas).toEqual([reciente, antigua]);
    });

    test("deberia devolver las ofertas guardadas", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );
      await repositorioOferta.guardar(oferta);

      const ofertas = await repositorioOferta.recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);

      expect(ofertas).toEqual([oferta]);
    });

    test("deberia devolver las ofertas con su fecha de publicacion", async () => {
      const oferta = new Oferta(
        "Desarrollador Backend Python",
        "Buscamos desarrollador con experiencia en Python",
        "CABA, Argentina",
        empleador,
        FECHA_PUBLICACION,
      );
      await repositorioOferta.guardar(oferta);

      const ofertas = await repositorioOferta.recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);

      expect(ofertas[0].obtenerFechaPublicacion()).toEqual(FECHA_PUBLICACION);
    });

    test("deberia devolver las ofertas de la mas reciente a la mas antigua", async () => {
      const ofertaAnterior = new Oferta(
        "Oferta anterior",
        "Descripción",
        "CABA, Argentina",
        empleador,
        new Date(2026, 9, 30),
      );
      const ofertaReciente = new Oferta(
        "Oferta reciente",
        "Descripción",
        "CABA, Argentina",
        empleador,
        new Date(2026, 9, 31),
      );

      await repositorioOferta.guardar(ofertaAnterior);
      await repositorioOferta.guardar(ofertaReciente);

      const ofertas = await repositorioOferta.recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);

      expect(ofertas[0].obtenerTitulo()).toEqual("Oferta reciente");
      expect(ofertas[1].obtenerTitulo()).toEqual("Oferta anterior");
    });
  });

  describe("contarPorEmpleadorYEstado", () => {
    test("deberia devolver la cantidad de ofertas del empleador que estan en ese estado", async () => {
      const otroEmpleador = new Empleador(
        "Marta",
        "Suarez",
        "marta@example.com",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.GRATUITA,
      );

      await repositorioEmpleador.guardar(otroEmpleador);

      await repositorioOferta.guardar(
        new Oferta("Abierta", "Descripción", "CABA, Argentina", empleador, FECHA_PUBLICACION),
      );

      await repositorioOferta.guardar(
        new Oferta(
          "Cerrada",
          "Descripción",
          "CABA, Argentina",
          empleador,
          FECHA_PUBLICACION,
          undefined,
          EstadoDeOferta.CERRADA,
        ),
      );

      await repositorioOferta.guardar(
        new Oferta("Abierta de otro", "Descripción", "CABA, Argentina", otroEmpleador, FECHA_PUBLICACION),
      );

      const cantidad = await repositorioOferta.contarPorEmpleadorYEstado(empleador, EstadoDeOferta.ABIERTA);

      expect(cantidad).toEqual(1);
    });
  });

  describe("recuperarTodasPorEmpleador", () => {
    test("deberia devolver todas las ofertas del empleador y ninguna de otro empleador", async () => {
      const otroEmpleador = new Empleador(
        "Pedro",
        "Gomez",
        "pedro@example.com",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.GRATUITA,
      );

      await repositorioEmpleador.guardar(otroEmpleador);

      await repositorioOferta.guardar(
        new Oferta("Oferta 1", "Descripción", "CABA, Argentina", empleador, FECHA_PUBLICACION),
      );

      await repositorioOferta.guardar(
        new Oferta("Oferta 2", "Descripción", "Rosario, Santa Fe", empleador, FECHA_PUBLICACION),
      );

      await repositorioOferta.guardar(
        new Oferta("Oferta de otro", "Descripción", "CABA, Argentina", otroEmpleador, FECHA_PUBLICACION),
      );

      const ofertas = await repositorioOferta.recuperarTodasPorEmpleador(empleador);

      expect(ofertas.map((oferta) => oferta.obtenerTitulo()).sort()).toEqual(["Oferta 1", "Oferta 2"]);
    });
  });

  // Se inserta sin pasar por Oferta, que ya rechaza estos datos, para verificar que la base también los rechaza
  describe("tabla ofertas", () => {
    test("deberia rechazar un titulo de mas de 50 caracteres", async () => {
      await expect(
        pool.query("INSERT INTO ofertas (titulo, descripcion, ubicacion, id_empleador) VALUES ($1, $2, $3, $4)", [
          "a".repeat(51),
          "Buscamos desarrollador con experiencia en Python",
          "CABA, Argentina",
          idEmpleador,
        ]),
      ).rejects.toThrow();
    });
  });
});
