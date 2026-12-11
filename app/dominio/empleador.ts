import bcrypt from "bcryptjs";
import DatosDeEmpleadorInvalidos from "./datos-de-empleador-invalidos";
import Suscripcion from "./suscripcion";
import LimiteDeOfertasAlcanzadoError from "./limite-de-ofertas-alcanzado-error";
import ValidadorDeEmail from "./validador-de-email";

export default class Empleador {
  private static readonly LARGO_MAXIMO_NOMBRE = 40;
  private static readonly LARGO_MINIMO_CONTRASENA = 8;
  private static readonly MAYUSCULA = /\p{Lu}/u;
  private static readonly MINUSCULA = /\p{Ll}/u;
  private static readonly NUMERO = /\p{Nd}/u;
  private static readonly COSTO_HASH = 10;
  private static readonly MAXIMO_OFERTAS_SUSCRIPCION_GRATUITA = 1;
  private static readonly DOMINIO_DE_ONG = /\.ong(\.|$)/;
  private static readonly EDAD_MINIMA_REGISTRO = 18;
  private static readonly EDAD_MAXIMA_REGISTRO = 120;
  private static readonly COSTO_SUSCRIPCION_EMPRESARIAL = 20;
  private static readonly OFERTAS_INCLUIDAS_EN_LA_SUSCRIPCION = 10;
  private static readonly COSTO_DE_CADA_OFERTA_ADICIONAL = 2;
  private nombre: string;
  private apellido: string;
  private email: string;
  private hashContrasena: string;
  private suscripcion: string;
  private id: number;
  private fechaNacimiento: Date | undefined;

  constructor(
    nombre: string,
    apellido: string,
    email: string,
    hashContrasena: string,
    suscripcion: string,
    id: number = 0,
    fechaNacimiento?: string,
  ) {
    this.nombre = Empleador.validarNombre(nombre, "nombre");
    this.apellido = Empleador.validarNombre(apellido, "apellido");
    this.email = Empleador.validarEmail(email);
    if (!hashContrasena) {
      throw new DatosDeEmpleadorInvalidos("El empleador debe tener una contraseña");
    }
    this.hashContrasena = hashContrasena;
    this.suscripcion = Empleador.validarSuscripcion(suscripcion);
    Empleador.validarSuscripcionParaEmail(this.suscripcion, this.email);
    this.id = id;
    this.fechaNacimiento =
      fechaNacimiento === undefined ? undefined : Empleador.validarFechaNacimiento(fechaNacimiento);
  }

  public static async registrar(
    nombre: string,
    apellido: string,
    email: string,
    contrasena: string,
    suscripcion: string,
    fechaNacimiento?: string,
    confirmacion?: string,
  ): Promise<Empleador> {
    Empleador.validarContrasena(contrasena, confirmacion);
    Empleador.validarNombre(nombre, "nombre");
    Empleador.validarNombre(apellido, "apellido");
    Empleador.validarEmail(email);
    Empleador.validarSuscripcion(suscripcion);
    Empleador.validarSuscripcionParaEmail(suscripcion, Empleador.normalizarEmail(email));

    if (fechaNacimiento === undefined || fechaNacimiento === "") {
      throw new DatosDeEmpleadorInvalidos("La fecha de nacimiento es obligatoria");
    }
    const fechaValidada = Empleador.validarFechaNacimiento(fechaNacimiento);
    Empleador.validarEdad(fechaValidada);

    const hashContrasena = await bcrypt.hash(contrasena, Empleador.COSTO_HASH);
    return new Empleador(nombre, apellido, email, hashContrasena, suscripcion, 0, fechaNacimiento);
  }

  public async verificarContrasena(contrasena: string): Promise<boolean> {
    return bcrypt.compare(contrasena, this.hashContrasena);
  }

  public static normalizarEmail(email: string): string {
    return ValidadorDeEmail.normalizar(email);
  }

  public obtenerNombre(): string {
    return this.nombre;
  }

  public obtenerApellido(): string {
    return this.apellido;
  }

  public obtenerEmail(): string {
    return this.email;
  }

  public obtenerHashContrasena(): string {
    return this.hashContrasena;
  }

  public obtenerSuscripcion(): string {
    return this.suscripcion;
  }

  public obtenerFechaNacimiento(): Date | undefined {
    return this.fechaNacimiento;
  }

  private static validarFechaNacimiento(fechaNacimiento: string): Date {
    const MENSAJE_FECHA_INVALIDA = "Fecha inválida";
    const PRIMER_MES = 1;
    const ULTIMO_MES = 12;
    const PRIMER_DIA = 1;
    const ULTIMO_DIA_DEL_MES_ANTERIOR = 0;
    const AJUSTE_MES_JAVASCRIPT = 1;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)) {
      throw new DatosDeEmpleadorInvalidos(MENSAJE_FECHA_INVALIDA);
    }

    const [anio, mes, dia] = fechaNacimiento.split("-").map(Number);
    const diasDelMes = new Date(anio, mes, ULTIMO_DIA_DEL_MES_ANTERIOR).getDate();

    if (mes < PRIMER_MES || mes > ULTIMO_MES || dia < PRIMER_DIA || dia > diasDelMes) {
      throw new DatosDeEmpleadorInvalidos(MENSAJE_FECHA_INVALIDA);
    }

    const nacimiento = new Date(anio, mes - AJUSTE_MES_JAVASCRIPT, dia);
    const hoy = new Date();

    if (nacimiento > hoy) {
      throw new DatosDeEmpleadorInvalidos(MENSAJE_FECHA_INVALIDA);
    }

    return nacimiento;
  }

  private static validarEdad(fechaNacimiento: Date): void {
    const hoy = new Date();
    const mesDeNacimiento = fechaNacimiento.getMonth();
    const mesActual = hoy.getMonth();
    let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();

    if (mesActual < mesDeNacimiento || (mesActual === mesDeNacimiento && hoy.getDate() < fechaNacimiento.getDate())) {
      edad -= 1;
    }

    if (edad < Empleador.EDAD_MINIMA_REGISTRO) {
      throw new DatosDeEmpleadorInvalidos("Debes ser mayor de edad para registrarte");
    }

    if (edad > Empleador.EDAD_MAXIMA_REGISTRO) {
      throw new DatosDeEmpleadorInvalidos("Fecha inválida");
    }
  }

  public validarPuedePublicarOferta(cantidadDeOfertas: number): void {
    if (
      this.suscripcion === Suscripcion.GRATUITA &&
      cantidadDeOfertas >= Empleador.MAXIMO_OFERTAS_SUSCRIPCION_GRATUITA
    ) {
      throw new LimiteDeOfertasAlcanzadoError();
    }
  }

  public calcularTotalAdeudado(cantidadDeOfertasActivas: number): number {
    if (this.suscripcion === Suscripcion.EMPRESARIAL) {
      const ofertasAdicionales = this.calcularOfertasAdicionales(cantidadDeOfertasActivas);
      return Empleador.COSTO_SUSCRIPCION_EMPRESARIAL + ofertasAdicionales * Empleador.COSTO_DE_CADA_OFERTA_ADICIONAL;
    }

    return 0;
  }

  public explicarTotalAdeudado(cantidadDeOfertasActivas: number): string {
    const SUSCRIPCION_SIN_COSTO = "Tenés una suscripción ";
    const total = this.calcularTotalAdeudado(cantidadDeOfertasActivas);

    if (this.suscripcion === Suscripcion.GRATUITA) {
      return SUSCRIPCION_SIN_COSTO + "gratuita, por eso el importe es cero.";
    }
    if (this.suscripcion === Suscripcion.ONG) {
      return SUSCRIPCION_SIN_COSTO + "ONG, por eso el importe es cero.";
    }

    const ofertasActivas =
      cantidadDeOfertasActivas === 0
        ? "sin ofertas activas"
        : cantidadDeOfertasActivas === 1
          ? "con 1 oferta activa"
          : `con ${cantidadDeOfertasActivas} ofertas activas`;
    const incluidas = Empleador.OFERTAS_INCLUIDAS_EN_LA_SUSCRIPCION;
    const ofertasAdicionales = this.calcularOfertasAdicionales(cantidadDeOfertasActivas);
    const inicio = `${SUSCRIPCION_SIN_COSTO}empresarial ${ofertasActivas}, por eso el importe es ${total} USD: `;

    if (ofertasAdicionales === 0) {
      return `${inicio}el costo de la suscripción, que incluye hasta ${incluidas} ofertas activas.`;
    }

    const costoAdicional = Empleador.COSTO_DE_CADA_OFERTA_ADICIONAL;
    const detalleDeAdicionales =
      ofertasAdicionales === 1
        ? `1 oferta activa adicional`
        : `cada una de las ${ofertasAdicionales} ofertas activas adicionales`;
    return `${inicio}${Empleador.COSTO_SUSCRIPCION_EMPRESARIAL} USD de la suscripción, que incluye hasta ${incluidas} ofertas activas, más ${costoAdicional} USD por ${detalleDeAdicionales}.`;
  }

  private calcularOfertasAdicionales(cantidadDeOfertasActivas: number): number {
    return Math.max(0, cantidadDeOfertasActivas - Empleador.OFERTAS_INCLUIDAS_EN_LA_SUSCRIPCION);
  }

  public obtenerId(): number {
    return this.id;
  }

  public cambiarId(id: number): void {
    this.id = id;
  }

  private static validarEmail(email: string): string {
    const normalizado = Empleador.normalizarEmail(email);
    if (!ValidadorDeEmail.esValido(normalizado)) {
      throw new DatosDeEmpleadorInvalidos("El email no es válido");
    }
    return normalizado;
  }

  private static validarSuscripcion(suscripcion: string): string {
    if (!Suscripcion.esValida(suscripcion)) {
      throw new DatosDeEmpleadorInvalidos("La suscripción no es válida");
    }
    return suscripcion;
  }

  private static validarSuscripcionParaEmail(suscripcion: string, email: string): void {
    if (suscripcion === Suscripcion.ONG && !Empleador.DOMINIO_DE_ONG.test(Empleador.dominioDeEmail(email))) {
      throw new DatosDeEmpleadorInvalidos("Suscripción inválida para su tipo de mail");
    }
  }

  private static dominioDeEmail(email: string): string {
    return email.substring(email.lastIndexOf("@") + 1);
  }

  private static validarContrasena(contrasena: string, confirmacion?: string) {
    if (contrasena.length < Empleador.LARGO_MINIMO_CONTRASENA) {
      throw new DatosDeEmpleadorInvalidos(
        `La contraseña debe tener al menos ${Empleador.LARGO_MINIMO_CONTRASENA} caracteres`,
      );
    }
    if (!Empleador.MAYUSCULA.test(contrasena)) {
      throw new DatosDeEmpleadorInvalidos("La contraseña debe contener al menos una mayúscula");
    }
    if (!Empleador.MINUSCULA.test(contrasena)) {
      throw new DatosDeEmpleadorInvalidos("La contraseña debe contener al menos una minúscula");
    }
    if (!Empleador.NUMERO.test(contrasena)) {
      throw new DatosDeEmpleadorInvalidos("La contraseña debe contener al menos un número");
    }
    if (confirmacion !== undefined && confirmacion !== contrasena) {
      throw new DatosDeEmpleadorInvalidos("Las contraseñas no coinciden");
    }
  }

  private static validarNombre(valor: string, campo: string): string {
    const normalizado = valor.trim();
    if (normalizado === "") {
      throw new DatosDeEmpleadorInvalidos(`El campo ${campo} es obligatorio`);
    }
    if (normalizado.length > Empleador.LARGO_MAXIMO_NOMBRE) {
      throw new DatosDeEmpleadorInvalidos(
        `El campo ${campo} no puede tener más de ${Empleador.LARGO_MAXIMO_NOMBRE} caracteres`,
      );
    }
    return normalizado;
  }
}
