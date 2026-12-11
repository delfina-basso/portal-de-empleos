export default class Suscripcion {
  static readonly GRATUITA = "GRATUITA";
  static readonly EMPRESARIAL = "EMPRESARIAL";
  static readonly ONG = "ONG";

  private static readonly SUSCRIPCIONES_VALIDAS: string[] = [
    Suscripcion.GRATUITA,
    Suscripcion.EMPRESARIAL,
    Suscripcion.ONG,
  ];

  static esValida(suscripcion: string): boolean {
    return Suscripcion.SUSCRIPCIONES_VALIDAS.includes(suscripcion);
  }
}
