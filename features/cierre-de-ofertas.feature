# language: es
Característica: Cierre de ofertas
  Para dejar de recibir postulaciones
  Como empleador
  Quiero poder cerrar una oferta cuando contrato a alguien

  Escenario: Cierre exitoso de una oferta
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Cuando cierra la oferta "Desarrollador Backend Python"
    Entonces la oferta "Desarrollador Backend Python" aparece en Mis ofertas con el estado "Cerrada"
    Y la oferta "Desarrollador Backend Python" no aparece en el listado público

  Escenario: El botón de cierre no aparece en una oferta cerrada
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Analista QA", descripción "Buscamos analista QA con experiencia en testing" y ubicación "Rosario, Argentina"
    Y cierra la oferta "Analista QA"
    Cuando abre el detalle de la oferta "Analista QA" desde Mis ofertas
    Entonces no se muestra el botón "Cerrar oferta"
    Y se muestra el mensaje "Esta oferta está cerrada: no recibe nuevas postulaciones y no se muestra en el listado público."

  Escenario: Cerrar una oferta libera el lugar de la suscripción gratuita
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Y cierra la oferta "Desarrollador Backend Python"
    Cuando publica la oferta con título "Diseñador UX/UI", descripción "Buscamos diseñador UX/UI con portfolio" y ubicación "Rosario, Santa Fe"
    Entonces la oferta se publica exitosamente

  Escenario: Otro empleador no ve el botón de cierre
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y que inició sesión un empleador registrado
    Cuando abre el detalle de la oferta "Desarrollador Backend Python" desde el listado
    Entonces no se muestra el botón "Cerrar oferta"

  Escenario: Sin sesión no se puede cerrar una oferta
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y no soy un usuario registrado
    Cuando intento cerrar la oferta "Desarrollador Backend Python" sin iniciar sesión
    Entonces se me pide iniciar sesión
    Y visualizo la lista de ofertas
    Y se muestra la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
