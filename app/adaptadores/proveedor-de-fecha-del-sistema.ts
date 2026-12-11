import { IProveedorDeFecha } from "../dominio/puerto-proveedor-de-fecha";

export default class ProveedorDeFechaDelSistema implements IProveedorDeFecha {
  public hoy(): Date {
    return new Date();
  }
}
