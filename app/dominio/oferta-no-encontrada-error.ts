export default class OfertaNoEncontradaError extends Error {
  constructor() {
    super("Oferta no encontrada");
  }
}
