export default class EmpleadorYaExisteError extends Error {
  constructor(email: string) {
    super(`Ya existe un empleador registrado con el email ${email}`);
  }
}
