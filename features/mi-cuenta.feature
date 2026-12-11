# language: es
Característica: Mi Cuenta
  Como oferente
  Quiero poder acceder a los detalles de registro de mi cuenta
  Para conocer los datos con los que me registré

  Antecedentes:
    Dado que existe un empleador con nombre "Marta", apellido "Suarez", email "marta@example.com", contraseña "Secreta123", fecha de nacimiento "1990-05-14" y suscripción "Gratuita"

  Escenario: CUE-01 El oferente accede a Mi Cuenta desde la barra de navegación
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se le muestra la sección "Mi Cuenta"

  Escenario: CUE-02 El oferente ve su nombre, apellido, email y fecha de nacimiento
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el nombre "Marta"
    Y se muestra el apellido "Suarez"
    Y se muestra el email "marta@example.com"
    Y se muestra la fecha de nacimiento "1990-05-14"

  Esquema del escenario: CUE-03 El oferente ve su tipo de suscripción
    Dado que existe un empleador con nombre "Lucia", apellido "Benitez", email "lucia@fundacion.ong.ar", contraseña "Secreta123", fecha de nacimiento "1985-09-02" y suscripción "<suscripción>"
    Y que inició sesión con email "lucia@fundacion.ong.ar" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el tipo de suscripción "<suscripción>"

    Ejemplos:
      | suscripción |
      | Gratuita    |
      | Empresarial |
      | ONG         |

  Escenario: CUE-04 El oferente solo ve los datos de su propia cuenta
    Dado que existe un empleador con nombre "Lucia", apellido "Benitez", email "lucia@fundacion.ong.ar", contraseña "Secreta123", fecha de nacimiento "1985-09-02" y suscripción "ONG"
    Y que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces se muestra el email "marta@example.com"
    Y no se muestra el email "lucia@fundacion.ong.ar"

  Escenario: CUE-05 La contraseña no se muestra en Mi Cuenta
    Dado que inició sesión con email "marta@example.com" y contraseña "Secreta123"
    Cuando hago clic en "Mi Cuenta" en la barra de navegación
    Entonces no se muestra la contraseña

  Escenario: CUE-06 Un usuario que no inició sesión no ve Mi Cuenta en la barra de navegación
    Dado que no inició sesión en el sitio
    Cuando visita la página de inicio
    Entonces no se le muestra "Mi Cuenta" en la barra de navegación

  Escenario: CUE-07 Un usuario que no inició sesión no puede acceder a Mi Cuenta
    Dado que no inició sesión en el sitio
    Cuando intenta acceder a "Mi Cuenta"
    Entonces se le pide que inicie sesión
