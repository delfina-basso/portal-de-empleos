export default class PostulacionDuplicadaError extends Error {
  constructor() {
    super("Ya te postulaste a esta oferta con este mail.");
  }
}
