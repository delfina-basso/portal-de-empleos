# language: es
Característica: Postulación a ofertas
  Para conseguir un trabajo
  Como candidato
  Quiero postularme a una oferta

  Escenario: Cada oferta del listado ofrece postularse
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Cuando visualizo la lista de ofertas
    Entonces se le ofrece postularse a la oferta "Desarrollador Backend Python"

  Escenario: El formulario de postulación muestra la oferta y pide los datos del aspirante
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Cuando abre el formulario de postulación de la oferta "Desarrollador Backend Python"
    Entonces ve que se postula a la oferta "Desarrollador Backend Python" en "CABA, Argentina"
    Y se le piden nombre, apellido, mail, fecha de nacimiento y CV

  Escenario: Postulación exitosa
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y no soy un usuario registrado
    Cuando me postulo a la oferta "Desarrollador Backend Python" con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces la postulación se registra exitosamente

  Esquema del escenario: Postulación falla porque falta el campo <campo>
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Cuando me postulo a la oferta "Desarrollador Backend Python" con nombre "<nombre>", apellido "<apellido>", mail "<mail>", fechaNacimiento "<fechaNacimiento>" y CV "<cv>"
    Entonces el campo "<etiqueta>" muestra el error "El campo <campo> es obligatorio"

    Ejemplos:
      | campo           | etiqueta            | nombre | apellido | mail                |fechaNacimiento| cv                                   |
      | nombre          | Nombre              |        | Gómez    | ana.gomez@gmail.com |2000-01-01     | https://www.linkedin.com/in/anagomez |
      | apellido        | Apellido            | Ana    |          | ana.gomez@gmail.com |2000-01-01     | https://www.linkedin.com/in/anagomez |
      | mail            | Mail                | Ana    | Gómez    |                     |2000-01-01     | https://www.linkedin.com/in/anagomez |
      | fechaNacimiento | Fecha de nacimiento | Ana    | Gómez    | ana.gomez@gmail.com |               | https://www.linkedin.com/in/anagomez |
      | CV              | CV                  | Ana    | Gómez    | ana.gomez@gmail.com |2000-01-01     |                                      |

  Escenario: Postulación falla por CV con URL inválida
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Cuando me postulo a la oferta "Desarrollador Backend Python" con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "linkedin.com/in/anagomez"
    Entonces el campo "CV" muestra el error "El CV debe ser una URL válida que empiece con http:// o https://"

  Escenario: Postulación falla por duplicada
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y me postulo a la oferta "Desarrollador Backend Python" con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Cuando me postulo a la oferta "Desarrollador Backend Python" con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces ve el mensaje de error "Ya te postulaste a esta oferta con este mail."

  Escenario: Se puede postular a otra oferta con el mismo mail
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y que existe la oferta con título "Diseñador UX/UI" y ubicación "Rosario, Santa Fe"
    Y me postulo a la oferta "Desarrollador Backend Python" con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Cuando me postulo a la oferta "Diseñador UX/UI" con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces la postulación se registra exitosamente

  Escenario: El formulario conserva los datos cuando la postulación falla
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Cuando me postulo a la oferta "Desarrollador Backend Python" con nombre "", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces ve que se postula a la oferta "Desarrollador Backend Python" en "CABA, Argentina"
    Y el campo "Apellido" conserva el valor "Gómez"
    Y el campo "Mail" conserva el valor "ana.gomez@gmail.com"
    Y el campo "Fecha de nacimiento" conserva el valor "2000-01-01"
    Y el campo "CV" conserva el valor "https://www.linkedin.com/in/anagomez"

  Escenario: No se puede postular a una oferta que se cerró
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y abre el formulario de postulación de la oferta "Desarrollador Backend Python"
    Y se cierra la oferta "Desarrollador Backend Python"
    Cuando envía la postulación con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces ve el mensaje de error "Esta oferta está cerrada y ya no recibe postulaciones."

  Escenario: No se puede postular a una oferta que dejó de existir
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y abre el formulario de postulación de la oferta "Desarrollador Backend Python"
    Y se elimina la oferta "Desarrollador Backend Python"
    Cuando envía la postulación con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces ve el mensaje de error "No se encontró la oferta"

  Escenario: No se puede abrir el formulario de postulación de una oferta que no existe
    Cuando abre el formulario de postulación de una oferta inexistente
    Entonces ve el mensaje de error "No se encontró la oferta"

  Escenario: No se puede abrir el formulario de postulación de una oferta con un identificador inválido
    Cuando abre el formulario de postulación de la oferta con identificador "abc"
    Entonces ve el mensaje de error "No se encontró la oferta"

  Escenario: No se puede postular a una oferta con un identificador inválido
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y abre el formulario de postulación de la oferta "Desarrollador Backend Python"
    Y cambia el identificador de la oferta del formulario por "abc"
    Cuando envía la postulación con nombre "Ana", apellido "Gómez", mail "ana.gomez@gmail.com", fechaNacimiento "2000-01-01" y CV "https://www.linkedin.com/in/anagomez"
    Entonces ve el mensaje de error "No se encontró la oferta"

  Escenario: No se puede abrir el formulario de postulación de una oferta con un identificador demasiado grande
    Cuando abre el formulario de postulación de la oferta con identificador "99999999999"
    Entonces ve el mensaje de error "No se encontró la oferta"
