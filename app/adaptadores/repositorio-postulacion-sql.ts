import Oferta from "../dominio/oferta";
import Postulacion from "../dominio/postulacion";
import pool from "./pool";
import { IRepositorioPostulacion } from "../dominio/puerto-repositorio-postulacion";
import { IRepositorioOferta } from "../dominio/puerto-repositorio-oferta";

interface FilaPostulacion {
  id: number;
  nombre: string;
  apellido: string;
  mail: string;
  cv: string;
  id_oferta: number;
  fecha_postulacion: Date;
  fecha_nacimiento: string;
}

const COLUMNAS = "id, nombre, apellido, mail, cv, id_oferta, fecha_postulacion, fecha_nacimiento::text";

export default class RepositorioPostulacionSql implements IRepositorioPostulacion {
  private repositorioOferta: IRepositorioOferta;

  constructor(repositorioOferta: IRepositorioOferta) {
    this.repositorioOferta = repositorioOferta;
  }

  public async guardar(postulacion: Postulacion): Promise<void> {
    const resultado = await pool.query<{ id: number }>(
      "INSERT INTO postulaciones (nombre, apellido, mail, cv, id_oferta, fecha_postulacion, fecha_nacimiento) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
      [
        postulacion.obtenerNombre(),
        postulacion.obtenerApellido(),
        postulacion.obtenerMail(),
        postulacion.obtenerCv(),
        postulacion.obtenerOferta().obtenerId(),
        postulacion.obtenerFechaPostulacion(),
        postulacion.obtenerFechaNacimiento(),
      ],
    );
    postulacion.cambiarId(resultado.rows[0].id);
  }

  public async recuperarTodasPorOferta(oferta: Oferta): Promise<Postulacion[]> {
    const resultado = await pool.query<FilaPostulacion>(
      `SELECT ${COLUMNAS} FROM public.postulaciones WHERE id_oferta = $1 ORDER BY fecha_postulacion DESC;`,
      [oferta.obtenerId()],
    );
    const postulaciones: Postulacion[] = [];
    for (const fila of resultado.rows) {
      postulaciones.push(this.crearPostulacionDesdeFila(fila, oferta));
    }
    return postulaciones;
  }

  public async recuperarPorId(idPostulacion: number): Promise<Postulacion | null> {
    const resultado = await pool.query<FilaPostulacion>(`SELECT ${COLUMNAS} FROM public.postulaciones WHERE id = $1;`, [
      idPostulacion,
    ]);
    const fila = resultado.rows[0];
    if (!fila) {
      return null;
    }
    const oferta = await this.repositorioOferta.recuperarPorId(fila.id_oferta);
    return oferta ? this.crearPostulacionDesdeFila(fila, oferta) : null;
  }

  public async eliminarTodos(): Promise<void> {
    await pool.query("DELETE FROM public.postulaciones;");
  }

  private crearPostulacionDesdeFila(fila: FilaPostulacion, oferta: Oferta): Postulacion {
    return new Postulacion(
      fila.nombre,
      fila.apellido,
      fila.mail,
      fila.cv,
      oferta,
      fila.fecha_postulacion,
      fila.fecha_nacimiento,
      fila.id,
    );
  }
}
