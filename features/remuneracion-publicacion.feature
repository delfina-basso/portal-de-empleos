# language: es

Característica: Remuneración en la publicación
  Para informar a los postulantes cuánto ofrece pagar por un puesto
  Como ofertador
  Quiero poder detallar la remuneración al momento de crear una oferta

  Escenario: Publicación de una oferta sin especificar remuneración
    Dado que el ofertador inició sesión
    Cuando completa los datos de una oferta sin especificar la remuneración
    Y publica la oferta
    Entonces el sistema publica la oferta correctamente
    Cuando visualizo los detalles de la oferta
    Entonces veo la remuneración "No especificada"

  Escenario: Publicación de una oferta con remuneración válida
    Dado que el ofertador inició sesión
    Cuando completa los datos de una oferta indicando una remuneración de 2000
    Y publica la oferta
    Entonces el sistema publica la oferta correctamente
    Cuando visualizo los detalles de la oferta
    Entonces veo la remuneración "U$D 2000"

Escenario: Publicación de una oferta con remuneración igual a cero
    Dado que el ofertador inició sesión
    Cuando completa los datos de una oferta indicando una remuneración de 0
    Y publica la oferta
    Entonces el sistema publica la oferta correctamente
    Cuando visualizo los detalles de la oferta
    Entonces veo la remuneración "U$D 0"

  Escenario: Publicación de una oferta con remuneración negativa
    Dado que el ofertador inició sesión
    Cuando completa los datos de una oferta indicando una remuneración de -2000
    Y intenta publicar la oferta
    Entonces el sistema rechaza la publicación
    Y veo un mensaje de error indicando que "El monto debe ser un número entero, no negativo"

  Escenario: Publicación de una oferta con remuneración decimal
    Dado que el ofertador inició sesión
    Cuando completa los datos de una oferta indicando una remuneración de 2000.50
    Y intenta publicar la oferta
    Entonces el sistema rechaza la publicación
    Y veo un mensaje de error indicando que "El monto debe ser un número entero, no negativo"