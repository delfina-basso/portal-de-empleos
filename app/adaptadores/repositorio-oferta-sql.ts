import Oferta from "../dominio/oferta";
import Empleador from "../dominio/empleador";
import pool from "./pool";
import { IRepositorioOferta } from "../dominio/puerto-repositorio-oferta";

interface FilaOferta {
  id: number;
  titulo: string;
  descripcion: string;
  ubicacion: string;
  id_empleador: number;
  fecha_publicacion: Date;
  estado: string;
  edad_maxima: number | null;
  remuneracion: string | null;
  empleador_nombre: string;
  empleador_apellido: string;
  empleador_email: string;
  empleador_hash_contrasena: string;
  empleador_suscripcion: string;
  empleador_fecha_nacimiento: string | null;
}

const SELECT_OFERTAS = `SELECT o.id, o.titulo, o.descripcion, o.ubicacion, o.id_empleador, o.fecha_publicacion, o.estado, o.edad_maxima, o.remuneracion,
  e.nombre AS empleador_nombre, e.apellido AS empleador_apellido, e.email AS empleador_email,
  e.hash_contrasena AS empleador_hash_contrasena, e.suscripcion AS empleador_suscripcion,
  e.fecha_nacimiento::text AS empleador_fecha_nacimiento
  FROM public.ofertas o JOIN public.empleadores e ON e.id = o.id_empleador`;

const ID_MAXIMO_DE_LA_COLUMNA = 2147483647;

export default class RepositorioOfertaSql implements IRepositorioOferta {
  public async guardar(oferta: Oferta): Promise<void> {
    const id = oferta.obtenerId();
    if (Oferta.esIdValido(id)) {
      await pool.query("UPDATE public.ofertas SET estado = $1 WHERE id = $2;", [oferta.obtenerEstado(), id]);

      return;
    }

    const resultado = await pool.query<Pick<FilaOferta, "id">>(
      "INSERT INTO ofertas (titulo, descripcion, ubicacion, id_empleador, fecha_publicacion, estado, edad_maxima, remuneracion) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
      [
        oferta.obtenerTitulo(),
        oferta.obtenerDescripcion(),
        oferta.obtenerUbicacion(),
        oferta.obtenerEmpleador().obtenerId(),
        oferta.obtenerFechaPublicacion(),
        oferta.obtenerEstado(),
        oferta.obtenerEdadMaxima() ?? null,
        oferta.obtenerRemuneracion() ?? null,
      ],
    );

    oferta.cambiarId(resultado.rows[0].id);
  }

  public async recuperarPorId(id: number): Promise<Oferta | null> {
    if (id > ID_MAXIMO_DE_LA_COLUMNA) {
      return null;
    }

    const resultado = await pool.query<FilaOferta>(`${SELECT_OFERTAS} WHERE o.id = $1;`, [id]);

    const fila = resultado.rows[0];

    return fila ? this.crearOfertaDesdeFila(fila) : null;
  }

  public async recuperarTodasPorEstado(estado: string): Promise<Oferta[]> {
    const resultado = await pool.query<FilaOferta>(
      `${SELECT_OFERTAS} WHERE o.estado = $1 ORDER BY o.fecha_publicacion DESC;`,
      [estado],
    );

    const ofertas: Oferta[] = [];

    for (const fila of resultado.rows) {
      ofertas.push(this.crearOfertaDesdeFila(fila));
    }

    return ofertas;
  }

  public async contarPorEmpleadorYEstado(empleador: Empleador, estado: string): Promise<number> {
    // Postgres devuelve COUNT como bigint, que el driver entrega como string
    const resultado = await pool.query<{ cantidad: string }>(
      "SELECT COUNT(*) AS cantidad FROM public.ofertas WHERE id_empleador = $1 AND estado = $2;",
      [empleador.obtenerId(), estado],
    );

    return Number(resultado.rows[0].cantidad);
  }

  public async recuperarTodasPorEmpleador(empleador: Empleador): Promise<Oferta[]> {
    const resultado = await pool.query<FilaOferta>(
      `${SELECT_OFERTAS} WHERE o.id_empleador = $1 ORDER BY o.fecha_publicacion DESC;`,
      [empleador.obtenerId()],
    );

    return resultado.rows.map((fila) => this.crearOfertaDesdeFila(fila));
  }

  public async eliminarTodos(): Promise<void> {
    await pool.query("DELETE FROM public.ofertas;");
  }

  private crearOfertaDesdeFila(fila: FilaOferta): Oferta {
    return new Oferta(
      fila.titulo,
      fila.descripcion,
      fila.ubicacion,
      this.crearEmpleadorDesdeFila(fila),
      fila.fecha_publicacion,
      fila.id,
      fila.estado,
      fila.edad_maxima ?? undefined,
      fila.remuneracion === null ? undefined : Number(fila.remuneracion),
    );
  }

  private crearEmpleadorDesdeFila(fila: FilaOferta): Empleador {
    return new Empleador(
      fila.empleador_nombre,
      fila.empleador_apellido,
      fila.empleador_email,
      fila.empleador_hash_contrasena,
      fila.empleador_suscripcion,
      fila.id_empleador,
      fila.empleador_fecha_nacimiento ?? undefined,
    );
  }
}
