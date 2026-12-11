export default class LimiteDeOfertasAlcanzadoError extends Error {
  constructor() {
    super("Tu suscripción gratuita ya tiene una oferta activa.");
  }
}
