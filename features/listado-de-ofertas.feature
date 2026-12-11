# language: es
Característica: Listado de ofertas
  Para poder postularme
  Como aspirante
  Quiero ver las ofertas disponibles

  Escenario: Un aspirante sin sesión puede ver el listado de ofertas
    Cuando un aspirante sin sesión visita el listado de ofertas
    Entonces ve el listado de ofertas

  Escenario: Muestra una oferta existente
    Dado que existe la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"
    Y no soy un usuario registrado
    Cuando visualizo la lista de ofertas
    Entonces se muestra la oferta con título "Desarrollador Backend Python" y ubicación "CABA, Argentina"

  Escenario: Muestra la lista vacía cuando no hay ofertas
    Dado que no existen ofertas
    Cuando visualizo la lista de ofertas
    Entonces la lista se muestra vacía

  Escenario: Muestra las ofertas ordenadas de más reciente a más antigua
    Dado que existe la oferta con título "Desarrollador Backend Python" que fue creada hace 2 días
    Y existe la oferta con título "Diseñador UX/UI" que fue creada hace 1 día
    Cuando visualizo la lista de ofertas
    Entonces se muestra primero la oferta con título "Diseñador UX/UI" y segundo la oferta con título "Desarrollador Backend Python"

  Escenario: Muestra todas las ofertas en la lista
    Dado que existen 20 ofertas
    Cuando visualizo la lista de ofertas
    Entonces se muestran las 20 ofertas

  Escenario: Un aspirante sin sesión es invitado a iniciar sesión para publicar una oferta
    Dado no soy un usuario registrado
    Cuando visualizo la lista de ofertas
    Entonces se le ofrece iniciar sesión para publicar una oferta

  Escenario: Un empleador con sesión iniciada no es invitado a iniciar sesión
    Dado que inició sesión un empleador registrado
    Cuando visualizo la lista de ofertas
    Entonces no se le ofrece iniciar sesión para publicar una oferta
