import express from "express";
import { AddressInfo } from "net";
import path from "path";
import Sistema from "./dominio/sistema";
import RepositorioOfertaSql from "./adaptadores/repositorio-oferta-sql";
import RepositorioEmpleadorSql from "./adaptadores/repositorio-empleador-sql";
import RepositorioPostulacionSql from "./adaptadores/repositorio-postulacion-sql";
import ProveedorDeFechaDelSistema from "./adaptadores/proveedor-de-fecha-del-sistema";
import { configurarAutenticacion } from "./web/autenticacion";
import { logDeRequests } from "./web/log-de-requests";
import { crearControladorInicio } from "./controladores/controlador-inicio";
import { crearControladorAutenticacion } from "./controladores/controlador-autenticacion";
import { crearControladorOfertas } from "./controladores/controlador-ofertas";
import { crearControladorPostulaciones } from "./controladores/controlador-postulaciones";
import { crearControladorMisOfertas } from "./controladores/controlador-mis-ofertas";
import { crearControladorMiCuenta } from "./controladores/controlador-mi-cuenta";

const app = express();
const port = parseInt(process.env.PORT || "3000");

app.use(express.urlencoded({ extended: false }));
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "vistas"));

// Archivos de Bootstrap (CSS y JS) servidos desde node_modules. Se montan antes del log para no registrar
// cada request de estos archivos estáticos.
const directorioBootstrap = path.join(path.dirname(require.resolve("bootstrap/package.json")), "dist");
app.use("/vendor/bootstrap", express.static(directorioBootstrap));

app.use(logDeRequests);

const repositorioOferta = new RepositorioOfertaSql();
const repositorioPostulacion = new RepositorioPostulacionSql(repositorioOferta);
const repositorioEmpleador = new RepositorioEmpleadorSql();
const proveedorDeFechaSistema = new ProveedorDeFechaDelSistema();

const sistema = new Sistema(repositorioOferta, repositorioPostulacion, repositorioEmpleador, proveedorDeFechaSistema);

configurarAutenticacion(app, sistema);

app.use(crearControladorInicio());
app.use(crearControladorAutenticacion(sistema));
app.use("/ofertas", crearControladorOfertas(sistema));
app.use("/ofertas", crearControladorPostulaciones(sistema));
app.use("/mis-ofertas", crearControladorMisOfertas(sistema));
app.use("/mi-cuenta", crearControladorMiCuenta(sistema));

const server = app
  .listen(port, () => {
    console.log("El servidor está corriendo en el puerto: ", (server.address() as AddressInfo).port);
  })
  .on("error", (error) => {
    console.log("Error: ", error.message);
  });

export { port, server };
