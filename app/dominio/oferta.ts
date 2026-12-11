import DatosDeOfertaInvalidos from "./datos-de-oferta-invalidos";
import Empleador from "./empleador";
import EstadoDeOferta from "./estado-de-oferta";
import OfertaYaCerradaError from "./oferta-ya-cerrada-error";

export default class Oferta {
  static readonly TITULO = "título";
  static readonly DESCRIPCION = "descripción";
  static readonly UBICACION = "ubicación";
  static readonly EDAD_MAXIMA = "edad máxima";
  static readonly REMUNERACION = "remuneración";

  private static readonly LARGO_MAXIMO_TITULO = 50;
  private static readonly EDAD_MAXIMA_MINIMA = 18;
  private static readonly ID_SIN_ASIGNAR = 0;

  private titulo: string;
  private descripcion: string;
  private ubicacion: string;
  private empleador: Empleador;
  private fechaPublicacion: Date;
  private id: number;
  private estado: string;
  private edadMaxima?: number;
  private remuneracion?: number;

  constructor(
    titulo: string,
    descripcion: string,
    ubicacion: string,
    empleador: Empleador,
    fechaPublicacion: Date,
    id: number = Oferta.ID_SIN_ASIGNAR,
    estado: string = EstadoDeOferta.ABIERTA,
    edadMaxima?: number,
    remuneracion?: number,
  ) {
    this.titulo = Oferta.validarTitulo(titulo);
    this.descripcion = Oferta.validarObligatorio(descripcion, Oferta.DESCRIPCION);
    this.ubicacion = Oferta.validarObligatorio(ubicacion, Oferta.UBICACION);
    this.empleador = empleador;
    this.fechaPublicacion = fechaPublicacion;
    this.id = id;
    this.estado = estado;
    this.edadMaxima = Oferta.validarEdadMaxima(edadMaxima);
    this.remuneracion = Oferta.validarRemuneracion(remuneracion);
  }

  public static crear(
    titulo: string,
    descripcion: string,
    ubicacion: string,
    empleador: Empleador,
    fechaPublicacion: Date,
    edadMaxima?: number,
    remuneracion?: number,
  ): Oferta {
    return new Oferta(
      titulo,
      descripcion,
      ubicacion,
      empleador,
      fechaPublicacion,
      Oferta.ID_SIN_ASIGNAR,
      EstadoDeOferta.ABIERTA,
      edadMaxima,
      remuneracion,
    );
  }

  public static esIdValido(id: number): boolean {
    return Number.isInteger(id) && id > Oferta.ID_SIN_ASIGNAR;
  }

  public obtenerFechaPublicacion(): Date {
    return this.fechaPublicacion;
  }

  public obtenerTitulo(): string {
    return this.titulo;
  }

  public obtenerDescripcion(): string {
    return this.descripcion;
  }

  public obtenerUbicacion(): string {
    return this.ubicacion;
  }

  public obtenerEmpleador(): Empleador {
    return this.empleador;
  }

  public obtenerId(): number {
    return this.id;
  }

  public obtenerEstado(): string {
    return this.estado;
  }

  public obtenerEdadMaxima(): number | undefined {
    return this.edadMaxima;
  }

  public obtenerRemuneracion(): number | undefined {
    return this.remuneracion;
  }

  public cerrar(): void {
    if (!this.estaAbierta()) {
      throw new OfertaYaCerradaError();
    }

    this.estado = EstadoDeOferta.CERRADA;
  }

  public estaAbierta(): boolean {
    return this.estado === EstadoDeOferta.ABIERTA;
  }

  public esDe(empleador: Empleador): boolean {
    return this.empleador.obtenerId() === empleador.obtenerId();
  }

  public puedeCerrar(empleador?: Empleador): boolean {
    return empleador !== undefined && this.estaAbierta() && this.esDe(empleador);
  }

  public cambiarId(id: number): void {
    this.id = id;
  }

  private static validarTitulo(titulo: string): string {
    const normalizado = Oferta.validarObligatorio(titulo, Oferta.TITULO);

    if (normalizado.length > Oferta.LARGO_MAXIMO_TITULO) {
      throw DatosDeOfertaInvalidos.largoMaximoExcedido(Oferta.TITULO, Oferta.LARGO_MAXIMO_TITULO);
    }

    return normalizado;
  }

  private static validarEdadMaxima(edadMaxima?: number): number | undefined {
    if (edadMaxima === undefined) {
      return undefined;
    }

    if (!Number.isInteger(edadMaxima)) {
      throw DatosDeOfertaInvalidos.valorNoEntero(Oferta.EDAD_MAXIMA);
    }

    if (edadMaxima < Oferta.EDAD_MAXIMA_MINIMA) {
      throw DatosDeOfertaInvalidos.edadMaximaMenorAlMinimo(Oferta.EDAD_MAXIMA, Oferta.EDAD_MAXIMA_MINIMA);
    }

    return edadMaxima;
  }

  private static validarObligatorio(valor: string, campo: string): string {
    const normalizado = valor.trim();

    if (normalizado === "") {
      throw DatosDeOfertaInvalidos.campoObligatorio(campo);
    }

    return normalizado;
  }

  private static validarRemuneracion(remuneracion?: number): number | undefined {
    if (remuneracion === undefined) {
      return undefined;
    }

    if (!Number.isInteger(remuneracion) || remuneracion < 0) {
      throw DatosDeOfertaInvalidos.remuneracionInvalida(Oferta.REMUNERACION);
    }

    return remuneracion;
  }
}
