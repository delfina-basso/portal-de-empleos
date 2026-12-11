import DatosDePostulacionInvalidos from "./datos-de-postulacion-invalidos";
import Oferta from "./oferta";
import ValidadorDeEmail from "./validador-de-email";

export default class Postulacion {
  static readonly NOMBRE = "nombre";
  static readonly APELLIDO = "apellido";
  static readonly MAIL = "mail";
  static readonly CV = "CV";
  static readonly FECHA_NACIMIENTO = "fechaNacimiento";
  private static readonly ID_SIN_ASIGNAR = 0;
  private static readonly INICIO_DE_URL_DE_CV = /^https?:\/\//;
  private static readonly EDAD_MINIMA = 18;

  private id: number;
  private nombre: string;
  private apellido: string;
  private mail: string;
  private cv: string;
  private fechaNacimiento: Date;
  private oferta: Oferta;
  private fechaPostulacion: Date;

  constructor(
    nombre: string,
    apellido: string,
    mail: string,
    cv: string,
    oferta: Oferta,
    fechaPostulacion: Date,
    fechaNacimiento: string,
    id: number = Postulacion.ID_SIN_ASIGNAR,
  ) {
    this.id = id;
    this.nombre = Postulacion.validarObligatorio(nombre, Postulacion.NOMBRE);
    this.apellido = Postulacion.validarObligatorio(apellido, Postulacion.APELLIDO);
    this.mail = Postulacion.validarMail(mail);
    this.cv = Postulacion.validarCv(cv);
    this.fechaNacimiento = Postulacion.validarFechaNacimiento(fechaNacimiento);
    Postulacion.validarEdad(this.fechaNacimiento);
    this.oferta = oferta;
    this.fechaPostulacion = fechaPostulacion;
  }

  public static crear(
    nombre: string,
    apellido: string,
    mail: string,
    cv: string,
    oferta: Oferta,
    fechaPostulacion: Date,
    fechaNacimiento: string,
  ): Postulacion {
    return new Postulacion(nombre, apellido, mail, cv, oferta, fechaPostulacion, fechaNacimiento);
  }

  public obtenerNombre(): string {
    return this.nombre;
  }

  public obtenerApellido(): string {
    return this.apellido;
  }

  public obtenerMail(): string {
    return this.mail;
  }

  public obtenerCv(): string {
    return this.cv;
  }

  public obtenerOferta(): Oferta {
    return this.oferta;
  }

  public esDeLaOferta(oferta: Oferta): boolean {
    return this.oferta.obtenerId() === oferta.obtenerId();
  }

  public obtenerFechaPostulacion(): Date {
    return this.fechaPostulacion;
  }

  public obtenerFechaNacimiento(): Date {
    return this.fechaNacimiento;
  }

  public obtenerId(): number {
    return this.id;
  }

  public cambiarId(id: number): void {
    this.id = id;
  }

  private static validarMail(mail: string): string {
    const normalizado = ValidadorDeEmail.normalizar(Postulacion.validarObligatorio(mail, Postulacion.MAIL));
    if (!ValidadorDeEmail.esValido(normalizado)) {
      throw DatosDePostulacionInvalidos.mailInvalido(Postulacion.MAIL);
    }
    return normalizado;
  }

  private static validarCv(cv: string): string {
    const normalizado = Postulacion.validarObligatorio(cv, Postulacion.CV);
    if (!Postulacion.INICIO_DE_URL_DE_CV.test(normalizado) || !URL.canParse(normalizado)) {
      throw DatosDePostulacionInvalidos.cvInvalido(Postulacion.CV);
    }
    return normalizado;
  }

  private static validarObligatorio(valor: string, campo: string): string {
    const normalizado = valor.trim();
    if (normalizado === "") {
      throw DatosDePostulacionInvalidos.campoObligatorio(campo);
    }
    return normalizado;
  }

  // esto está basado en el validarFechaNacimiento del empleador
  private static validarFechaNacimiento(fechaNacimiento?: string | null | undefined): Date {
    if (fechaNacimiento === undefined || fechaNacimiento === null || fechaNacimiento.trim() === "") {
      throw DatosDePostulacionInvalidos.campoObligatorio(Postulacion.FECHA_NACIMIENTO);
    }

    const PRIMER_MES = 1;
    const ULTIMO_MES = 12;
    const PRIMER_DIA = 1;
    const ULTIMO_DIA_DEL_MES_ANTERIOR = 0;
    const AJUSTE_MES_JAVASCRIPT = 1;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)) {
      throw DatosDePostulacionInvalidos.fechaNacimientoInvalida(Postulacion.FECHA_NACIMIENTO);
    }

    const [anio, mes, dia] = fechaNacimiento.split("-").map(Number);
    const diasDelMes = new Date(anio, mes, ULTIMO_DIA_DEL_MES_ANTERIOR).getDate();

    if (mes < PRIMER_MES || mes > ULTIMO_MES || dia < PRIMER_DIA || dia > diasDelMes) {
      throw DatosDePostulacionInvalidos.fechaNacimientoInvalida(Postulacion.FECHA_NACIMIENTO);
    }

    const nacimiento = new Date(anio, mes - AJUSTE_MES_JAVASCRIPT, dia);
    const hoy = new Date();

    if (nacimiento > hoy) {
      throw DatosDePostulacionInvalidos.fechaNacimientoInvalida(Postulacion.FECHA_NACIMIENTO);
    }

    return nacimiento;
  }

  private static validarEdad(fechaNacimiento: Date): void {
    if (Postulacion.calcularEdad(fechaNacimiento, new Date()) < Postulacion.EDAD_MINIMA) {
      throw DatosDePostulacionInvalidos.edadMenorAlMinimo(Postulacion.FECHA_NACIMIENTO);
    }
  }

  public obtenerEdad(fechaReferencia: Date): number {
    return Postulacion.calcularEdad(this.fechaNacimiento, fechaReferencia);
  }

  private static calcularEdad(fechaNacimiento: Date, fechaReferencia: Date): number {
    const mesDeNacimiento = fechaNacimiento.getMonth();
    const mesDeReferencia = fechaReferencia.getMonth();
    const todaviaNoCumplio =
      mesDeReferencia < mesDeNacimiento ||
      (mesDeReferencia === mesDeNacimiento && fechaReferencia.getDate() < fechaNacimiento.getDate());

    const edad = fechaReferencia.getFullYear() - fechaNacimiento.getFullYear();

    return todaviaNoCumplio ? edad - 1 : edad;
  }
}
