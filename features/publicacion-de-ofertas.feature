# language: es
Característica: Publicación de ofertas
  Para conseguir clientes
  Como empleador
  Quiero publicar una oferta

  Escenario: Publicación exitosa
    Dado que inició sesión un empleador registrado
    Cuando publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django para equipo de 5 personas, modalidad remota" y ubicación "CABA, Argentina"
    Entonces la oferta se publica exitosamente

  Esquema del escenario: El formulario de publicación muestra la suscripción <suscripción>
    Dado que inició sesión un empleador registrado con suscripción "<suscripción>"
    Cuando abre el formulario de publicación
    Entonces ve que su suscripción es "<suscripción>"

    Ejemplos:
      | suscripción |
      | Gratuita    |
      | Empresarial |

  Escenario: El formulario sigue mostrando la suscripción cuando la publicación falla
    Dado que inició sesión un empleador registrado con suscripción "Gratuita"
    Cuando publica la oferta con título "", descripción "Buscamos desarrollador" y ubicación "CABA, Argentina"
    Entonces ve que su suscripción es "Gratuita"

  Escenario: Publicación falla porque el empleador con suscripción gratuita ya tiene una oferta activa
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Cuando publica la oferta con título "Diseñador UX/UI", descripción "Buscamos diseñador UX/UI con portfolio" y ubicación "Rosario, Santa Fe"
    Entonces ve el mensaje de error "Tu suscripción gratuita ya tiene una oferta activa."

  Escenario: Publicación falla porque el título tiene más de 50 caracteres
    Dado que inició sesión un empleador registrado
    Cuando publica la oferta con título "Desarrollador Backend Python con experiencia en PostgreSQL y AWS", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Entonces el campo "Título" muestra el error "El título no puede tener más de 50 caracteres."

  Esquema del escenario: Publicación falla porque falta el <campo>
    Dado que inició sesión un empleador registrado
    Cuando publica la oferta con título "<título>", descripción "<descripción>" y ubicación "<ubicación>"
    Entonces ve el mensaje de error "El campo <campo> es obligatorio"

    Ejemplos:
      | campo       | título                       | descripción                                              | ubicación       |
      | título      |                              | Buscamos desarrollador con experiencia en Python y Django | CABA, Argentina |
      | descripción | Desarrollador Backend Python |                                                          | CABA, Argentina |
      | ubicación   | Desarrollador Backend Python | Buscamos desarrollador con experiencia en Python y Django |                 |
