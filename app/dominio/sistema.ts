import Oferta from "./oferta";
import Empleador from "./empleador";
import Facturacion from "./facturacion";
import Postulacion from "./postulacion";
import EstadoDeOferta from "./estado-de-oferta";
import PostulacionesDeOferta from "./postulaciones-de-oferta";
import { IRepositorioOferta } from "./puerto-repositorio-oferta";
import { IRepositorioPostulacion } from "./puerto-repositorio-postulacion";
import { IRepositorioEmpleador } from "./puerto-repositorio-empleador";
import { IProveedorDeFecha } from "./puerto-proveedor-de-fecha";
import OfertaYaCerradaError from "./oferta-ya-cerrada-error";
import OfertaNoEncontradaError from "./oferta-no-encontrada-error";
import PostulacionNoEncontradaError from "./postulacion-no-encontrada-error";
import DatosDePostulacionInvalidos from "./datos-de-postulacion-invalidos";
import EmpleadorYaExisteError from "./empleador-ya-existe-error";

export default class Sistema {
  private repositorioOferta: IRepositorioOferta;
  private repositorioPostulacion: IRepositorioPostulacion;
  private repositorioEmpleador: IRepositorioEmpleador;
  private proveedorDeFecha: IProveedorDeFecha;

  constructor(
    repositorioOferta: IRepositorioOferta,
    repositorioPostulacion: IRepositorioPostulacion,
    repositorioEmpleador: IRepositorioEmpleador,
    proveedorDeFecha: IProveedorDeFecha,
  ) {
    this.repositorioOferta = repositorioOferta;
    this.repositorioPostulacion = repositorioPostulacion;
    this.repositorioEmpleador = repositorioEmpleador;
    this.proveedorDeFecha = proveedorDeFecha;
  }

  public async publicarOferta(
    empleador: Empleador,
    titulo: string,
    descripcion: string,
    ubicacion: string,
    edadMaxima?: number,
    remuneracion?: number,
  ): Promise<Oferta> {
    const cantidadDeOfertas = await this.repositorioOferta.contarPorEmpleadorYEstado(empleador, EstadoDeOferta.ABIERTA);

    empleador.validarPuedePublicarOferta(cantidadDeOfertas);

    const ofertaPublicada = Oferta.crear(
      titulo,
      descripcion,
      ubicacion,
      empleador,
      this.proveedorDeFecha.hoy(),
      edadMaxima,
      remuneracion,
    );

    await this.repositorioOferta.guardar(ofertaPublicada);

    return ofertaPublicada;
  }

  public async obtenerDetalleOferta(idOferta: number): Promise<Oferta> {
    if (!Oferta.esIdValido(idOferta)) {
      throw new OfertaNoEncontradaError();
    }

    const oferta = await this.repositorioOferta.recuperarPorId(idOferta);
    if (oferta === null) {
      throw new OfertaNoEncontradaError();
    }

    return oferta;
  }

  private async obtenerOfertaDe(idOferta: number, empleador: Empleador): Promise<Oferta> {
    const oferta = await this.repositorioOferta.recuperarPorId(idOferta);

    if (oferta === null || !oferta.esDe(empleador)) {
      throw new OfertaNoEncontradaError();
    }

    return oferta;
  }

  public async cerrarOferta(idOferta: number, empleador: Empleador): Promise<void> {
    const oferta = await this.obtenerOfertaDe(idOferta, empleador);

    oferta.cerrar();

    await this.repositorioOferta.guardar(oferta);
  }

  public async listarOfertas(): Promise<Oferta[]> {
    return this.repositorioOferta.recuperarTodasPorEstado(EstadoDeOferta.ABIERTA);
  }

  public async listarOfertasDe(empleador: Empleador): Promise<Oferta[]> {
    return this.repositorioOferta.recuperarTodasPorEmpleador(empleador);
  }

  // FACTURACIÓN
  public async obtenerFacturacion(empleador: Empleador): Promise<Facturacion> {
    const cantidadDeOfertasActivas = await this.repositorioOferta.contarPorEmpleadorYEstado(
      empleador,
      EstadoDeOferta.ABIERTA,
    );
    return new Facturacion(empleador, cantidadDeOfertasActivas);
  }

  // POTULACIÓN
  public async postularse(
    idOferta: number,
    nombre: string,
    apellido: string,
    mail: string,
    cv: string,
    fechaNacimiento: string,
  ): Promise<Postulacion> {
    if (!Oferta.esIdValido(idOferta)) {
      throw new OfertaNoEncontradaError();
    }
    const oferta = await this.repositorioOferta.recuperarPorId(idOferta);
    if (!oferta) {
      throw new OfertaNoEncontradaError();
    }
    if (!oferta.estaAbierta()) {
      throw new OfertaYaCerradaError();
    }
    const fechaActual = this.proveedorDeFecha.hoy();
    const postulacion = new Postulacion(nombre, apellido, mail, cv, oferta, fechaActual, fechaNacimiento);

    const edadMaxima = oferta.obtenerEdadMaxima();

    if (edadMaxima !== undefined && postulacion.obtenerEdad(fechaActual) >= edadMaxima) {
      throw DatosDePostulacionInvalidos.edadMaximaSuperada(Postulacion.FECHA_NACIMIENTO);
    }

    const postulacionesDeOferta = new PostulacionesDeOferta(
      oferta,
      await this.repositorioPostulacion.recuperarTodasPorOferta(oferta),
    );
    postulacionesDeOferta.agregar(postulacion);
    await this.repositorioPostulacion.guardar(postulacion);
    return postulacion;
  }

  public async listarPostulantesDe(idOferta: number, empleador: Empleador): Promise<PostulacionesDeOferta> {
    const oferta = await this.repositorioOferta.recuperarPorId(idOferta);
    if (!oferta || !oferta.esDe(empleador)) {
      throw new OfertaNoEncontradaError();
    }

    const postulaciones = await this.repositorioPostulacion.recuperarTodasPorOferta(oferta);

    return new PostulacionesDeOferta(oferta, postulaciones);
  }

  public async obtenerDetallePostulacion(
    idOferta: number,
    idPostulacion: number,
    empleador: Empleador,
  ): Promise<Postulacion> {
    const oferta = await this.repositorioOferta.recuperarPorId(idOferta);
    if (!oferta || !oferta.esDe(empleador)) {
      throw new PostulacionNoEncontradaError();
    }

    const postulacion = await this.repositorioPostulacion.recuperarPorId(idPostulacion);
    if (!postulacion || !postulacion.esDeLaOferta(oferta)) {
      throw new PostulacionNoEncontradaError();
    }

    return postulacion;
  }

  // EMPLEADOR
  public async registrar(
    nombre: string,
    apellido: string,
    email: string,
    contrasena: string,
    suscripcion: string,
    fechaNacimiento?: string,
    confirmacion?: string,
  ): Promise<Empleador> {
    const empleador = await Empleador.registrar(
      nombre,
      apellido,
      email,
      contrasena,
      suscripcion,
      fechaNacimiento,
      confirmacion,
    );
    const existente = await this.repositorioEmpleador.recuperarPorEmail(empleador.obtenerEmail());
    if (existente) {
      throw new EmpleadorYaExisteError(empleador.obtenerEmail());
    }

    await this.repositorioEmpleador.guardar(empleador);
    return empleador;
  }

  // Devuelve null tanto si el empleador no existe como si la contraseña es incorrecta,
  // para no revelar qué emails están registrados
  public async autenticar(email: string, contrasena: string): Promise<Empleador | null> {
    const empleador = await this.repositorioEmpleador.recuperarPorEmail(Empleador.normalizarEmail(email));
    if (!empleador) {
      return null;
    }
    return (await empleador.verificarContrasena(contrasena)) ? empleador : null;
  }

  public async obtenerPorId(id: number): Promise<Empleador | null> {
    return this.repositorioEmpleador.recuperarPorId(id);
  }
}
