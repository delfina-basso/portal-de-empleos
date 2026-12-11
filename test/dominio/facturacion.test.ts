import Facturacion from "../../app/dominio/facturacion";
import Empleador from "../../app/dominio/empleador";
import Suscripcion from "../../app/dominio/suscripcion";

const OFERTAS_ACTIVAS = 11;
const TOTAL_CON_UNA_OFERTA_ADICIONAL = 22;

describe("Facturacion", () => {
  let empleador: Empleador;

  beforeEach(() => {
    empleador = new Empleador("Juana", "Lopez", "juana@example.com", "hash", Suscripcion.EMPRESARIAL);
  });

  test("deberia informar el total adeudado del empleador segun sus ofertas activas", () => {
    const facturacion = new Facturacion(empleador, OFERTAS_ACTIVAS);

    expect(facturacion.obtenerTotalAdeudado()).toEqual(TOTAL_CON_UNA_OFERTA_ADICIONAL);
  });

  test("deberia explicar de donde sale el total adeudado", () => {
    const facturacion = new Facturacion(empleador, OFERTAS_ACTIVAS);

    expect(facturacion.obtenerExplicacion()).toEqual(empleador.explicarTotalAdeudado(OFERTAS_ACTIVAS));
  });
});
