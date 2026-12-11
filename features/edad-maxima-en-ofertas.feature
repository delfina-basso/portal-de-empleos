# language: es

Característica: Edad máxima en ofertas
  Para evitar postulantes que no cumplan con el requisito de edad
  Como oferente
  Quiero establecer una edad máxima en mis ofertas

  Escenario: Publicación de una oferta sin límite de edad
    Dado que inició sesión un empleador registrado
    Cuando publica una oferta sin edad máxima
    Entonces la oferta se publica exitosamente

  Escenario: Publicación de una oferta con edad máxima
    Dado que inició sesión un empleador registrado
    Cuando publica una oferta con edad máxima de 35 años
    Entonces la oferta se publica exitosamente
    Y la oferta tiene una edad máxima de 35 años

  Escenario: Publicación falla porque la edad máxima es menor a 18
    Dado que inició sesión un empleador registrado
    Cuando publica una oferta con edad máxima de 17 años
    Entonces la publicación de la oferta falla
    Y ve el mensaje de error "La edad máxima no puede ser menor a 18."

  Escenario: Publicación falla porque la edad máxima no es un número entero
    Dado que inició sesión un empleador registrado
    Cuando publica una oferta con edad máxima de 25.5 años
    Entonces la publicación de la oferta falla
    