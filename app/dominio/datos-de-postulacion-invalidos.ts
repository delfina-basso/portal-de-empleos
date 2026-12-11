export default class DatosDePostulacionInvalidos extends Error {
  private campo: string;

  constructor(mensaje: string, campo: string) {
    super(mensaje);
    this.campo = campo;
  }

  public static campoObligatorio(campo: string): DatosDePostulacionInvalidos {
    return new DatosDePostulacionInvalidos(`El campo ${campo} es obligatorio`, campo);
  }

  public static mailInvalido(campo: string): DatosDePostulacionInvalidos {
    return new DatosDePostulacionInvalidos("El mail no es válido", campo);
  }

  public static cvInvalido(campo: string): DatosDePostulacionInvalidos {
    return new DatosDePostulacionInvalidos("El CV debe ser una URL válida que empiece con http:// o https://", campo);
  }

  public static fechaNacimientoInvalida(campo: string): DatosDePostulacionInvalidos {
    return new DatosDePostulacionInvalidos("La fecha de nacimiento no es válida", campo);
  }

  public static edadMenorAlMinimo(campo: string): DatosDePostulacionInvalidos {
    return new DatosDePostulacionInvalidos("Debes tener al menos 18 años para postularte", campo);
  }

  public static edadMaximaSuperada(campo: string): DatosDePostulacionInvalidos {
    return new DatosDePostulacionInvalidos("Su edad es superior al límite máximo", campo);
  }

  public obtenerCampo(): string {
    return this.campo;
  }
}
