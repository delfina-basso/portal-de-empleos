import Empleador from "../dominio/empleador";
import pool from "./pool";
import { IRepositorioEmpleador } from "../dominio/puerto-repositorio-empleador";

// Fila de la tabla empleadores
interface FilaEmpleador {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  hash_contrasena: string;
  suscripcion: string;
  fecha_nacimiento: string | null;
}

const COLUMNAS = "id, nombre, apellido, email, hash_contrasena, suscripcion, fecha_nacimiento::text";

export default class RepositorioEmpleadorSql implements IRepositorioEmpleador {
  public async guardar(empleador: Empleador): Promise<void> {
    const resultado = await pool.query<Pick<FilaEmpleador, "id">>(
      "INSERT INTO empleadores (nombre, apellido, email, hash_contrasena, suscripcion, fecha_nacimiento) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [
        empleador.obtenerNombre(),
        empleador.obtenerApellido(),
        empleador.obtenerEmail(),
        empleador.obtenerHashContrasena(),
        empleador.obtenerSuscripcion(),
        empleador.obtenerFechaNacimiento() ?? null,
      ],
    );
    empleador.cambiarId(resultado.rows[0].id);
  }

  public async eliminarTodos(): Promise<void> {
    await pool.query("DELETE FROM public.empleadores;");
  }

  public async recuperarPorEmail(email: string): Promise<Empleador | null> {
    const resultado = await pool.query<FilaEmpleador>(`SELECT ${COLUMNAS} FROM public.empleadores WHERE email = $1;`, [
      email,
    ]);
    return resultado.rows.length === 0 ? null : this.deserializarEmpleador(resultado.rows[0]);
  }

  public async recuperarPorId(id: number): Promise<Empleador | null> {
    const resultado = await pool.query<FilaEmpleador>(`SELECT ${COLUMNAS} FROM public.empleadores WHERE id = $1;`, [
      id,
    ]);
    return resultado.rows.length === 0 ? null : this.deserializarEmpleador(resultado.rows[0]);
  }

  private deserializarEmpleador(row: FilaEmpleador): Empleador {
    return new Empleador(
      row.nombre,
      row.apellido,
      row.email,
      row.hash_contrasena,
      row.suscripcion,
      row.id,
      row.fecha_nacimiento ?? undefined,
    );
  }
}
