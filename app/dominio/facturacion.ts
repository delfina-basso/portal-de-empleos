import Empleador from "./empleador";

export default class Facturacion {
  private empleador: Empleador;
  private cantidadDeOfertasActivas: number;

  constructor(empleador: Empleador, cantidadDeOfertasActivas: number) {
    this.empleador = empleador;
    this.cantidadDeOfertasActivas = cantidadDeOfertasActivas;
  }

  public obtenerTotalAdeudado(): number {
    return this.empleador.calcularTotalAdeudado(this.cantidadDeOfertasActivas);
  }

  public obtenerExplicacion(): string {
    return this.empleador.explicarTotalAdeudado(this.cantidadDeOfertasActivas);
  }
}
