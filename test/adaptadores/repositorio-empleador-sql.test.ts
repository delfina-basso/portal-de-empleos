import { HASH_BCRYPT_DE_PRUEBA } from "../datos-de-prueba";
import Empleador from "../../app/dominio/empleador";
import Suscripcion from "../../app/dominio/suscripcion";
import { describe, expect, test } from "@jest/globals";
import { DatabaseError } from "pg";
import RepositorioEmpleadorSql from "../../app/adaptadores/repositorio-empleador-sql";
import RepositorioOfertaSql from "../../app/adaptadores/repositorio-oferta-sql";
import RepositorioPostulacionSql from "../../app/adaptadores/repositorio-postulacion-sql";
import pool from "../../app/adaptadores/pool";

describe("RepositorioEmpleador", () => {
  const repositorioEmpleador = new RepositorioEmpleadorSql();

  // Se borran en este orden por las claves foráneas
  beforeEach(async () => {
    await new RepositorioPostulacionSql(new RepositorioOfertaSql()).eliminarTodos();
    await new RepositorioOfertaSql().eliminarTodos();
    await repositorioEmpleador.eliminarTodos();
  });

  afterAll((done) => {
    pool.end();
    done();
  });

  describe("guardar", () => {
    test("deberia persistir un empleador en sql y asignarle un id", async () => {
      const empleador: Empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.GRATUITA,
      );
      await repositorioEmpleador.guardar(empleador);
      expect(empleador.obtenerId()).toBeGreaterThan(0);
    });

    test("deberia fallar con el error de la base si ya existe un empleador con el mismo email", async () => {
      await repositorioEmpleador.guardar(
        new Empleador("Juana", "Lopez", "juana@example.com", HASH_BCRYPT_DE_PRUEBA, Suscripcion.GRATUITA),
      );

      await expect(
        repositorioEmpleador.guardar(
          new Empleador("Otra", "Persona", "juana@example.com", HASH_BCRYPT_DE_PRUEBA, Suscripcion.GRATUITA),
        ),
      ).rejects.toBeInstanceOf(DatabaseError);
    });

    test("deberia persistir la suscripcion del empleador", async () => {
      const empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@organizacion.ong",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.ONG,
      );
      await repositorioEmpleador.guardar(empleador);

      const resultado = await repositorioEmpleador.recuperarPorEmail("juana@organizacion.ong");

      expect(resultado).not.toBeNull();
      expect(resultado!.obtenerSuscripcion()).toEqual(Suscripcion.ONG);
    });

    test("deberia persistir la fecha de nacimiento del empleador", async () => {
      const empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.GRATUITA,
        0,
        "2000-01-01",
      );
      await repositorioEmpleador.guardar(empleador);

      const recuperado = await repositorioEmpleador.recuperarPorId(empleador.obtenerId());

      expect(recuperado).not.toBeNull();
      expect(recuperado?.obtenerFechaNacimiento()).toEqual(new Date(2000, 0, 1));
    });
  });

  describe("recuperarPorEmail", () => {
    test("deberia devolver el empleador almacenado con ese email", async () => {
      const empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.GRATUITA,
      );
      await repositorioEmpleador.guardar(empleador);

      const resultado = await repositorioEmpleador.recuperarPorEmail("juana@example.com");

      expect(resultado).not.toBeNull();
      expect(resultado!.obtenerId()).toEqual(empleador.obtenerId());
      expect(resultado!.obtenerNombre()).toEqual("Juana");
      expect(resultado!.obtenerApellido()).toEqual("Lopez");
      expect(resultado!.obtenerHashContrasena()).toEqual(HASH_BCRYPT_DE_PRUEBA);
    });

    test("deberia devolver null si no existe un empleador con ese email", async () => {
      expect(await repositorioEmpleador.recuperarPorEmail("nadie@example.com")).toBeNull();
    });
  });

  describe("recuperarPorId", () => {
    test("deberia devolver el empleador almacenado con ese id", async () => {
      const empleador = new Empleador(
        "Juana",
        "Lopez",
        "juana@example.com",
        HASH_BCRYPT_DE_PRUEBA,
        Suscripcion.GRATUITA,
      );
      await repositorioEmpleador.guardar(empleador);

      const resultado = await repositorioEmpleador.recuperarPorId(empleador.obtenerId());

      expect(resultado?.obtenerEmail()).toEqual("juana@example.com");
    });

    test("deberia devolver null si no existe un empleador con ese id", async () => {
      expect(await repositorioEmpleador.recuperarPorId(999999)).toBeNull();
    });
  });

  // Se inserta sin pasar por Empleador para verificar que la base también exige la contraseña hasheada
  describe("tabla empleadores", () => {
    test("deberia rechazar una contraseña que no esta hasheada con bcrypt", async () => {
      await expect(
        pool.query(
          "INSERT INTO empleadores (nombre, apellido, email, hash_contrasena, suscripcion) VALUES ($1, $2, $3, $4, $5)",
          ["Juana", "Lopez", "juana@example.com", "Secreta123", Suscripcion.GRATUITA],
        ),
      ).rejects.toThrow("hash_contrasena_bcrypt");
    });
  });
});
