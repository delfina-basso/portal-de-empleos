import { MundoDeLaAplicacion } from "./mundo";

// Acciones en la interfaz que usan los steps de distintas features

export interface DatosDeRegistro {
  nombre: string;
  apellido: string;
  email: string;
  contraseña: string;
  confirmación: string;
  suscripción?: string;
  fechaDeNacimiento?: string;
}

// El registro exige la fecha de nacimiento: si el escenario no la indica, se usa la de un adulto
const FECHA_DE_NACIMIENTO_DE_UN_ADULTO = "2000-01-01";

// El empleador que se registra en el step "que inició sesión un empleador registrado"
export const EMPLEADOR_REGISTRADO = {
  nombre: "Marta",
  apellido: "Suarez",
  email: "marta@example.com",
  contraseña: "Secreta123",
};

export const registrarse = async (mundo: MundoDeLaAplicacion, datos: DatosDeRegistro) => {
  const pagina = mundo.pagina;
  await pagina.goto("/registro");
  await pagina.getByLabel("Nombre").fill(datos.nombre);
  await pagina.getByLabel("Apellido").fill(datos.apellido);
  await pagina.getByLabel("Email").fill(datos.email);
  // Sin exact también encontraría "Repetir contraseña"
  await pagina.getByLabel("Contraseña", { exact: true }).fill(datos.contraseña);
  await pagina.getByLabel("Repetir contraseña").fill(datos.confirmación);
  const fechaDeNacimiento = pagina.getByLabel("Fecha de nacimiento");
  await fechaDeNacimiento.fill(datos.fechaDeNacimiento ?? FECHA_DE_NACIMIENTO_DE_UN_ADULTO);
  // El navegador no envía el formulario con la fecha vacía: se le saca el required para probar que el servidor
  // también la rechaza
  if (datos.fechaDeNacimiento === "") {
    await fechaDeNacimiento.evaluate((campo) => campo.removeAttribute("required"));
  }
  if (datos.suscripción) {
    await pagina.getByLabel("Suscripción").selectOption({ label: datos.suscripción });
  }
  await mundo.presionar("Registrarse");
};
