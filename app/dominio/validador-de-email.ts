export default class ValidadorDeEmail {
  private static readonly LARGO_MAXIMO = 254;
  private static readonly FORMATO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  public static normalizar(email: string): string {
    return email.trim().toLowerCase();
  }

  public static esValido(email: string): boolean {
    return email.length <= ValidadorDeEmail.LARGO_MAXIMO && ValidadorDeEmail.FORMATO.test(email);
  }
}
