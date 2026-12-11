import Oferta from "./oferta";
import Postulacion from "./postulacion";

export interface IRepositorioPostulacion {
  guardar(postulacion: Postulacion): Promise<void>;

  recuperarTodasPorOferta(oferta: Oferta): Promise<Postulacion[]>;

  recuperarPorId(idPostulacion: number): Promise<Postulacion | null>;
}
