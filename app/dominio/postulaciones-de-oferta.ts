import Oferta from "./oferta";
import Postulacion from "./postulacion";
import PostulacionDuplicadaError from "./postulacion-duplicada-error";

export default class PostulacionesDeOferta {
  private oferta: Oferta;
  private postulaciones: Postulacion[];

  constructor(oferta: Oferta, postulaciones: Postulacion[]) {
    this.oferta = oferta;
    this.postulaciones = postulaciones;
  }

  public obtenerOferta(): Oferta {
    return this.oferta;
  }

  public obtenerPostulaciones(): Postulacion[] {
    return this.postulaciones;
  }

  public agregar(postulacion: Postulacion): void {
    if (this.postulaciones.some((existente) => existente.obtenerMail() === postulacion.obtenerMail())) {
      throw new PostulacionDuplicadaError();
    }

    this.postulaciones.push(postulacion);
  }
}
