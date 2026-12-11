# language: es

Característica: Edad máxima en ofertas (Postulante)
  Para poder postularme a una oferta
  Como postulante
  Quiero conocer si estoy dentro del límite de edad establecido en esa oferta

  Escenario: Postulación a una oferta sin límite de edad
    Dado que existe una oferta publicada con los siguientes datos:
      | título                         | Desarrollador JavaScript Jr |
      | límite de edad                 | Sin límite                  |
    Y el postulante no inició sesión ni está registrado
    Cuando visualizo los detalles de la oferta
    Entonces veo el límite de edad "Sin límite"
    Cuando completo el formulario de postulación con mis datos y mi fecha de nacimiento
    Y envío la postulación
    Entonces el sistema acepta mi postulación

  Escenario: Postulación a una oferta cumpliendo con el límite de edad
    Dado que existe una oferta publicada con los siguientes datos:
      | título         | Desarrollador JavaScript Jr |
      | límite de edad | 45 años                     |
    Y el postulante tiene 30 años
    Y el postulante no inició sesión ni está registrado
    Cuando visualizo los detalles de la oferta
    Entonces veo el límite de edad "45 años"
    Cuando completo el formulario de postulación con mis datos y mi fecha de nacimiento correspondiente a 30 años
    Y envío la postulación
    Entonces el sistema acepta mi postulación

  Escenario: Postulación a una oferta incumpliendo con el límite de edad
    Dado que existe una oferta publicada con los siguientes datos:
      | título         | Desarrollador JavaScript Jr |
      | límite de edad | 45 años                     |
    Y el postulante tiene 50 años
    Y el postulante no inició sesión ni está registrado
    Cuando visualizo los detalles de la oferta
    Entonces veo el límite de edad "45 años"
    Cuando completo el formulario de postulación con mis datos y mi fecha de nacimiento correspondiente a 50 años
    Y envío la postulación
    Entonces el sistema rechaza mi postulación
    Y veo un mensaje de error con el motivo
