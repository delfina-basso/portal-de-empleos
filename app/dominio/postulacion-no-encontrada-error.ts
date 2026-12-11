export default class PostulacionNoEncontradaError extends Error {
  constructor() {
    super("Postulación no encontrada");
  }
}
