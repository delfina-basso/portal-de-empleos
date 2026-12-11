export default class OfertaYaCerradaError extends Error {
  constructor() {
    super("Esta oferta está cerrada y ya no recibe postulaciones.");
  }
}
