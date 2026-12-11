# language: es

Característica: Ver detalles de una oferta
  Como aspirante
  Quiero ver los detalles de una oferta
  Para poder contactar al empresario

  Esquema del escenario: Un aspirante sin sesión ve los detalles y el correo de contacto
    Dado que existe una oferta publicada por "rrhh@techcorp.com.ar" con los siguientes datos:
      | título          | Desarrollador Backend Python                                                                           |
      | descripción     | Buscamos desarrollador con experiencia en Python y Django para equipo de 5 personas, modalidad remota |
      | ubicación       | CABA, Argentina                                                                                        |
      | límite de edad  | <límite de edad>                                                                                        |
    Cuando visualizo los detalles de la oferta
    Entonces veo el título "Desarrollador Backend Python"
    Y veo la descripción "Buscamos desarrollador con experiencia en Python y Django para equipo de 5 personas, modalidad remota"
    Y veo la ubicación "CABA, Argentina"
    Y veo el límite de edad "<límite de edad>"
    Y veo el correo de contacto "rrhh@techcorp.com.ar"

    Ejemplos:
      | límite de edad |
      | Sin límite     |
      | 45 años        |