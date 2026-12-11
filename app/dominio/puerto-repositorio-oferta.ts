import Empleador from "./empleador";
import Oferta from "./oferta";

export interface IRepositorioOferta {
  guardar(oferta: Oferta): Promise<void>;

  recuperarPorId(id: number): Promise<Oferta | null>;

  contarPorEmpleadorYEstado(empleador: Empleador, estado: string): Promise<number>;

  recuperarTodasPorEstado(estado: string): Promise<Oferta[]>;

  recuperarTodasPorEmpleador(empleador: Empleador): Promise<Oferta[]>;
}
