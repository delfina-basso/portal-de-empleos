export default class DatosDeOfertaInvalidos extends Error {
  private campo: string;

  constructor(mensaje: string, campo: string) {
    super(mensaje);
    this.campo = campo;
  }

  public static campoObligatorio(campo: string): DatosDeOfertaInvalidos {
    return new DatosDeOfertaInvalidos(`El campo ${campo} es obligatorio`, campo);
  }

  public static largoMaximoExcedido(campo: string, largoMaximo: number): DatosDeOfertaInvalidos {
    return new DatosDeOfertaInvalidos(`El ${campo} no puede tener más de ${largoMaximo} caracteres.`, campo);
  }

  public static valorMinimoNoAlcanzado(campo: string, valorMinimo: number): DatosDeOfertaInvalidos {
    return new DatosDeOfertaInvalidos(`El ${campo} no puede ser menor a ${valorMinimo}.`, campo);
  }

  public static edadMaximaMenorAlMinimo(campo: string, valorMinimo: number): DatosDeOfertaInvalidos {
    return new DatosDeOfertaInvalidos(`La ${campo} no puede ser menor a ${valorMinimo}.`, campo);
  }

  public static valorNoEntero(campo: string): DatosDeOfertaInvalidos {
    return new DatosDeOfertaInvalidos(`El ${campo} debe ser un número entero.`, campo);
  }

  public static remuneracionInvalida(campo: string): DatosDeOfertaInvalidos {
    return new DatosDeOfertaInvalidos("El monto debe ser un número entero, no negativo", campo);
  }

  public obtenerCampo(): string {
    return this.campo;
  }
}
