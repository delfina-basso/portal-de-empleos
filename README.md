# Portal de empleos

Aplicación web desarrollada en equipo para la materia Ingeniería de Software de la Universidad Nacional de Tres de Febrero (UNTREF). El portal permite a empleadores publicar ofertas laborales y a aspirantes consultar las ofertas y postularse.

## Funcionalidades

- Registro e inicio de sesión de empleadores.
- Publicación, consulta y cierre de ofertas laborales.
- Listado y detalle de ofertas disponibles para aspirantes.
- Postulación a ofertas y consulta de postulaciones por parte del empleador que publicó la oferta.

## Tecnologías y arquitectura

La aplicación está desarrollada en **TypeScript** sobre **Node.js**. Utiliza **PostgreSQL** para la persistencia, **Flyway** para las migraciones y **Docker Compose** para levantar las bases de datos de desarrollo y pruebas.

El proyecto sigue una **arquitectura hexagonal**. Las reglas de negocio se mantienen en el dominio, los puertos definen los contratos y los adaptadores conectan la aplicación con la interfaz web y PostgreSQL.

El equipo trabajó con **Scrum** y **TDD**. Se usaron **Jest** para las pruebas automatizadas de código y **Cucumber** con **Playwright** para las pruebas de aceptación. El flujo de integración y despliegue se organizó en GitLab con entornos de prueba y producción en Render durante el proyecto.
