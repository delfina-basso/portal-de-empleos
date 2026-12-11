# language: es
Característica: Mis ofertas
  Para poder ver las ofertas que publiqué
  Como empleador
  Quiero tener una sección mis ofertas

  Escenario: No hay ofertas disponibles
    Dado que inició sesión un empleador registrado
    Y todavía no publiqué ninguna oferta
    Cuando visualizo el listado de mis ofertas
    Entonces no se lista ninguna oferta
    Y se muestra el mensaje "Todavía no publicaste ninguna oferta"

  Escenario: Un empleador sin sesión no puede ver mis ofertas
    Dado no soy un usuario registrado
    Cuando visualizo el listado de mis ofertas
    Entonces se le pide que inicie sesión

  Escenario: Hay una o más ofertas
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Cuando visualizo el listado de mis ofertas
    Entonces se lista la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"

  Escenario: Accedo a mis ofertas desde la barra de navegación
    Dado que inició sesión un empleador registrado
    Cuando hago clic en "Mis ofertas" en la barra de navegación
    Entonces veo el listado de mis ofertas

  Escenario: Veo el detalle de una de mis ofertas
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Cuando visualizo el listado de mis ofertas
    Y presiono "Ver detalle" en la oferta "Desarrollador Backend Python"
    Entonces veo el título "Desarrollador Backend Python"
    Y veo la descripción "Buscamos desarrollador con experiencia en Python y Django"
    Y veo la ubicación "CABA, Argentina"
    Y veo el correo de contacto "marta@example.com"

  Escenario: Desde el detalle de una de mis ofertas vuelvo a mis ofertas
    Dado que inició sesión un empleador registrado
    Y publica la oferta con título "Desarrollador Backend Python", descripción "Buscamos desarrollador con experiencia en Python y Django" y ubicación "CABA, Argentina"
    Y visualizo el listado de mis ofertas
    Y presiono "Ver detalle" en la oferta "Desarrollador Backend Python"
    Cuando presiono el link "← Volver a mis ofertas"
    Entonces veo el listado de mis ofertas
