export default class FormatoDeFecha {
  private static readonly SEPARADOR = "-";
  private static readonly PRIMER_NUMERO_DE_DOS_DIGITOS = 10;
  private static readonly CERO_A_LA_IZQUIERDA = "0";
  private static readonly PRIMER_MES_EN_DATE = 1;

  public static formatear(fecha: Date): string {
    const mes = FormatoDeFecha.conDosDigitos(fecha.getMonth() + FormatoDeFecha.PRIMER_MES_EN_DATE);
    const dia = FormatoDeFecha.conDosDigitos(fecha.getDate());
    return fecha.getFullYear() + FormatoDeFecha.SEPARADOR + mes + FormatoDeFecha.SEPARADOR + dia;
  }

  private static conDosDigitos(numero: number): string {
    if (numero < FormatoDeFecha.PRIMER_NUMERO_DE_DOS_DIGITOS) {
      return FormatoDeFecha.CERO_A_LA_IZQUIERDA + numero;
    }
    return String(numero);
  }
}
