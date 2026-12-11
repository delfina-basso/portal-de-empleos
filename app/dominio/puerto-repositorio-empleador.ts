import Empleador from "./empleador";

export interface IRepositorioEmpleador {
  guardar(empleador: Empleador): Promise<void>;

  recuperarPorEmail(email: string): Promise<Empleador | null>;

  recuperarPorId(id: number): Promise<Empleador | null>;
}
