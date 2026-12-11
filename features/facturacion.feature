# language: es
Característica: Facturación
  Como oferente
  Quiero poder ver los datos de facturación de mi cuenta
  Para saber cuánto adeudo

  Antecedentes:
    Dado que existe un empleador con nombre "Marta", apellido "Suarez", email "marta@example.com", contraseña "Secreta123", fecha de nacimiento "1990-05-14" y suscripción "Empresarial"

  Escenario: FAC-01 El oferente accede a los datos de facturación desde Mi Cuenta
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se le muestra la sección de facturación

  Escenario: FAC-02 El oferente con suscripción gratuita no adeuda nada
    Dado que existe un empleador con nombre "Lucia", apellido "Benitez", email "lucia@example.com", contraseña "Secreta123", fecha de nacimiento "1985-09-02" y suscripción "Gratuita"
    Y que inició sesión con email "lucia@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "0 USD"
    Y se muestra la explicación "Tenés una suscripción gratuita, por eso el importe es cero."

  Escenario: FAC-03 El oferente con suscripción ONG no adeuda nada
    Dado que existe un empleador con nombre "Lucia", apellido "Benitez", email "lucia@fundacion.ong.ar", contraseña "Secreta123", fecha de nacimiento "1985-09-02" y suscripción "ONG"
    Y que inició sesión con email "lucia@fundacion.ong.ar" y contraseña "Secreta123"
    Y "lucia@fundacion.ong.ar" tiene 5 ofertas activas
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "0 USD"
    Y se muestra la explicación "Tenés una suscripción ONG, por eso el importe es cero."

  Escenario: FAC-04 El oferente con suscripción empresarial sin ofertas activas adeuda el costo de la suscripción
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "20 USD"
    Y se muestra la explicación "Tenés una suscripción empresarial sin ofertas activas, por eso el importe es 20 USD: el costo de la suscripción, que incluye hasta 10 ofertas activas."

  Escenario: FAC-05 El oferente con suscripción empresarial y 10 ofertas activas adeuda solo el costo de la suscripción
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Y que "marta@example.com" tiene 10 ofertas activas
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "20 USD"
    Y se muestra la explicación "Tenés una suscripción empresarial con 10 ofertas activas, por eso el importe es 20 USD: el costo de la suscripción, que incluye hasta 10 ofertas activas."

  Escenario: FAC-06 El oferente con suscripción empresarial y una oferta activa adicional adeuda 2 USD más
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Y que "marta@example.com" tiene 11 ofertas activas
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "22 USD"
    Y se muestra la explicación "Tenés una suscripción empresarial con 11 ofertas activas, por eso el importe es 22 USD: 20 USD de la suscripción, que incluye hasta 10 ofertas activas, más 2 USD por 1 oferta activa adicional."

  Escenario: FAC-07 El oferente con suscripción empresarial adeuda 2 USD por cada oferta activa adicional
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Y que "marta@example.com" tiene 13 ofertas activas
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "26 USD"
    Y se muestra la explicación "Tenés una suscripción empresarial con 13 ofertas activas, por eso el importe es 26 USD: 20 USD de la suscripción, que incluye hasta 10 ofertas activas, más 2 USD por cada una de las 3 ofertas activas adicionales."

  Escenario: FAC-08 Las ofertas cerradas no cuentan como ofertas activas adicionales
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Y que "marta@example.com" tiene 12 ofertas publicadas, de las cuales 2 están cerradas
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el total adeudado "20 USD"
    Y se muestra la explicación "Tenés una suscripción empresarial con 10 ofertas activas, por eso el importe es 20 USD: el costo de la suscripción, que incluye hasta 10 ofertas activas."